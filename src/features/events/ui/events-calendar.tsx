"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import { keepPreviousData } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { useToday } from "~/features/events/hooks/use-today";
import {
  getGridRange,
  groupByDay,
  parseMonth,
  toMonthParam,
} from "~/features/events/lib/calendar";
import { CalendarToolbar } from "~/features/events/ui/calendar-toolbar";
import { MonthCalendar } from "~/features/events/ui/month-calendar";
import { type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";

export function EventsCalendar() {
  const searchParams = useSearchParams();
  const monthParam = toMonthParam(parseMonth(searchParams.get("month")));
  const month = useMemo(() => parseMonth(monthParam), [monthParam]);
  const range = useMemo(() => getGridRange(month), [month]);
  const today = useToday();

  const { data, error, isFetching } = api.event.list.useQuery(range, {
    placeholderData: keepPreviousData,
  });
  const eventsByDay = useMemo(() => groupByDay(data ?? []), [data]);

  const handleMonthChange = (next: Dayjs) => {
    const params = new URLSearchParams(searchParams);
    params.set("month", toMonthParam(next));
    window.history.pushState(null, "", `?${params.toString()}`);
  };

  return (
    <>
      <CalendarToolbar month={month} onChange={handleMonthChange} />
      <Box sx={{ height: 4, mb: 1 }}>{isFetching && <LinearProgress />}</Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}
      <MonthCalendar month={month} eventsByDay={eventsByDay} today={today} />
    </>
  );
}
