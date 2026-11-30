"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Snackbar from "@mui/material/Snackbar";
import Typography from "@mui/material/Typography";
import { keepPreviousData } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { useToday } from "~/features/events/hooks/use-today";
import {
  getGridRange,
  getMonthRange,
  groupByDay,
  parseMonth,
  toMonthParam,
} from "~/features/events/lib/calendar";
import {
  formatFoundCount,
  parseFilters,
  toImportanceParam,
  toSearchParam,
} from "~/features/events/lib/filters";
import {
  DEFAULT_VIEW,
  parseView,
  type EventsViewMode,
} from "~/features/events/lib/view";
import {
  editorKey,
  EventEditor,
  type EditorState,
} from "~/features/events/ui/event-editor";
import { DeleteEventDialog } from "~/features/events/ui/delete-event-dialog";
import { EventsEmptyState } from "~/features/events/ui/events-empty-state";
import { EventsFilters } from "~/features/events/ui/events-filters";
import { EventsList } from "~/features/events/ui/events-list";
import { EventsToolbar } from "~/features/events/ui/events-toolbar";
import { MonthCalendar } from "~/features/events/ui/month-calendar";
import { type CalendarEvent } from "~/features/events/lib/types";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";

export function EventsView() {
  const searchParams = useSearchParams();
  const monthParam = toMonthParam(parseMonth(searchParams.get("month")));
  const month = useMemo(() => parseMonth(monthParam), [monthParam]);
  const view = parseView(searchParams.get("view"));
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const searching = filters.search.trim() !== "";
  const range = useMemo(() => {
    if (searching) return {};
    return view === "list" ? getMonthRange(month) : getGridRange(month);
  }, [searching, view, month]);
  const queryInput = useMemo(
    () => ({
      ...range,
      importance: filters.importance.length ? filters.importance : undefined,
      search: filters.search.trim() || undefined,
    }),
    [range, filters.importance, filters.search],
  );
  const today = useToday();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CalendarEvent | null>(null);

  const { data, error, isFetching, isPending, isPlaceholderData } =
    api.event.list.useQuery(queryInput, {
      placeholderData: keepPreviousData,
    });
  const events = useMemo(() => data ?? [], [data]);
  const eventsByDay = useMemo(() => groupByDay(events), [events]);
  const monthEvents = useMemo(
    () => events.filter((event) => dayjs(event.date).isSame(month, "month")),
    [events, month],
  );

  const setParams = useCallback(
    (updates: Record<string, string | null>, { replace = false } = {}) => {
      const params = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) params.delete(key);
        else params.set(key, value);
      }
      const query = params.toString();
      const url = query ? `?${query}` : "?";
      if (replace) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    },
    [searchParams],
  );

  const handleSearchChange = useCallback(
    (search: string) =>
      setParams({ q: toSearchParam(search) }, { replace: true }),
    [setParams],
  );

  const handleMonthChange = (next: Dayjs) =>
    setParams({ month: toMonthParam(next) });

  const handleViewChange = (next: EventsViewMode) =>
    setParams({ view: next === DEFAULT_VIEW ? null : next });

  const handleResetFilters = () => setParams({ q: null, importance: null });

  const defaultCreateDay = (target: Dayjs) =>
    target.isSame(dayjs(), "month") ? dayjs() : target.startOf("month");

  const handleFinish = (message: string) => {
    setEditor(null);
    setDeleting(null);
    setNotice(message);
  };

  const emptyState = (
    <EventsEmptyState
      month={month}
      filters={filters}
      onCreate={() =>
        setEditor({ mode: "create", day: defaultCreateDay(month) })
      }
      onReset={handleResetFilters}
    />
  );

  return (
    <>
      <EventsToolbar
        month={month}
        view={view}
        searching={searching}
        onMonthChange={handleMonthChange}
        onViewChange={handleViewChange}
        onCreate={() => setEditor({ mode: "create", day: dayjs() })}
      />
      <EventsFilters
        search={filters.search}
        importance={filters.importance}
        onSearchChange={handleSearchChange}
        onImportanceChange={(importance) =>
          setParams({ importance: toImportanceParam(importance) })
        }
        onReset={handleResetFilters}
      />
      <Box sx={{ height: 4, mb: 1 }}>{isFetching && <LinearProgress />}</Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      {searching ? (
        <>
          {!isPending && !isPlaceholderData && (
            <Typography
              variant="body2"
              role="status"
              sx={{ mb: 2, color: "text.secondary" }}
            >
              {formatFoundCount(events.length)}
            </Typography>
          )}
          <EventsList
            events={events}
            loading={isPending}
            today={today}
            onSelectEvent={(event) => setEditor({ mode: "edit", event })}
            onDeleteEvent={setDeleting}
            empty={emptyState}
          />
        </>
      ) : view === "calendar" ? (
        <MonthCalendar
          month={month}
          eventsByDay={eventsByDay}
          today={today}
          onSelectDay={(day) => setEditor({ mode: "create", day })}
          onSelectEvent={(event) => setEditor({ mode: "edit", event })}
        />
      ) : (
        <EventsList
          events={monthEvents}
          loading={isPending}
          today={today}
          onSelectEvent={(event) => setEditor({ mode: "edit", event })}
          onDeleteEvent={setDeleting}
          empty={emptyState}
        />
      )}
      {editor && (
        <EventEditor
          key={editorKey(editor)}
          state={editor}
          onClose={() => setEditor(null)}
          onFinish={handleFinish}
          onReload={(event) => setEditor({ mode: "edit", event })}
        />
      )}
      {deleting && (
        <DeleteEventDialog
          key={deleting.id}
          event={deleting}
          onClose={() => setDeleting(null)}
          onFinish={handleFinish}
        />
      )}
      <Snackbar
        open={Boolean(notice)}
        message={notice}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </>
  );
}
