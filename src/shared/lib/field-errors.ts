export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const firstFieldErrors = <T>(
  errors: Partial<Record<keyof T, string[] | undefined>>,
): FieldErrors<T> => {
  const result: FieldErrors<T> = {};
  for (const key in errors) {
    const message = errors[key]?.[0];
    if (message) result[key] = message;
  }
  return result;
};
