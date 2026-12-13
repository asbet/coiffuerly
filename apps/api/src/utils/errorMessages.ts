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
    COIFFEUR_NOT_FOUND: "Coiffeur not found",
    SERVICES_REQUIRED: "At least one service is required",
    INVALID_START_TIME: "Invalid appointment start time",
    PAST_DATE_NOT_ALLOWED: "Appointment cannot be scheduled in the past",
    SLOT_ALREADY_BOOKED: "The selected time slot is already booked",
    APPOINTMENT_NOT_FOUND: "Appointment not found",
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
    COIFFEUR_NOT_FOUND: "Kuaför bulunamadı",
    SERVICES_REQUIRED: "En az bir hizmet seçilmelidir",
    INVALID_START_TIME: "Geçersiz randevu başlangıç zamanı",
    PAST_DATE_NOT_ALLOWED: "Geçmiş bir tarihe randevu alınamaz",
    SLOT_ALREADY_BOOKED: "Seçilen saat dilimi zaten dolu",
    APPOINTMENT_NOT_FOUND: "Randevu bulunamadı",
  },
} as const;

export type SupportedLocale = keyof typeof errorMessages;
export type ErrorCode = keyof typeof errorMessages.en;
