'use client';

import { useEffect, useMemo, useState } from 'react';

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function Countdown({ targetISO }) {
  const target = useMemo(() => new Date(targetISO).getTime(), [targetISO]);
  // Start empty so the server and client render the same markup, then
  // fill in the real time after mount to avoid a hydration mismatch.
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);

  const ready = now !== null;
  const diff = ready ? Math.max(0, target - now) : 0;

  if (ready && diff === 0) {
    return (
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 border border-white/15">
          <span className="text-sm text-white/80">
            YUTIRA 2026 is Live!
          </span>
        </div>
      </div>
    );
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (3600 * 24));
  const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const items = [
    { label: 'Days', value: ready ? String(days) : '--' },
    { label: 'Hours', value: ready ? pad(hours) : '--' },
    { label: 'Mins', value: ready ? pad(minutes) : '--' },
    { label: 'Secs', value: ready ? pad(seconds) : '--' },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 max-w-md mx-auto px-2">
      {items.map((i) => (
        <div
          key={i.label}
          className="card w-full px-2 py-2 flex flex-col items-center justify-center text-center"
        >
          <div className="text-lg sm:text-3xl font-semibold leading-none">
            {i.value}
          </div>
          <div className="text-[10px] sm:text-sm text-white/70 mt-1 leading-none">
            {i.label}
          </div>
        </div>
      ))}
    </div>
  );
}
