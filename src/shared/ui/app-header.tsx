import EventNoteIcon from "@mui/icons-material/EventNote";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

export function AppHeader({ children }: { children?: React.ReactNode }) {
  return (
    <AppBar position="sticky" color="default" elevation={0}>
      <Toolbar sx={{ gap: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <EventNoteIcon color="primary" />
        <Typography variant="h6" component="span" sx={{ flexGrow: 1 }}>
          Event Planner
        </Typography>
        {children}
      </Toolbar>
    </AppBar>
  );
}
