export const errorMessages = {
  en: {
    USER_EXISTS: "Email already in use",
    INVALID_CREDENTIALS: "Invalid credentials",
    BAD_REQUEST: "Bad request",
    INTERNAL_ERROR: "Internal server error",
    PRISMA_ERROR: "Database error",
    UNIQUE_CONSTRAINT: "This value already exists",
    RECORD_NOT_FOUND: "Record not found",
    FORBIDDEN: "Forbidden",
    UNAUTHORIZED: "Unauthorized",
  },
  tr: {
    USER_EXISTS: "Bu e-posta zaten kullanılıyor",
    INVALID_CREDENTIALS: "Geçersiz giriş bilgileri",
    BAD_REQUEST: "Geçersiz istek",
    INTERNAL_ERROR: "Sunucu hatası",
    PRISMA_ERROR: "Veritabanı hatası",
    UNIQUE_CONSTRAINT: "Bu değer zaten mevcut",
    RECORD_NOT_FOUND: "Kayıt bulunamadı",
    FORBIDDEN: "Yasaklı işlem",
    UNAUTHORIZED: "Yetkisiz işlem",
  },
} as const;

export type SupportedLocale = keyof typeof errorMessages;
export type ErrorCode = keyof typeof errorMessages.en;
