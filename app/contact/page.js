import Section from '@/components/Section';
import { CONTACT_EMAIL, DEVELOPER, SECRETARIES } from '@/lib/data';

export const metadata = { title: 'Contact | Yutira 2026' };

export default function ContactPage() {
  return (
    <Section title="Contact Us" subtitle="Reach us through Instagram or Email">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-6">
          <div className="font-semibold">Instagram</div>
          <div className="mt-2 text-sm text-white/80">
            <a className="link" href="https://www.instagram.com/cea_ici_psgtech/" target="_blank" rel="noreferrer">
              https://www.instagram.com/cea_ici_psgtech/
            </a>
          </div>

          <div className="mt-5 font-semibold">Gmail</div>
          <div className="mt-2 text-sm text-white/80">
            <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </div>

        <div className="card p-6">
          <div className="font-semibold">Secretaries</div>
          <div className="mt-3 text-sm text-white/80 space-y-2">
            {SECRETARIES.map((secretary, i) => (
              <div key={i}>
                <div className="text-white/90 font-semibold">{secretary.name}</div>
                <div>{secretary.phone}</div>
              </div>
            ))}
            <div className="text-white/60">
              Reach the secretaries at{' '}
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="font-semibold">Developer</div>
            <div className="mt-2 text-sm text-white/80">
              <div className="text-white/90 font-semibold">{DEVELOPER.name}</div>
              <a className="link" href={`mailto:${DEVELOPER.email}`}>{DEVELOPER.email}</a>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
