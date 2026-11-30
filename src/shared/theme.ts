"use client";

import { createTheme } from "@mui/material/styles";

import { type Importance } from "../../generated/prisma/enums";

export const importanceColor = {
  NORMAL: "info",
  IMPORTANT: "warning",
  CRITICAL: "error",
} as const satisfies Record<Importance, "info" | "warning" | "error">;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: { light: true, dark: true },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "var(--font-geist), system-ui, sans-serif",
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: "none" } },
    },
  },
});
