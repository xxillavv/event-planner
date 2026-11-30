"use client";

import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { dayjs, type Dayjs } from "~/shared/lib/dayjs";

type CalendarToolbarProps = {
  month: Dayjs;
  onChange: (month: Dayjs) => void;
};

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function CalendarToolbar({ month, onChange }: CalendarToolbarProps) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
      <Typography
        variant="h5"
        component="h2"
        sx={{ flexGrow: 1, minWidth: 0 }}
        noWrap
      >
        {capitalize(month.format("MMMM YYYY"))}
      </Typography>
      <Button
        variant="outlined"
        size="small"
        onClick={() => onChange(dayjs().startOf("month"))}
      >
        Сьогодні
      </Button>
      <IconButton
        aria-label="Попередній місяць"
        onClick={() => onChange(month.subtract(1, "month"))}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton
        aria-label="Наступний місяць"
        onClick={() => onChange(month.add(1, "month"))}
      >
        <ChevronRightIcon />
      </IconButton>
    </Stack>
  );
}
