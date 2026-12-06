import type { Chapter, RasEvent } from "@/types/api";

export type EventFilters = {
  query: string;
  status: "all" | RasEvent["status"];
  chapter: string;
  cluster: string;
  period: "all" | "upcoming" | "past";
  sort: "submitted-desc" | "submitted-asc" | "date-desc" | "date-asc" | "name";
};

export function selectEvents(events: RasEvent[], chapters: Chapter[], filters: EventFilters, today: string) {
  const bySlug = new Map(chapters.map(chapter => [chapter.slug, chapter]));
  const query = filters.query.trim().toLocaleLowerCase();
  const selected = events.filter(event => {
    const chapter = bySlug.get(event.chapterSlug);
    if (filters.status !== "all" && event.status !== filters.status) return false;
    if (filters.chapter && event.chapterSlug !== filters.chapter) return false;
    if (filters.cluster && String(chapter?.cluster ?? "") !== filters.cluster) return false;
    if (filters.period === "past" && event.date.slice(0, 10) >= today) return false;
    if (filters.period === "upcoming" && event.date.slice(0, 10) < today) return false;
    return !query || [event.name, event.location, chapter?.name, chapter?.college, event.chapterSlug].some(value => value?.toLocaleLowerCase().includes(query));
  });
  return selected.sort((a, b) => {
    let comparison = 0;
    switch (filters.sort) {
      case "submitted-desc": comparison = (b.createdAt || b.updatedAt || "").localeCompare(a.createdAt || a.updatedAt || ""); break;
      case "submitted-asc": comparison = (a.createdAt || a.updatedAt || "").localeCompare(b.createdAt || b.updatedAt || ""); break;
      case "date-desc": comparison = b.date.localeCompare(a.date); break;
      case "date-asc": comparison = a.date.localeCompare(b.date); break;
      case "name": comparison = a.name.localeCompare(b.name); break;
    }
    return comparison || a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug);
  });
}

export function eventPage<T>(rows: T[], requested: number, size = 8) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(1, requested), pages);
  const start = (page - 1) * size;
  return { rows: rows.slice(start, start + size), page, pages, start };
}
