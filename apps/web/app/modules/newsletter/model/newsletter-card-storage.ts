const HIDDEN_UNTIL_KEY = "luhive-newsletter-signed-up-until";
const MINIMIZED_KEY = "luhive-newsletter-minimized";
const HIDDEN_FOR_MS = 365 * 24 * 60 * 60 * 1000;

export function isCardHiddenOnDevice(): boolean {
  try {
    return Number(localStorage.getItem(HIDDEN_UNTIL_KEY)) > Date.now();
  } catch {
    return false;
  }
}

/** After a signup. */
export function hideCardOnDevice(): void {
  try {
    localStorage.setItem(HIDDEN_UNTIL_KEY, String(Date.now() + HIDDEN_FOR_MS));
  } catch {
    // Storage is blocked. The card stays away until the next page.
  }
}

export function isCardMinimizedOnDevice(): boolean {
  try {
    return localStorage.getItem(MINIMIZED_KEY) !== null;
  } catch {
    return false;
  }
}

/** From now on the card starts small on this device. */
export function minimizeCardOnDevice(): void {
  try {
    localStorage.setItem(MINIMIZED_KEY, "1");
  } catch {
    // Storage is blocked. The card stays small until the next page.
  }
}
