import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

const messages = { en, tr };

export function getMessages(locale: string) {
    return messages[locale as "en" | "tr"] ?? messages.en;
}
