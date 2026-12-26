type RecapTakeawaysProps = { title: string; takeaways: string[] };

export function RecapTakeaways({ title, takeaways }: RecapTakeawaysProps) {
  if (takeaways.length === 0) return null;

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold leading-tight">{title}</h2>
      <ol className="space-y-4">
        {takeaways.map((takeaway, index) => (
          <li key={takeaway} className="flex gap-4 text-[17px] leading-relaxed">
            <span aria-hidden className="w-5 shrink-0 font-semibold tabular-nums text-primary">
              {index + 1}
            </span>
            <span className="min-w-0 text-pretty">{takeaway}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
