export const EVENTS_VIEWS = ["calendar", "list"] as const;

export type EventsViewMode = (typeof EVENTS_VIEWS)[number];

export const DEFAULT_VIEW: EventsViewMode = "calendar";

export const parseView = (value: string | null | undefined): EventsViewMode =>
  EVENTS_VIEWS.find((view) => view === value) ?? DEFAULT_VIEW;
