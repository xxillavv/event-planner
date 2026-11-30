"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { ukUA } from "@mui/x-date-pickers/locales";
import "dayjs/locale/uk";

import { theme } from "~/shared/theme";
import { TRPCReactProvider } from "~/trpc/react";

const pickersLocaleText =
  ukUA.components.MuiLocalizationProvider.defaultProps.localeText;

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale="uk"
          localeText={pickersLocaleText}
        >
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
