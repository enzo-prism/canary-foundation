/** Keeps compounds such as "High-Grade" on one line in large headings. */
export function keepHyphenated(text: string) {
  return text.split(/(\S+-\S+)/).map((part, index) =>
    index % 2 ? <span key={index} className="whitespace-nowrap">{part}</span> : part,
  );
}
