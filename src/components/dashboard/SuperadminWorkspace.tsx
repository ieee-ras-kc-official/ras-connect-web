"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowSquareOut, CalendarBlank, CheckSquare, ClipboardText, GearSix, SignOut, SquaresFour, Users, UserCircle, ArrowsClockwise } from "@phosphor-icons/react";
import type { useDashboard } from "@/hooks/use-dashboard";
import type { RasEvent } from "@/types/api";
import { ChaptersPanel } from "./ChaptersPanel";
import { AccountPanel } from "./AccountPanel";
import { SubAdminsPanel } from "./SubAdminsPanel";
import { ClusterManagerPanel } from "@/components/cluster-manager-panel";
import { FeedbackReviewPanel } from "@/components/feedback-review-panel";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EventEditor } from "./EventEditor";
import { EventManager } from "./EventManager";
import "./admin-workspace.css";

type Dashboard = ReturnType<typeof useDashboard>;
const destinations = [
  { id: "approvals", label: "Event approvals", icon: CheckSquare, group: "Content" },
  { id: "events", label: "Event library", icon: CalendarBlank, group: "Content" },
  { id: "feedback", label: "Feedback review", icon: ClipboardText, group: "Content" },
  { id: "chapters", label: "Chapters", icon: Users, group: "Manage" },
  { id: "clusters", label: "Clusters", icon: SquaresFour, group: "Manage" },
  { id: "subadmins", label: "Chapter admins", icon: UserCircle, group: "Manage" },
  { id: "account", label: "My account", icon: GearSix, group: "Account" },
] as const;
type View = typeof destinations[number]["id"];
const descriptions: Partial<Record<View, string>> = {
  feedback: "Verify event reports and supporting evidence before awarding points.",
  chapters: "Manage chapter profiles and their assigned administrators.",
  clusters: "Organize chapter membership and cluster contacts.",
  subadmins: "Manage chapter administrator accounts and password resets.",
  account: "Keep your superadmin account details and password up to date.",
};

export function SuperadminWorkspace({ dashboard: d }: { dashboard: Dashboard }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("view");
  const view: View = destinations.find(item => item.id === requested)?.id || "approvals";
  const destination = destinations.find(item => item.id === view)!;
  const [editor, setEditor] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const pending = d.events.filter(event => event.status === "pending").length;
  useEffect(() => {
    if (!editor || !dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editor, dirty]);
  const closeEditor = () => { d.handleCancelEdit(); setEditor(false); setDirty(false); requestAnimationFrame(() => document.getElementById("event-manager-heading")?.focus()); };
  const guard = (action: () => void) => {
    if (d.uploadingEvent) return;
    if (editor && dirty) d.triggerConfirm("Discard your unsaved event changes?", action); else action();
  };
  const navigate = (next: View) => guard(() => { closeEditor(); router.push(`/admin/dashboard/?view=${next}`, { scroll: false }); });
  const create = () => { d.handleCancelEdit(); setDirty(false); setEditor(true); window.scrollTo({ top: 0 }); };
  const edit = (event: RasEvent) => { d.handleStartEditEvent(event); setDirty(false); setEditor(true); window.scrollTo({ top: 0 }); };
  const refresh = async () => { setRefreshing(true); try { await d.fetchData(); } finally { setRefreshing(false); } };
  return <div className="superadmin-workspace">
    <a className="admin-skip" href="#admin-content">Skip to workspace content</a>
    <aside className="admin-rail">
      <Link href="/" className="admin-wordmark" aria-label="RAS Connect public website" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); guard(() => router.push("/")); }}><span className="admin-brand-symbol">R<span>/</span></span><span>RAS Connect<small>Admin workspace</small></span></Link>
      <nav aria-label="Admin workspace">
        {(["Content", "Manage", "Account"] as const).map(group => <div className="admin-nav-group" key={group}><p>{group}</p>{destinations.filter(item => item.group === group).map(item => <Link key={item.id} href={`/admin/dashboard/?view=${item.id}`} aria-current={view === item.id ? "page" : undefined} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigate(item.id); }}><item.icon size={19} weight={view === item.id ? "fill" : "regular"} /><span>{item.label}</span>{item.id === "approvals" && pending > 0 && <span className="admin-nav-count">{pending}</span>}</Link>)}</div>)}
      </nav>
      <div className="admin-rail-bottom"><Link href="/" target="_blank">View public website<ArrowSquareOut size={16} /><span className="sr-only"> (opens in a new tab)</span></Link><div className="admin-identity"><span className="admin-avatar" aria-hidden="true">{d.adminUser.slice(0, 1).toUpperCase()}</span><span>{d.adminUser}<small>Superadmin</small></span><button aria-label="Sign out" title="Sign out" onClick={() => guard(d.handleSignOut)}><SignOut size={19} /></button></div></div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><span>IEEE RAS Kerala Chapter<span className="admin-topbar-separator">/</span><strong>{editor ? d.editingEventSlug ? "Edit event" : "Create event" : destination.label}</strong></span><div className="admin-action-group"><button className="admin-refresh" onClick={() => void refresh()} disabled={refreshing || d.uploadingEvent} aria-label={refreshing ? "Refreshing dashboard" : "Refresh dashboard"}><ArrowsClockwise size={17} className={refreshing ? "animate-spin" : ""} /><span>{refreshing ? "Refreshing…" : "Refresh"}</span></button><button className="admin-mobile-signout" aria-label="Sign out" onClick={() => guard(d.handleSignOut)}><SignOut size={19} /></button></div></header>
      <div className="admin-mobile-nav"><Link href="/" className="admin-mobile-brand" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); guard(() => router.push("/")); }}>RAS Connect</Link><label className="sr-only" htmlFor="admin-destination">Workspace section</label><select id="admin-destination" value={view} onChange={e => navigate(e.target.value as View)}>{destinations.map(item => <option key={item.id} value={item.id}>{item.label}{item.id === "approvals" ? ` (${pending})` : ""}</option>)}</select></div>
      <div id="admin-content" className="admin-content" tabIndex={-1}>
        {d.errorMessage && <div className="admin-error-banner" role="alert"><p>{d.errorMessage}</p><button className="admin-button" disabled={refreshing} onClick={() => void refresh()}>Retry loading</button></div>}
        {editor && <EventEditor dashboard={d} onDirty={() => setDirty(true)} onClose={() => guard(closeEditor)} onSaved={closeEditor} />}
        <div hidden={editor}>
          {(view === "approvals" || view === "events") ? <EventManager key={view} dashboard={d} review={view === "approvals"} onCreate={create} onEdit={edit} /> : <>
            <div className="admin-page-heading"><div><h1>{destination.label}</h1><p>{descriptions[view]}</p></div></div>
            <div className="admin-legacy-panel">
              {view === "chapters" && <ChaptersPanel dashboard={d} />}
              {view === "clusters" && <ClusterManagerPanel chapters={d.chapters} onChaptersChanged={() => d.fetchData()} />}
              {view === "subadmins" && <SubAdminsPanel dashboard={d} />}
              {view === "feedback" && <FeedbackReviewPanel chapters={d.chapters} />}
              {view === "account" && <AccountPanel dashboard={d} />}
            </div>
          </>}
        </div>
      </div>
    </div>
    <ConfirmDialog open={d.confirmModal.isOpen} message={d.confirmModal.message} onCancel={() => d.setConfirmModal(previous => ({ ...previous, isOpen: false }))} onConfirm={d.confirmModal.onConfirm} />
  </div>;
}
