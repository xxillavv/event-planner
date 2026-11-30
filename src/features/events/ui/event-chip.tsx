import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";
import { type Importance } from "../../../../generated/prisma/enums";

type EventChipProps = {
  title: string;
  date: Date;
  importance: Importance;
};

export function EventChip({ title, date, importance }: EventChipProps) {
  const color = importanceColor[importance];

  return (
    <Box
      title={title}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        minWidth: 0,
        px: 0.75,
        py: 0.25,
        borderRadius: 1,
        borderLeft: 3,
        borderColor: `${color}.main`,
        bgcolor: `color-mix(in srgb, var(--mui-palette-${color}-main) 12%, transparent)`,
      }}
    >
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", flexShrink: 0 }}
      >
        {dayjs(date).format("HH:mm")}
      </Typography>
      <Typography variant="caption" noWrap sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
    </Box>
  );
}
