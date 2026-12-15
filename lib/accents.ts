// Theme C accent colours. Each set pairs a block colour with a text shade that passes 4.5:1 on paper.
// Full class names are written out so Tailwind can find them.
export const accents = [
  { bar: "bg-cobalt", text: "text-cobalt", border: "border-cobalt" },
  { bar: "bg-signal", text: "text-signal-ink", border: "border-signal" },
  { bar: "bg-gold", text: "text-gold-dark", border: "border-gold" },
  { bar: "bg-green-ink", text: "text-green-ink", border: "border-green-ink" },
] as const;

export const accent = (i: number) => accents[i % accents.length];
