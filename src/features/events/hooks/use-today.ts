import { useSyncExternalStore } from "react";

import { toDayKey } from "~/features/events/lib/calendar";
import { dayjs } from "~/shared/lib/dayjs";

const subscribe = () => () => undefined;

export const useToday = () =>
  useSyncExternalStore(
    subscribe,
    () => toDayKey(dayjs()),
    () => null,
  );
