"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useMemo } from "react";

import { groupByDay } from "~/features/events/lib/calendar";
import { importanceLabel } from "~/features/events/lib/importance";
import { type CalendarEvent } from "~/features/events/lib/types";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";

type EventsListProps = {
  month: Dayjs;
  events: CalendarEvent[];
  loading: boolean;
  today: string | null;
  onSelectEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onCreate: () => void;
};

const formatDayHeading = (key: string) => {
  const day = dayjs(key);
  return day.format(
    day.isSame(dayjs(), "year") ? "dddd, D MMMM" : "dddd, D MMMM YYYY",
  );
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

function ListSkeleton() {
  return (
    <Stack spacing={3} aria-busy="true" aria-label="Завантаження подій">
      {[3, 2].map((rows, section) => (
        <Box key={section}>
          <Skeleton variant="text" width={180} sx={{ mb: 1 }} />
          <Paper variant="outlined">
            {Array.from({ length: rows }, (_, row) => (
              <Stack key={row} direction="row" spacing={2} sx={{ p: 2 }}>
                <Skeleton variant="text" width={44} />
                <Box sx={{ flexGrow: 1 }}>
                  <Skeleton variant="text" width="40%" />
                  <Skeleton variant="text" width="70%" />
                </Box>
              </Stack>
            ))}
          </Paper>
        </Box>
      ))}
    </Stack>
  );
}

function EmptyList({
  month,
  onCreate,
}: {
  month: Dayjs;
  onCreate: () => void;
}) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 4, sm: 6 }, textAlign: "center" }}>
      <EventBusyIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
      <Typography variant="h6" component="p">
        На {month.format("MMMM YYYY")} подій немає
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
        Додайте першу подію, щоб вона з’явилась у списку
      </Typography>
      <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
        Створити подію
      </Button>
    </Paper>
  );
}

export function EventsList({
  month,
  events,
  loading,
  today,
  onSelectEvent,
  onDeleteEvent,
  onCreate,
}: EventsListProps) {
  const days = useMemo(() => [...groupByDay(events)], [events]);

  if (loading) return <ListSkeleton />;
  if (days.length === 0) return <EmptyList month={month} onCreate={onCreate} />;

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
              {capitalize(formatDayHeading(key))}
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
                  <ListItem
                    key={event.id}
                    disablePadding
                    divider={index < dayEvents.length - 1}
                    secondaryAction={
                      <IconButton
                        edge="end"
                        aria-label={`Видалити подію «${event.title}»`}
                        onClick={() => onDeleteEvent(event)}
                      >
                        <DeleteOutlinedIcon fontSize="small" />
                      </IconButton>
                    }
                  >
                    <ListItemButton
                      onClick={() => onSelectEvent(event)}
                      sx={{ alignItems: "flex-start", gap: 2, py: 1.5, pr: 7 }}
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
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Box>
      ))}
    </Stack>
  );
}
