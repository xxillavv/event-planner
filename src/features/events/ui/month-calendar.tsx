"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { getMonthGrid, toDayKey } from "~/features/events/lib/calendar";
import { type CalendarEvent } from "~/features/events/lib/types";
import { EventChip } from "~/features/events/ui/event-chip";
import { type Dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";

const MAX_VISIBLE = 3;
const MAX_DOTS = 6;

type MonthCalendarProps = {
  month: Dayjs;
  eventsByDay: Map<string, CalendarEvent[]>;
  today: string | null;
  onSelectDay: (day: Dayjs) => void;
  onSelectEvent: (event: CalendarEvent) => void;
};

const visibleEvents = (events: CalendarEvent[]) =>
  events.length > MAX_VISIBLE ? events.slice(0, MAX_VISIBLE - 1) : events;

export function MonthCalendar({
  month,
  eventsByDay,
  today,
  onSelectDay,
  onSelectEvent,
}: MonthCalendarProps) {
  const weeks = getMonthGrid(month);

  return (
    <Box
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          bgcolor: "action.hover",
        }}
      >
        {weeks[0]?.map((day) => (
          <Typography
            key={day.day()}
            variant="caption"
            sx={{
              py: 1,
              textAlign: "center",
              color: "text.secondary",
              textTransform: "uppercase",
              fontWeight: 500,
            }}
          >
            {day.format("dd")}
          </Typography>
        ))}
      </Box>
      {weeks.map((week) => (
        <Box
          key={toDayKey(week[0]!)}
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          }}
        >
          {week.map((day, index) => {
            const key = toDayKey(day);
            const events = eventsByDay.get(key) ?? [];
            const shown = visibleEvents(events);
            const hidden = events.length - shown.length;
            const isToday = key === today;
            const inMonth = day.month() === month.month();

            return (
              <Box
                key={key}
                onClick={() => onSelectDay(day)}
                sx={{
                  minHeight: { xs: 56, sm: 112 },
                  p: 0.5,
                  minWidth: 0,
                  borderTop: 1,
                  borderLeft: index === 0 ? 0 : 1,
                  borderColor: "divider",
                  bgcolor: inMonth ? "transparent" : "action.hover",
                  cursor: "pointer",
                  "&:hover": { bgcolor: "action.selected" },
                }}
              >
                <ButtonBase
                  aria-label={`Додати подію на ${day.format("D MMMM")}`}
                  sx={{
                    width: 24,
                    height: 24,
                    mb: 0.5,
                    borderRadius: "50%",
                    typography: "caption",
                    fontWeight: isToday ? 600 : 400,
                    color: isToday
                      ? "primary.contrastText"
                      : inMonth
                        ? "text.primary"
                        : "text.disabled",
                    bgcolor: isToday ? "primary.main" : "transparent",
                    "&.Mui-focusVisible": {
                      outline: 2,
                      outlineColor: "primary.main",
                    },
                  }}
                >
                  {day.date()}
                </ButtonBase>
                <Stack
                  direction="row"
                  useFlexGap
                  sx={{
                    display: { xs: "flex", sm: "none" },
                    flexWrap: "wrap",
                    gap: 0.5,
                    px: 0.5,
                  }}
                >
                  {events.slice(0, MAX_DOTS).map((event) => (
                    <Box
                      key={event.id}
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor: `${importanceColor[event.importance]}.main`,
                      }}
                    />
                  ))}
                </Stack>
                <Stack
                  spacing={0.5}
                  sx={{ display: { xs: "none", sm: "flex" } }}
                >
                  {shown.map((event) => (
                    <EventChip
                      key={event.id}
                      title={event.title}
                      date={event.date}
                      importance={event.importance}
                      onClick={() => onSelectEvent(event)}
                    />
                  ))}
                  {hidden > 0 && (
                    <Typography
                      variant="caption"
                      sx={{ px: 0.75, color: "text.secondary" }}
                    >
                      ще {hidden}
                    </Typography>
                  )}
                </Stack>
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
