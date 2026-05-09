import { useEffect, useRef } from 'react';

interface AdUnitProps {
  slot: string;
  format?: 'banner' | 'rectangle' | 'leaderboard' | 'skyscraper';
}

const sizeMap = {
  banner: 'w-full h-[90px]',
  rectangle: 'w-[300px] h-[250px]',
  leaderboard: 'w-full h-[90px]',
  skyscraper: 'w-[160px] h-[600px]',
};

export function AdUnit({ slot, format = 'banner' }: AdUnitProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const script = document.createElement('script');
      script.src = 'https://monetag.com/ads.js';
      script.async = true;
      script.setAttribute('data-slot', slot);
      ref.current?.appendChild(script);
    } catch {
      /* ad block or offline */
    }
  }, [slot]);

  return (
    <div
      ref={ref}
      className={`${sizeMap[format]} mx-auto my-4 flex items-center justify-center bg-gray-100`}
      aria-label="Advertisement"
    />
  );
}
