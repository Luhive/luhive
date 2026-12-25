/** One failed part leaves a gap on the page instead of an error page. */
export async function orFallback<Value>(part: string, promise: Promise<Value>, fallback: Value) {
  try {
    return await promise;
  } catch (error) {
    console.error(`Failed to load ${part} for the club page:`, error);
    return fallback;
  }
}
