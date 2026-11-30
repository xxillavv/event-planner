import Typography from "@mui/material/Typography";

import { EventsCalendar } from "~/features/events/ui/events-calendar";

export default function Home() {
  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Мої події
      </Typography>
      <EventsCalendar />
    </>
  );
}
