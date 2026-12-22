'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Events' },
  { href: '/workshop', label: 'Workshop' },
  { href: '/paper', label: 'Paper' },
  { href: '/sponsors', label: 'Sponsors' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  // The mobile menu remembers the page it was opened on, so it closes by
  // itself when the route changes.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;

  // Logged-in user, used to show Dashboard/Admin and Logout
  const [me, setMe] = useState(null);

  // Refresh the login state on every route change
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/me');
        const data = await res.json();
        if (res.ok) setMe(data);
        else setMe(null);
      } catch {
        setMe(null);
      }
    })();
  }, [pathname]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMe(null);
    router.push('/');
    router.refresh();
  }

  const isAdmin = me?.role === 'admin';
  const isUser = !!me && !isAdmin;

  return (
    <header className="sticky top-0 z-50 backdrop-blur border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <Image
            src="/psg-logo.jpeg"
            alt="Yutira 2026"
            width={250}
            height={100}
            className="rounded-lg shrink-0"
            priority
          />
          <div className="leading-tight min-w-0">
            <div className="font-semibold truncate">PSG College Of Technology</div>
            <div className="text-xs text-white/70 truncate">Yutira 2026 </div>
          </div>
        </Link>

        {/* Desktop links */}
        <nav className="ml-auto hidden md:flex items-center gap-4">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm ${active ? 'text-white' : 'text-white/75 hover:text-white'} transition`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side actions */}
        <div className="ml-auto md:ml-0 flex items-center gap-2">
          {/* Hamburger (mobile only) */}
          <button
            type="button"
            className="md:hidden px-3 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-sm"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            ☰
          </button>

          {/* Logged OUT: show Register + Login */}
          {!me && (
            <>
              <Link
                href="/register"
                className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="px-3 py-2 rounded-xl border border-white/20 text-sm hover:bg-white/10"
              >
                Login
              </Link>
            </>
          )}

          {/* Logged IN: show Dashboard/Admin + Logout */}
          {me && (
            <>
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
                >
                  Admin
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
                >
                  Dashboard
                </Link>
              )}

              <button
                onClick={logout}
                className="px-3 py-2 rounded-xl border border-white/20 text-sm hover:bg-white/10"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-3 grid gap-2">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`px-3 py-2 rounded-xl text-sm ${
                    active ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}

            {/* Optional: actions also inside mobile dropdown */}
            {!me ? (
              <>
                <Link
                  href="/register"
                  className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  className="px-3 py-2 rounded-xl border border-white/20 text-sm hover:bg-white/10"
                >
                  Login
                </Link>
              </>
            ) : (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
                  >
                    Admin
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="px-3 py-2 rounded-xl bg-white text-black text-sm font-medium hover:bg-white/90"
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="px-3 py-2 rounded-xl border border-white/20 text-sm hover:bg-white/10 text-left"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}