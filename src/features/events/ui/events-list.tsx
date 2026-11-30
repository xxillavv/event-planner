"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useMemo } from "react";

import { groupByDay, toDayKey } from "~/features/events/lib/calendar";
import { importanceLabel } from "~/features/events/lib/importance";
import { type CalendarEvent } from "~/features/events/lib/types";
import { dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";

type EventsListProps = {
  events: CalendarEvent[];
  today: string | null;
  onSelectEvent: (event: CalendarEvent) => void;
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function EventsList({ events, today, onSelectEvent }: EventsListProps) {
  const days = useMemo(() => [...groupByDay(events)], [events]);

  return (
    <Stack spacing={3}>
      {days.map(([key, dayEvents]) => (
        <Box key={key} component="section">
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 1 }}
          >
            <Typography
              variant="subtitle1"
              component="h3"
              sx={{ fontWeight: 600 }}
            >
              {capitalize(dayjs(key).format("dddd, D MMMM"))}
            </Typography>
            {key === today && (
              <Chip label="Сьогодні" size="small" color="primary" />
            )}
          </Stack>
          <Paper variant="outlined">
            <List disablePadding>
              {dayEvents.map((event, index) => {
                const color = importanceColor[event.importance];
                return (
                  <ListItemButton
                    key={event.id}
                    divider={index < dayEvents.length - 1}
                    onClick={() => onSelectEvent(event)}
                    sx={{ alignItems: "flex-start", gap: 2, py: 1.5 }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        width: 44,
                        flexShrink: 0,
                        pt: 0.25,
                        color: "text.secondary",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {dayjs(event.date).format("HH:mm")}
                    </Typography>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center", minWidth: 0 }}
                      >
                        <Typography
                          variant="body1"
                          noWrap
                          sx={{ fontWeight: 500 }}
                        >
                          {event.title}
                        </Typography>
                        <Chip
                          label={importanceLabel[event.importance]}
                          size="small"
                          color={color}
                          variant="outlined"
                          sx={{ flexShrink: 0 }}
                        />
                      </Stack>
                      {event.description && (
                        <Typography
                          variant="body2"
                          sx={{
                            mt: 0.5,
                            color: "text.secondary",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            whiteSpace: "pre-line",
                          }}
                        >
                          {event.description}
                        </Typography>
                      )}
                    </Box>
                  </ListItemButton>
                );
              })}
            </List>
          </Paper>
        </Box>
      ))}
    </Stack>
  );
}
