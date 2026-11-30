"use client";

import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { type CalendarEvent } from "~/features/events/lib/types";
import { EventChip } from "~/features/events/ui/event-chip";
import { type Dayjs } from "~/shared/lib/dayjs";

type DayEventsPopoverProps = {
  anchorEl: HTMLElement | null;
  day: Dayjs | null;
  events: CalendarEvent[];
  onClose: () => void;
  onSelectEvent: (event: CalendarEvent) => void;
};

export function DayEventsPopover({
  anchorEl,
  day,
  events,
  onClose,
  onSelectEvent,
}: DayEventsPopoverProps) {
  return (
    <Popover
      open={Boolean(anchorEl && day)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      slotProps={{ paper: { sx: { p: 1.5, width: 260 } } }}
    >
      {day && (
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {day.format("D MMMM, dddd")}
        </Typography>
      )}
      <Stack spacing={0.5}>
        {events.map((event) => (
          <EventChip
            key={event.id}
            title={event.title}
            date={event.date}
            importance={event.importance}
            onClick={() => {
              onClose();
              onSelectEvent(event);
            }}
          />
        ))}
      </Stack>
    </Popover>
  );
}
