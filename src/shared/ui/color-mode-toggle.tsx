"use client";

import CheckIcon from "@mui/icons-material/Check";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useColorScheme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";

type Mode = "light" | "dark" | "system";

const options: { mode: Mode; label: string; icon: React.ReactNode }[] = [
  { mode: "light", label: "Світла", icon: <LightModeIcon fontSize="small" /> },
  { mode: "dark", label: "Темна", icon: <DarkModeIcon fontSize="small" /> },
  {
    mode: "system",
    label: "Як у системі",
    icon: <SettingsBrightnessIcon fontSize="small" />,
  },
];

export function ColorModeToggle() {
  const { mode, setMode } = useColorScheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = options.find((option) => option.mode === mode);

  return (
    <>
      <Tooltip title="Тема">
        <IconButton
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label={current ? `Тема: ${current.label}` : "Тема"}
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
        >
          {current?.icon ?? <SettingsBrightnessIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.mode}
            selected={option.mode === mode}
            onClick={() => {
              setMode(option.mode);
              setAnchor(null);
            }}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText>{option.label}</ListItemText>
            {option.mode === mode && (
              <CheckIcon
                fontSize="small"
                sx={{ ml: 2, color: "primary.main" }}
              />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
