import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the Atelier team — sizing, orders, returns and press.',
};

export default function ContactPage() {
  return (
    <div className="container-x py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow">We&apos;re here to help</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Contact</h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
            Questions about sizing, an order, or a return? Send us a note and a real person will
            get back to you within one business day.
          </p>

          <dl className="mt-10 space-y-6 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Email</dt>
              <dd className="mt-1">hello@atelier.com</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Studio</dt>
              <dd className="mt-1">14 Warren Mews, London W1T</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Hours</dt>
              <dd className="mt-1">Mon–Fri, 9am–6pm GMT</dd>
            </div>
          </dl>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
