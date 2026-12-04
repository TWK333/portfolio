export function formatDuration(milliseconds: number): string {
  const safeMs = Number.isFinite(milliseconds) && milliseconds > 0 ? milliseconds : 0;
  const seconds = Math.round(safeMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${String(remainingSeconds).padStart(2, "0")}s`;
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function buildTrendSeries(
  generatedDate: string,
  entries: Array<{ date: string; visitors: number }>,
  windowDays: number,
): Array<{ date: string; visitors: number }> {
  if (entries.length === 0) return [];
  if (windowDays <= 1) return entries;

  const byDate = new Map(entries.map((item) => [item.date, item.visitors]));
  const [year, month, day] = generatedDate.split("-").map(Number);
  const anchorMs = Date.UTC(year || 1970, (month || 1) - 1, day || 1);

  return Array.from({ length: windowDays }, (_, index) => {
    const key = new Date(anchorMs - (windowDays - 1 - index) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    return {
      date: key,
      visitors: byDate.get(key) ?? 0,
    };
  });
}
