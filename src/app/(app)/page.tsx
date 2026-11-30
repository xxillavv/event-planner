import Typography from "@mui/material/Typography";

import { EventsView } from "~/features/events/ui/events-view";

export default function Home() {
  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Мої події
      </Typography>
      <EventsView />
    </>
  );
}
