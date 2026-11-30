"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

import {
  importanceLabel,
  importanceOptions,
} from "~/features/events/lib/importance";
import { importanceColor } from "~/shared/theme";
import { type Importance } from "../../../../generated/prisma/enums";

type EventsFiltersProps = {
  importance: Importance[];
  onImportanceChange: (importance: Importance[]) => void;
};

export function EventsFilters({
  importance,
  onImportanceChange,
}: EventsFiltersProps) {
  const toggle = (option: Importance) =>
    onImportanceChange(
      importance.includes(option)
        ? importance.filter((value) => value !== option)
        : importanceOptions.filter(
            (value) => value === option || importance.includes(value),
          ),
    );

  return (
    <Stack
      direction="row"
      useFlexGap
      role="group"
      aria-label="Фільтр за важливістю"
      sx={{ flexWrap: "wrap", gap: 1, mb: 2 }}
    >
      {importanceOptions.map((option) => {
        const selected = importance.includes(option);
        const color = importanceColor[option];
        return (
          <Chip
            key={option}
            label={importanceLabel[option]}
            aria-pressed={selected}
            onClick={() => toggle(option)}
            color={selected ? color : "default"}
            variant={selected ? "filled" : "outlined"}
            icon={
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: selected ? "currentColor" : `${color}.main`,
                }}
              />
            }
          />
        );
      })}
    </Stack>
  );
}
