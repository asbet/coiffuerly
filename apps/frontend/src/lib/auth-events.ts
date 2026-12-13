export const AUTH_CHANGE_EVENT = "coiffuerly:auth-change";

/**
 * Notify the rest of the UI that the stored authentication session changed.
 * Useful for components (like the navbar) that stay mounted across routes.
 */
export function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}
