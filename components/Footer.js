import Image from 'next/image';
import Link from 'next/link';
import { CONTACT_EMAIL, DEVELOPER, SECRETARIES } from '@/lib/data';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-10 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/yutira-logo.jpeg" alt="Yutira 2026" width={125} height={100} className="rounded-xl" />
            <div>
              <div className="font-semibold">Yutira 2026</div>
              <div className="text-sm text-white/70">Department of Civil Engineering,<br/>
              PSG College of Technology</div>
            </div>
          </div>
          <div className="mt-3 text-sm text-white/70">
            March 27 & March 28, 2026
          </div>
        </div>

        <div className="text-sm text-white/70">
          <div className="font-semibold text-white mb-2">Quick Links</div>
          <ul className="space-y-1">
            <li><Link className="hover:text-white" href="/events">Events</Link></li>
            <li><Link className="hover:text-white" href="/workshop">Workshop</Link></li>
            <li><Link className="hover:text-white" href="/paper">Paper Presentation</Link></li>
            <li><Link className="hover:text-white" href="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div className="text-sm text-white/70">
          <div className="font-semibold text-white mb-2">Secretaries</div>
          <ul className="space-y-1">
            {SECRETARIES.map((secretary, i) => (
              <li key={i}>
                {secretary.name} — {secretary.phone}
              </li>
            ))}
          </ul>
          <div className="mt-1 mb-4">
            <a className="hover:text-white" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <div className="font-semibold text-white mb-2">Developer</div>
          <div>{DEVELOPER.name}</div>
          <a className="hover:text-white" href={`mailto:${DEVELOPER.email}`}>{DEVELOPER.email}</a>
        </div>
      </div>
      <div className="py-4 text-center text-xs text-white/50 border-t border-white/10">
        © {new Date().getFullYear()} Yutira
      </div>
    </footer>
  );
}
