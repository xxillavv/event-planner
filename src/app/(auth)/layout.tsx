import EventNoteIcon from "@mui/icons-material/EventNote";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { ColorModeToggle } from "~/shared/ui/color-mode-toggle";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        p: 2,
        bgcolor: "background.default",
        position: "relative",
      }}
    >
      <Box sx={{ position: "absolute", top: 8, right: 8 }}>
        <ColorModeToggle />
      </Box>
      <Paper
        variant="outlined"
        sx={{ width: "100%", maxWidth: 420, p: { xs: 3, sm: 4 } }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center", mb: 3 }}
        >
          <EventNoteIcon color="primary" />
          <Typography variant="h6" component="span">
            Event Planner
          </Typography>
        </Stack>
        {children}
      </Paper>
    </Box>
  );
}
