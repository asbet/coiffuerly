import {
  errorMessages,
  type SupportedLocale,
  type ErrorCode,
} from "./errorMessages.js";

export function translateError(code: string, locale: string = "en"): string {
  const safeLocale: SupportedLocale =
    locale in errorMessages ? (locale as SupportedLocale) : "en";

  const dictionary = errorMessages[safeLocale];

  return dictionary[code as ErrorCode] ?? errorMessages.en.INTERNAL_ERROR;
}
