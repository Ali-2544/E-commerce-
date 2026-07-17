const ITEMS = [
  'Natural fibres',
  'Made in limited runs',
  'Free 30-day returns',
  'Designed in-house',
  'Complimentary shipping over $150',
  'Worn for years, not seasons',
];

export function Marquee() {
  return (
    <div className="overflow-hidden border-y border-sand bg-ink py-4">
      {/* The list is rendered twice; the track animates by -50% so the second
          copy lands exactly where the first began — a seamless loop.
          motion-reduce disables it for users who ask for less movement. */}
      <div className="flex w-max animate-marquee motion-reduce:animate-none">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
            {ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-8 whitespace-nowrap px-8">
                <span className="text-xs uppercase tracking-[0.25em] text-bone/80">{item}</span>
                <span className="text-accent">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
