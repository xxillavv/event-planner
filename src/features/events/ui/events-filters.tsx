"use client";

import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

import {
  importanceLabel,
  importanceOptions,
} from "~/features/events/lib/importance";
import { hasActiveFilters } from "~/features/events/lib/filters";
import { SearchField } from "~/features/events/ui/search-field";
import { importanceColor } from "~/shared/theme";
import { type Importance } from "../../../../generated/prisma/enums";

type EventsFiltersProps = {
  search: string;
  importance: Importance[];
  onSearchChange: (search: string) => void;
  onImportanceChange: (importance: Importance[]) => void;
  onReset: () => void;
};

export function EventsFilters({
  search,
  importance,
  onSearchChange,
  onImportanceChange,
  onReset,
}: EventsFiltersProps) {
  const active = hasActiveFilters({ search, importance });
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
      direction={{ xs: "column", md: "row" }}
      useFlexGap
      sx={{ gap: 1.5, mb: 2, alignItems: { md: "center" } }}
    >
      <Box sx={{ width: { xs: "100%", md: 360 } }}>
        <SearchField value={search} onChange={onSearchChange} />
      </Box>
      <Stack
        direction="row"
        useFlexGap
        role="group"
        aria-label="Фільтр за важливістю"
        sx={{ flexWrap: "wrap", gap: 1 }}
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
      {active && (
        <Button
          size="small"
          startIcon={<FilterAltOffIcon />}
          onClick={onReset}
          sx={{ alignSelf: { xs: "flex-start", md: "center" } }}
        >
          Скинути фільтри
        </Button>
      )}
    </Stack>
  );
}
