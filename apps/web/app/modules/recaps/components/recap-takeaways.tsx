/** Lines apart, without numbers: no takeaway comes before another. */
export function RecapTakeaways({ takeaways }: { takeaways: string[] }) {
  return (
    <ul className="divide-y">
      {takeaways.map((takeaway) => (
        <li key={takeaway} className="text-pretty py-4 text-[17px] leading-7 first:pt-0 last:pb-0">
          {takeaway}
        </li>
      ))}
    </ul>
  );
}
