const messages: Record<string, string> = {
  OAuthAccountNotLinked:
    "Цей email уже зареєстрований з паролем. Увійдіть за допомогою email і пароля",
  AccessDenied: "Доступ заборонено",
};

export const authErrorMessage = (code: string | undefined) => {
  if (!code) return null;
  return messages[code] ?? "Не вдалося увійти. Спробуйте ще раз";
};
