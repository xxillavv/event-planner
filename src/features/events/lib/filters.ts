import { importanceOptions } from "~/features/events/lib/importance";
import { type Importance } from "../../../../generated/prisma/enums";

export const SEARCH_PARAM = "q";
export const IMPORTANCE_PARAM = "importance";
export const SEARCH_MAX_LENGTH = 100;

export type EventFilters = {
  search: string;
  importance: Importance[];
};

type ParamsReader = { get: (name: string) => string | null };

export const parseFilters = (params: ParamsReader): EventFilters => {
  const requested = params.get(IMPORTANCE_PARAM)?.split(",") ?? [];

  return {
    search: (params.get(SEARCH_PARAM) ?? "").slice(0, SEARCH_MAX_LENGTH),
    importance: importanceOptions.filter((option) =>
      requested.includes(option),
    ),
  };
};

export const toImportanceParam = (importance: Importance[]) =>
  importance.length > 0 ? importance.join(",") : null;

export const toSearchParam = (search: string) => {
  const trimmed = search.trim();
  return trimmed ? trimmed : null;
};

export const hasActiveFilters = ({ search, importance }: EventFilters) =>
  search.trim() !== "" || importance.length > 0;
