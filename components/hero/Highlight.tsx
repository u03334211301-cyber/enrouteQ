/** Renders `text` with the `highlight` substring in Amber (one phrase per headline). */
export function Highlight({ text, highlight }: { text: string; highlight?: string }) {
  if (!highlight) return <>{text}</>;
  const i = text.indexOf(highlight);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="text-amber-ink">{highlight}</span>
      {text.slice(i + highlight.length)}
    </>
  );
}
