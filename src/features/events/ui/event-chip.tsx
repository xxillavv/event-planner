import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";

import { importanceLabel } from "~/features/events/lib/importance";
import { dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";
import { type Importance } from "../../../../generated/prisma/enums";

type EventChipProps = {
  title: string;
  date: Date;
  importance: Importance;
  onClick: () => void;
};

export function EventChip({
  title,
  date,
  importance,
  onClick,
}: EventChipProps) {
  const color = importanceColor[importance];
  const time = dayjs(date).format("HH:mm");

  return (
    <ButtonBase
      title={title}
      aria-label={`${time} ${title}, ${importanceLabel[importance].toLowerCase()}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      sx={{
        width: "100%",
        justifyContent: "flex-start",
        gap: 0.5,
        minWidth: 0,
        px: 0.75,
        py: 0.25,
        borderRadius: 1,
        borderLeft: 3,
        borderColor: `${color}.main`,
        textAlign: "left",
        bgcolor: `color-mix(in srgb, var(--mui-palette-${color}-main) 12%, transparent)`,
        "&:hover": {
          bgcolor: `color-mix(in srgb, var(--mui-palette-${color}-main) 22%, transparent)`,
        },
        "&.Mui-focusVisible": { outline: 2, outlineColor: `${color}.main` },
      }}
    >
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", flexShrink: 0 }}
      >
        {time}
      </Typography>
      <Typography variant="caption" noWrap sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
    </ButtonBase>
  );
}
