const editions = [
  { name: "Orientation", style: "orbit", glyph: "◎" },
  { name: "Workshop", style: "gridart", glyph: "✳" },
  { name: "Print studio", style: "print", glyph: "◒" },
  { name: "Listening session", style: "sound", glyph: "≋" },
];
export function Art({ id }: { id: string }) {
  const i = id.includes("workshop")
    ? 1
    : id.includes("print")
      ? 2
      : id.includes("listening")
        ? 3
        : 0;
  const e = editions[i];
  const caption = i === 0 && !["welcome-to-cui","orientation"].includes(id) ? "Campus event" : e.name;
  return (
    <div aria-hidden="true" className={"poster " + e.style}>
      <span>CUI &nbsp; / &nbsp; EVENT SERIES</span>
      <i>{e.glyph}</i>
      <b>{caption}</b>
    </div>
  );
}
