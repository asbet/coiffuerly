import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

export type Messages = typeof en;

const messages: Record<"en" | "tr", Messages> = {
    en,
    tr,
};

export function getMessages(locale: string): Messages {
    return messages[locale as "en" | "tr"] ?? messages.en;
}