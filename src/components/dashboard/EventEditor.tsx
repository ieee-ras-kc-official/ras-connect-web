"use client";

import Image from "next/image";
import { ArrowLeft, UploadSimple } from "@phosphor-icons/react";
import { resolveMediaUrl } from "@/config/api";
import type { useDashboard } from "@/hooks/use-dashboard";

type Dashboard = ReturnType<typeof useDashboard>;

export function EventEditor({ dashboard: d, onClose, onSaved, onDirty }: { dashboard: Dashboard; onClose: () => void; onSaved: () => void; onDirty: () => void }) {
  const preview = d.imagePreviewUrl || (d.editingEventImageUrl && resolveMediaUrl(d.editingEventImageUrl));
  return <section className="admin-editor" aria-labelledby="editor-heading">
    <button type="button" className="admin-back" onClick={onClose} disabled={d.uploadingEvent}><ArrowLeft size={17} /> Back to events</button>
    <div className="admin-page-heading">
      <div><h1 id="editor-heading">{d.editingEventSlug ? "Edit event" : "Create an event"}</h1><p>{d.editingEventSlug ? "Update the event details and save your changes." : "Events you create as superadmin are published immediately."}</p></div>
    </div>
    <form onChangeCapture={onDirty} onSubmit={async event => { if (await d.handleAddEvent(event)) onSaved(); }}>
      <fieldset disabled={d.uploadingEvent} className="admin-editor-grid">
        <div className="admin-form-section">
          <h2>Event details</h2>
          <label htmlFor="event-title">Event title <span>Required</span></label>
          <input id="event-title" autoFocus required maxLength={200} value={d.eventName} onChange={e => d.setEventName(e.target.value)} placeholder="Give the event a clear, descriptive title" />
          <label htmlFor="event-host">Host chapter <span>Required</span></label>
          <select id="event-host" required value={d.eventChapter} onChange={e => d.setEventChapter(e.target.value)}>
            <option value="" disabled>Select a chapter</option>
            {d.chapters.map(chapter => <option key={chapter.slug} value={chapter.slug}>{chapter.name}</option>)}
          </select>
          <div className="admin-field-pair">
            <div><label htmlFor="event-date">Event date <span>Required</span></label><input id="event-date" type="date" required value={d.eventDate} onChange={e => d.setEventDate(e.target.value)} /><p className="admin-field-help">Past events can also be published.</p></div>
            <div><label htmlFor="event-location">Location <span>Required</span></label><input id="event-location" required maxLength={500} value={d.eventLocation} onChange={e => d.setEventLocation(e.target.value)} placeholder="Venue or online platform" /></div>
          </div>
          <label htmlFor="event-description">Description</label>
          <textarea id="event-description" rows={7} maxLength={10000} value={d.eventDesc} onChange={e => d.setEventDesc(e.target.value)} placeholder="What will participants learn or do? Include the schedule and other useful details." />
          <label htmlFor="event-registration">Registration link <span>Required</span></label>
          <input id="event-registration" type="url" required value={d.eventRegistrationLink} onChange={e => d.setEventRegistrationLink(e.target.value)} placeholder="https://" />
        </div>
        <div className="admin-form-section">
          <h2>Poster & visibility</h2>
          <label htmlFor="event-image">Event poster</label>
          <div className="admin-upload">
            {preview ? <Image src={preview} alt="Event poster preview" width={640} height={640} className="admin-poster-preview" /> : <UploadSimple size={32} aria-hidden="true" />}
            <p>{d.eventImageFile?.name || "Choose a poster for this event"}</p><p className="admin-field-help">PNG, JPEG or WebP · up to 4 MiB</p>
            <input id="event-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => {
              const file = e.target.files?.[0] || null;
              if (file && file.size > 4 * 1024 * 1024) { d.toast.error("Choose an image smaller than 4 MiB."); e.target.value = ""; return; }
              d.setEventImageFile(file);
            }} />
          </div>
          <label className="admin-checkbox"><input type="checkbox" checked={d.eventFeatured} onChange={e => d.setEventFeatured(e.target.checked)} /><span>Feature on the homepage</span></label>
          <p className="admin-field-help">Featured events may appear in the homepage showcase.</p>
          {!d.chapters.length && <p role="alert" className="admin-inline-error">Create a chapter before adding an event.</p>}
        </div>
      </fieldset>
      <div className="admin-editor-actions">
        <button type="button" className="admin-button" disabled={d.uploadingEvent} onClick={onClose}>Cancel</button>
        <button type="submit" className="admin-button admin-button-primary" disabled={d.uploadingEvent || !d.chapters.length}>{d.uploadingEvent ? "Saving event…" : d.editingEventSlug ? "Save changes" : "Publish event"}</button>
      </div>
    </form>
  </section>;
}
