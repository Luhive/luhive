export function getSafeReturnTo(returnTo: string | null): string | null {
	if (!returnTo) return null;

	const trimmed = returnTo.trim();
	// Browsers read `/\host` like `//host`, so both forms are refused.
	if (!trimmed.startsWith("/") || /^\/[/\\]/.test(trimmed)) return null;

	return trimmed;
}
