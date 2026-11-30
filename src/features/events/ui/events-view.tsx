"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Snackbar from "@mui/material/Snackbar";
import { keepPreviousData } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { useToday } from "~/features/events/hooks/use-today";
import {
  getGridRange,
  getMonthRange,
  groupByDay,
  parseMonth,
  toMonthParam,
} from "~/features/events/lib/calendar";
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
import { EventsList } from "~/features/events/ui/events-list";
import { EventsToolbar } from "~/features/events/ui/events-toolbar";
import { MonthCalendar } from "~/features/events/ui/month-calendar";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";

export function EventsView() {
  const searchParams = useSearchParams();
  const monthParam = toMonthParam(parseMonth(searchParams.get("month")));
  const month = useMemo(() => parseMonth(monthParam), [monthParam]);
  const view = parseView(searchParams.get("view"));
  const range = useMemo(
    () => (view === "list" ? getMonthRange(month) : getGridRange(month)),
    [view, month],
  );
  const today = useToday();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, error, isFetching } = api.event.list.useQuery(range, {
    placeholderData: keepPreviousData,
  });
  const events = useMemo(() => data ?? [], [data]);
  const eventsByDay = useMemo(() => groupByDay(events), [events]);
  const monthEvents = useMemo(
    () => events.filter((event) => dayjs(event.date).isSame(month, "month")),
    [events, month],
  );

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (value === null) params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    window.history.pushState(null, "", query ? `?${query}` : "?");
  };

  const handleMonthChange = (next: Dayjs) =>
    setParam("month", toMonthParam(next));

  const handleViewChange = (next: EventsViewMode) =>
    setParam("view", next === DEFAULT_VIEW ? null : next);

  const defaultCreateDay = (target: Dayjs) =>
    target.isSame(dayjs(), "month") ? dayjs() : target.startOf("month");

  const handleFinish = (message: string) => {
    setEditor(null);
    setNotice(message);
  };

  return (
    <>
      <EventsToolbar
        month={month}
        view={view}
        onMonthChange={handleMonthChange}
        onViewChange={handleViewChange}
        onCreate={() => setEditor({ mode: "create", day: dayjs() })}
      />
      <Box sx={{ height: 4, mb: 1 }}>{isFetching && <LinearProgress />}</Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      {view === "calendar" ? (
        <MonthCalendar
          month={month}
          eventsByDay={eventsByDay}
          today={today}
          onSelectDay={(day) => setEditor({ mode: "create", day })}
          onSelectEvent={(event) => setEditor({ mode: "edit", event })}
        />
      ) : (
        <EventsList
          month={month}
          events={monthEvents}
          loading={data === undefined && isFetching}
          today={today}
          onSelectEvent={(event) => setEditor({ mode: "edit", event })}
          onCreate={() =>
            setEditor({ mode: "create", day: defaultCreateDay(month) })
          }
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
