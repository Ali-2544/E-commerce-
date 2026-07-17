const PROPS = [
  {
    title: 'Complimentary shipping',
    body: 'Free delivery on every order over $150, dispatched within 24 hours.',
    icon: (
      <>
        <path d="M2 8h11v9H2z" />
        <path d="M13 11h4l3 3v3h-7z" />
        <circle cx="6" cy="19" r="2" />
        <circle cx="16" cy="19" r="2" />
      </>
    ),
  },
  {
    title: 'Free 30-day returns',
    body: 'Not right? Send it back within 30 days, no questions and no cost.',
    icon: (
      <>
        <path d="M3 11a8 8 0 1 1 2.5 5.8" />
        <path d="M3 5v6h6" />
      </>
    ),
  },
  {
    title: 'Natural fabrics',
    body: 'Merino, linen, silk and organic cotton from mills that share our values.',
    icon: (
      <>
        <path d="M12 3c3 3 4.5 6 4.5 9a4.5 4.5 0 0 1-9 0c0-3 1.5-6 4.5-9Z" />
        <path d="M12 21v-7" />
      </>
    ),
  },
  {
    title: 'Made in limited runs',
    body: 'Small batches, ethically produced. No overstock, no landfill.',
    icon: (
      <>
        <path d="M12 2 3 7v10l9 5 9-5V7Z" />
        <path d="M3 7l9 5 9-5" />
        <path d="M12 22V12" />
      </>
    ),
  },
];

export function ValueProps() {
  return (
    <section className="border-y border-sand bg-white">
      <div className="container-x grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {PROPS.map((p) => (
          <div key={p.title}>
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent"
              aria-hidden
            >
              {p.icon}
            </svg>
            <h3 className="mt-4 font-display text-lg font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
