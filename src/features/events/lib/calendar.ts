import { dayjs, type Dayjs } from "~/shared/lib/dayjs";

const DAYS_IN_WEEK = 7;
const WEEKS_IN_GRID = 6;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const MONTH_FORMAT = "YYYY-MM";
export const DAY_FORMAT = "YYYY-MM-DD";

export const toMonthParam = (month: Dayjs) => month.format(MONTH_FORMAT);

export const toDayKey = (date: Dayjs | Date) => dayjs(date).format(DAY_FORMAT);

export const parseMonth = (value: string | null | undefined): Dayjs =>
  value && MONTH_PATTERN.test(value)
    ? dayjs(`${value}-01`).startOf("month")
    : dayjs().startOf("month");

const gridStart = (month: Dayjs) => month.startOf("month").startOf("week");

export const getMonthGrid = (month: Dayjs): Dayjs[][] => {
  const start = gridStart(month);
  return Array.from({ length: WEEKS_IN_GRID }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_, day) =>
      start.add(week * DAYS_IN_WEEK + day, "day"),
    ),
  );
};

export const getGridRange = (month: Dayjs) => {
  const start = gridStart(month);
  return {
    from: start.toDate(),
    to: start.add(WEEKS_IN_GRID * DAYS_IN_WEEK, "day").toDate(),
  };
};

export const getMonthRange = (month: Dayjs) => ({
  from: month.startOf("month").toDate(),
  to: month.startOf("month").add(1, "month").toDate(),
});

const DEFAULT_EVENT_HOUR = 9;

export const defaultEventDate = (day: Dayjs, now: Dayjs = dayjs()) =>
  day.isSame(now, "day")
    ? now.add(1, "hour").startOf("hour")
    : day.hour(DEFAULT_EVENT_HOUR).startOf("hour");

export const groupByDay = <T extends { date: Date }>(events: T[]) => {
  const result = new Map<string, T[]>();
  for (const event of events) {
    const key = toDayKey(event.date);
    const bucket = result.get(key);
    if (bucket) bucket.push(event);
    else result.set(key, [event]);
  }
  return result;
};
