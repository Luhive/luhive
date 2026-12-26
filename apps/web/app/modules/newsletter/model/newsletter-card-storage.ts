const HIDDEN_UNTIL_KEY = "luhive-newsletter-hidden-until";
const HIDDEN_FOR_MS = 365 * 24 * 60 * 60 * 1000;

export function isCardHiddenOnDevice(): boolean {
  try {
    return Number(localStorage.getItem(HIDDEN_UNTIL_KEY)) > Date.now();
  } catch {
    return false;
  }
}

export function hideCardOnDevice(): void {
  try {
    localStorage.setItem(HIDDEN_UNTIL_KEY, String(Date.now() + HIDDEN_FOR_MS));
  } catch {
    // Storage is blocked. The card stays away until the next page.
  }
}
