"use client";

import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { useEffect, useRef, useState } from "react";

import { SEARCH_MAX_LENGTH } from "~/features/events/lib/filters";
import { useDebouncedValue } from "~/shared/hooks/use-debounced-value";

const DEBOUNCE_MS = 300;

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export function SearchField({ value, onChange }: SearchFieldProps) {
  const [input, setInput] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const debounced = useDebouncedValue(input, DEBOUNCE_MS);
  const emitted = useRef(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    if (value !== emitted.current) {
      emitted.current = value;
      setInput(value);
    }
  }

  useEffect(() => {
    if (debounced === emitted.current) return;
    emitted.current = debounced;
    onChange(debounced);
  }, [debounced, onChange]);

  const clear = () => {
    setInput("");
    emitted.current = "";
    onChange("");
  };

  return (
    <TextField
      value={input}
      onChange={(event) => setInput(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && input) clear();
      }}
      placeholder="Пошук за назвою або описом"
      size="small"
      fullWidth
      slotProps={{
        htmlInput: {
          "aria-label": "Пошук подій",
          maxLength: SEARCH_MAX_LENGTH,
        },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: input ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                edge="end"
                aria-label="Очистити пошук"
                onClick={clear}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
    />
  );
}
