import Link from 'next/link';

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'Women', href: '/shop/women' },
      { label: 'Men', href: '/shop/men' },
      { label: 'Kids', href: '/shop/kids' },
      { label: 'Accessories', href: '/shop/accessories' },
      { label: 'Sale', href: '/shop/sale' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Our Story', href: '/#story' },
      { label: 'Contact', href: '/contact' },
      { label: 'Shipping & Returns', href: '/contact' },
      { label: 'Sustainability', href: '/#story' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', href: '/login' },
      { label: 'Register', href: '/register' },
      { label: 'Order History', href: '/account' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-sand bg-ink text-bone">
      <div className="container-x grid grid-cols-2 gap-10 py-16 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-2xl font-bold tracking-[0.3em]">ATELIER</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-bone/70">
            Considered clothing in natural fabrics. Designed in-house, made to last.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-bone/60">
              {col.title}
            </h4>
            <ul className="mt-4 space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-bone/80 transition-colors hover:text-bone">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-bone/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-bone/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Atelier. All rights reserved.</p>
          <p className="uppercase tracking-widest">Crafted with care</p>
        </div>
      </div>
    </footer>
  );
}
