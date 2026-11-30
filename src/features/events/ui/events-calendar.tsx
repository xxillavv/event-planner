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
  groupByDay,
  parseMonth,
  toDayKey,
  toMonthParam,
} from "~/features/events/lib/calendar";
import { CalendarToolbar } from "~/features/events/ui/calendar-toolbar";
import {
  EventEditor,
  type EditorState,
} from "~/features/events/ui/event-editor";
import { MonthCalendar } from "~/features/events/ui/month-calendar";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";

const editorKey = (state: EditorState) => `create-${toDayKey(state.day)}`;

export function EventsCalendar() {
  const searchParams = useSearchParams();
  const monthParam = toMonthParam(parseMonth(searchParams.get("month")));
  const month = useMemo(() => parseMonth(monthParam), [monthParam]);
  const range = useMemo(() => getGridRange(month), [month]);
  const today = useToday();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, error, isFetching } = api.event.list.useQuery(range, {
    placeholderData: keepPreviousData,
  });
  const eventsByDay = useMemo(() => groupByDay(data ?? []), [data]);

  const handleMonthChange = (next: Dayjs) => {
    const params = new URLSearchParams(searchParams);
    params.set("month", toMonthParam(next));
    window.history.pushState(null, "", `?${params.toString()}`);
  };

  const handleSaved = (message: string) => {
    setEditor(null);
    setNotice(message);
  };

  return (
    <>
      <CalendarToolbar
        month={month}
        onChange={handleMonthChange}
        onCreate={() => setEditor({ mode: "create", day: dayjs() })}
      />
      <Box sx={{ height: 4, mb: 1 }}>{isFetching && <LinearProgress />}</Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      <MonthCalendar
        month={month}
        eventsByDay={eventsByDay}
        today={today}
        onSelectDay={(day) => setEditor({ mode: "create", day })}
      />
      {editor && (
        <EventEditor
          key={editorKey(editor)}
          state={editor}
          onClose={() => setEditor(null)}
          onSaved={handleSaved}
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
