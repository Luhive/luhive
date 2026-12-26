const MINIMIZED_KEY = "luhive-newsletter-minimized";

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
