import AddIcon from "@mui/icons-material/Add";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import Button from "@mui/material/Button";

import { type EventFilters } from "~/features/events/lib/filters";
import { type Dayjs } from "~/shared/lib/dayjs";
import { EmptyState } from "~/shared/ui/empty-state";

type EventsEmptyStateProps = {
  month: Dayjs;
  filters: EventFilters;
  onCreate: () => void;
  onReset: () => void;
};

export function EventsEmptyState({
  month,
  filters,
  onCreate,
  onReset,
}: EventsEmptyStateProps) {
  const search = filters.search.trim();
  const period = month.format("MMMM YYYY");
  const resetButton = (
    <Button
      variant="outlined"
      startIcon={<FilterAltOffIcon />}
      onClick={onReset}
    >
      Скинути фільтри
    </Button>
  );

  if (search) {
    return (
      <EmptyState
        icon={<SearchOffIcon />}
        title={`Нічого не знайдено за запитом «${search}»`}
        description="Спробуйте інше слово або скиньте фільтри"
        action={resetButton}
      />
    );
  }

  if (filters.importance.length > 0) {
    return (
      <EmptyState
        icon={<FilterAltOffIcon />}
        title={`На ${period} немає подій з вибраною важливістю`}
        action={resetButton}
      />
    );
  }

  return (
    <EmptyState
      icon={<EventBusyIcon />}
      title={`На ${period} подій немає`}
      description="Додайте першу подію, щоб вона з’явилась у списку"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
          Створити подію
        </Button>
      }
    />
  );
}
