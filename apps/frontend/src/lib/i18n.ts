import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

export type Messages = typeof en;

const messages: Record<"en" | "tr", Messages> = {
    en,
    tr,
};

export function getMessages(locale?: string): Messages {
    return messages[locale as "en" | "tr"] ?? messages.en;
}

/**
 * Replace `{placeholder}` tokens in a message with the provided values.
 */
export function formatMessage(
    template: string,
    values: Record<string, string | number>,
): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) =>
        values[key] !== undefined ? String(values[key]) : match,
    );
}
