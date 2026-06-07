export function getErrorMessage(
    errors: { message?: string }[] | undefined,
    fallback: string,
) {
    return errors?.[0]?.message ?? fallback;
}