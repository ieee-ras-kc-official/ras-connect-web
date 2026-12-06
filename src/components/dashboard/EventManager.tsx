"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CaretLeft, CaretRight, Check, CheckCircle, MagnifyingGlass, PencilSimple, Plus, Trash, X } from "@phosphor-icons/react";
import { resolveMediaUrl } from "@/config/api";
import type { useDashboard } from "@/hooks/use-dashboard";
import { eventPage, selectEvents, type EventFilters } from "@/lib/event-management";
import type { RasEvent } from "@/types/api";
import { formatEventDate } from "@/utils/date";

type Dashboard = ReturnType<typeof useDashboard>;
export const EVENT_STATUS = { pending: "Awaiting review", verified: "Published", rejected: "Rejected" };

export function EventManager({ dashboard: d, review, onCreate, onEdit }: { dashboard: Dashboard; review: boolean; onCreate: () => void; onEdit: (event: RasEvent) => void }) {
  const [filters, setFilters] = useState<EventFilters>({ query: "", status: review ? "pending" : "all", chapter: "", cluster: "", period: "all", sort: "submitted-desc" });
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const rows = selectEvents(d.events, d.chapters, filters, today);
  const pagination = eventPage(rows, page);
  const pending = d.events.filter(event => event.status === "pending").length;
  const clusters = [...new Set(d.chapters.map(chapter => chapter.cluster).filter((cluster): cluster is number => cluster !== null))].sort((a, b) => a - b);
  const change = <K extends keyof EventFilters>(key: K, value: EventFilters[K]) => { setFilters(previous => ({ ...previous, [key]: value })); setPage(1); };
  const clear = () => { setFilters(previous => ({ ...previous, query: "", chapter: "", cluster: "", period: "all", status: review ? "pending" : "all" })); setPage(1); };
  const filtered = Boolean(filters.query || filters.chapter || filters.cluster || filters.period !== "all" || (!review && filters.status !== "all"));
  const decide = async (event: RasEvent, status: "verified" | "rejected") => {
    if (busy) return;
    setBusy(event.slug);
    try {
      if (await d.handleVerifyEvent(event.slug, status, status === "rejected" ? reason.trim() : "")) { setExpanded(null); setRejecting(null); setReason(""); }
    } finally { setBusy(null); }
  };
  return <section aria-labelledby="event-manager-heading">
    <div className="admin-page-heading">
      <div><h1 id="event-manager-heading" tabIndex={-1}>{review ? "Event approvals" : "Event library"}{review && <span className="admin-title-count">{pending}</span>}</h1><p>{review ? "Review chapter submissions before they go public. Past events can be approved too." : "Find and manage events across all chapters, dates and publication states."}</p></div>
      <button className="admin-button admin-button-primary" onClick={onCreate}><Plus size={18} />Create event</button>
    </div>
    {!review && <div className="admin-status-tabs" aria-label="Filter events by status">
      {(["all", "pending", "verified", "rejected"] as const).map(status => <button key={status} aria-pressed={filters.status === status} onClick={() => change("status", status)}>{status === "all" ? "All events" : EVENT_STATUS[status]}<span>{status === "all" ? d.events.length : d.events.filter(event => event.status === status).length}</span></button>)}
    </div>}
    <div className="admin-filter-panel">
      <div className="admin-search"><MagnifyingGlass size={19} aria-hidden="true" /><label className="sr-only" htmlFor="admin-event-search">Search events</label><input id="admin-event-search" type="search" value={filters.query} onChange={e => change("query", e.target.value)} placeholder="Search events, colleges or locations…" /></div>
      <div className="admin-filter-grid">
        <div><label htmlFor="filter-chapter">Chapter</label><select id="filter-chapter" value={filters.chapter} onChange={e => change("chapter", e.target.value)}><option value="">All chapters</option>{d.chapters.map(chapter => <option key={chapter.slug} value={chapter.slug}>{chapter.name}</option>)}</select></div>
        <div><label htmlFor="filter-cluster">Cluster</label><select id="filter-cluster" value={filters.cluster} onChange={e => change("cluster", e.target.value)}><option value="">All clusters</option>{clusters.map(cluster => <option key={cluster} value={cluster}>Cluster {cluster}</option>)}</select></div>
        <div><label htmlFor="filter-period">Event date</label><select id="filter-period" value={filters.period} onChange={e => change("period", e.target.value as EventFilters["period"])}><option value="all">Any date</option><option value="upcoming">Today & upcoming</option><option value="past">Past events</option></select></div>
        <div><label htmlFor="filter-sort">Sort by</label><select id="filter-sort" value={filters.sort} onChange={e => change("sort", e.target.value as EventFilters["sort"])}><option value="submitted-desc">Newest submissions</option><option value="submitted-asc">Oldest submissions</option><option value="date-desc">Event date: newest first</option><option value="date-asc">Event date: oldest first</option><option value="name">Event title: A–Z</option></select></div>
      </div>
    </div>
    <div className="admin-result-summary"><p role="status" aria-live="polite">{rows.length === 0 ? "No matching events" : `${pagination.start + 1}–${Math.min(pagination.start + 8, rows.length)} of ${rows.length} ${review ? "awaiting review" : "events"}`}</p>{filtered && <button onClick={clear} className="admin-text-button"><X size={14} />Clear filters</button>}</div>
    {rows.length === 0 ? <div className="admin-empty"><CheckCircle size={32} aria-hidden="true" /><h2>{review && !filtered ? "You’re all caught up" : "No events match these filters"}</h2><p>{review && !filtered ? "New chapter submissions will appear here. Published events are in the event library." : "Try a different search, chapter or date range."}</p>{filtered && <button className="admin-button" onClick={clear}>Clear filters</button>}</div> : <div className={`admin-event-list${review ? " admin-event-list-approvals" : ""}`}>
      <div className="admin-list-heading" aria-hidden="true"><span>{review ? "Event" : "Event / chapter"}</span><span>Event date</span><span>{review ? "SBC" : "Status"}</span><span>Action</span></div>
      {pagination.rows.map(event => {
        const chapter = d.chapters.find(chapter => chapter.slug === event.chapterSlug);
        const open = expanded === event.slug;
        return <article key={event.slug} className={`admin-event ${open ? "is-open" : ""}`} aria-label={event.name}>
          <div className="admin-event-row">
            <div className="admin-event-identity"><Image src={resolveMediaUrl(event.image)} alt="" width={48} height={56} className="admin-event-thumb" /><div><h2><button className="admin-event-title" aria-expanded={open} aria-controls={`details-${event._id}`} onClick={() => { setExpanded(open ? null : event.slug); setRejecting(null); setReason(""); }}>{event.name}</button></h2><p>{review ? (chapter?.cluster ? `Cluster ${chapter.cluster}` : "No cluster assigned") : <>{chapter?.name || event.chapterSlug}{chapter?.cluster && <span> · Cluster {chapter.cluster}</span>}</>}</p></div></div>
            <div className="admin-event-date"><span className="admin-mobile-label">Event date</span><span>{formatEventDate(event.date)}</span>{event.date.slice(0, 10) < today && <small>Past event</small>}</div>
            {review ? <div className="admin-event-sbc"><span className="admin-sbc-mobile-label">SBC</span><span>{chapter?.name || event.chapterSlug}</span></div> : <div><span className={`admin-status admin-status-${event.status}`}>{EVENT_STATUS[event.status]}</span></div>}
            <div className="admin-row-action"><button className={review ? "admin-button admin-button-small" : "admin-text-button"} aria-expanded={open} aria-controls={`details-${event._id}`} onClick={() => { setExpanded(open ? null : event.slug); setRejecting(null); setReason(""); }}>{open ? "Close" : review ? "Review" : "Details"}{!open && <CaretRight size={15} />}</button></div>
          </div>
          {open && <div id={`details-${event._id}`} className="admin-event-details">
            <div className="admin-event-detail-body"><Image src={resolveMediaUrl(event.image)} alt={`Poster for ${event.name}`} width={320} height={400} className="admin-detail-poster" /><div><h3>About this event</h3>{event.description.length ? event.description.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>No description was provided.</p>}<dl><div><dt>Location</dt><dd>{event.location}</dd></div><div><dt>Submitted</dt><dd>{event.createdAt ? formatEventDate(event.createdAt) : "Not recorded"}</dd></div><div><dt>Host college</dt><dd>{chapter?.college || "Not recorded"}</dd></div></dl>{event.registrationLink && <a className="admin-text-button" href={event.registrationLink} target="_blank" rel="noopener noreferrer">Registration link<ArrowUpRight size={16} /><span className="sr-only"> (opens in a new tab)</span></a>}{event.rejectionReason && <p className="admin-inline-error">Rejection reason: {event.rejectionReason}</p>}</div></div>
            {rejecting === event.slug ? <form className="admin-reject-form" onSubmit={e => { e.preventDefault(); void decide(event, "rejected"); }}><label htmlFor={`reason-${event._id}`}>Why does this event need changes?</label><textarea id={`reason-${event._id}`} autoFocus required maxLength={10000} value={reason} onChange={e => setReason(e.target.value)} placeholder="Explain what the chapter should correct before resubmitting." /><div className="admin-action-group"><button className="admin-button admin-button-danger" disabled={Boolean(busy) || !reason.trim()}>{busy === event.slug ? "Rejecting…" : "Reject event"}</button><button type="button" className="admin-button" disabled={Boolean(busy)} onClick={() => { setRejecting(null); setReason(""); }}>Cancel</button></div></form> : <div className="admin-detail-actions"><div className="admin-action-group">{event.status !== "verified" && <button className="admin-button admin-button-primary" disabled={Boolean(busy)} onClick={() => void decide(event, "verified")}><Check size={17} />{busy === event.slug ? "Publishing…" : "Approve & publish"}</button>}{event.status !== "rejected" && <button className="admin-button" disabled={Boolean(busy)} onClick={() => {
              const reject = () => { setRejecting(event.slug); setReason(""); };
              if (event.status === "verified") d.triggerConfirm("Reject this published event? It will be removed from the public website and its feedback will stop contributing to the leaderboard.", reject); else reject();
            }}>Reject{event.status === "verified" ? " publication" : ""}</button>}{event.status === "verified" && <Link className="admin-text-button" href={`/events/${encodeURIComponent(event.slug)}/`} target="_blank">View public page<ArrowUpRight size={16} /></Link>}</div><div className="admin-action-group"><button className="admin-text-button" disabled={Boolean(busy)} onClick={() => onEdit(event)}><PencilSimple size={16} />Edit</button><button className="admin-text-button admin-danger-text" disabled={Boolean(busy)} onClick={() => d.handleDeleteEvent(event.slug)}><Trash size={16} />Delete</button></div></div>}
          </div>}
        </article>;
      })}
    </div>}
    {rows.length > 0 && <nav className="admin-pagination" aria-label="Event pages"><span>Page {pagination.page} of {pagination.pages}</span><div className="admin-action-group"><button className="admin-button" disabled={pagination.page === 1} onClick={() => { setPage(pagination.page - 1); setExpanded(null); document.getElementById("event-manager-heading")?.scrollIntoView({ block: "start" }); }}><CaretLeft size={16} />Previous</button><button className="admin-button" disabled={pagination.page === pagination.pages} onClick={() => { setPage(pagination.page + 1); setExpanded(null); document.getElementById("event-manager-heading")?.scrollIntoView({ block: "start" }); }}>Next<CaretRight size={16} /></button></div></nav>}
    {review && <p className="admin-footnote"><ArrowDown size={14} />Approved events move to the event library. They won’t stay in this queue.</p>}
  </section>;
}
