"use client";

import AddIcon from "@mui/icons-material/Add";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ViewListIcon from "@mui/icons-material/ViewList";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";

import { type EventsViewMode } from "~/features/events/lib/view";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";

type EventsToolbarProps = {
  month: Dayjs;
  view: EventsViewMode;
  searching: boolean;
  onMonthChange: (month: Dayjs) => void;
  onViewChange: (view: EventsViewMode) => void;
  onCreate: () => void;
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function EventsToolbar({
  month,
  view,
  searching,
  onMonthChange,
  onViewChange,
  onCreate,
}: EventsToolbarProps) {
  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}
    >
      <Typography
        variant="h5"
        component="h2"
        sx={{ flexGrow: 1, minWidth: 0 }}
        noWrap
      >
        {searching
          ? "Результати пошуку"
          : capitalize(month.format("MMMM YYYY"))}
      </Typography>
      {!searching && (
        <>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={view}
            onChange={(_event, value: EventsViewMode | null) => {
              if (value) onViewChange(value);
            }}
            aria-label="Вигляд"
          >
            <ToggleButton value="calendar" aria-label="Календар">
              <CalendarMonthIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="list" aria-label="Список">
              <ViewListIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onMonthChange(dayjs().startOf("month"))}
          >
            Сьогодні
          </Button>
          <Stack direction="row">
            <IconButton
              aria-label="Попередній місяць"
              onClick={() => onMonthChange(month.subtract(1, "month"))}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              aria-label="Наступний місяць"
              onClick={() => onMonthChange(month.add(1, "month"))}
            >
              <ChevronRightIcon />
            </IconButton>
          </Stack>
        </>
      )}
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={onCreate}
        sx={{ display: { xs: "none", sm: "inline-flex" } }}
      >
        Нова подія
      </Button>
      <IconButton
        aria-label="Нова подія"
        color="primary"
        onClick={onCreate}
        sx={{ display: { xs: "inline-flex", sm: "none" } }}
      >
        <AddIcon />
      </IconButton>
    </Stack>
  );
}
