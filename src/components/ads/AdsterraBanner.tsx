'use client';

import { useEffect, useRef, useState } from 'react';

interface AdsterraBannerProps {
  adKey: string;
  width?: number;
  height?: number;
  className?: string;
}

function AdPlaceholder({ width, height }: { width: number; height: number }) {
  return (
    <div
      className="flex items-center justify-center bg-zinc-800/30 border border-zinc-700/30 rounded-lg"
      style={{ width, height }}
    >
      <span className="text-[10px] text-zinc-600 uppercase tracking-widest">
        Ad
      </span>
    </div>
  );
}

export default function AdsterraBanner({
  adKey,
  width = 728,
  height = 90,
  className = ''
}: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoaded = useRef(false);
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (!adKey || scriptLoaded.current) return;

    if (containerRef.current && !containerRef.current.querySelector('script')) {
      // Set atOptions before loading the script
      (window as unknown as { atOptions: object }).atOptions = {
        key: adKey,
        format: 'iframe',
        height: height,
        width: width,
        params: {}
      };

      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.src = `https://www.highperformanceformat.com/${adKey}/invoke.js`;

      script.onload = () => {
        // Give ad time to render
        setTimeout(() => setAdLoaded(true), 1000);
      };

      containerRef.current.appendChild(script);
      scriptLoaded.current = true;
    }

    return () => {
      scriptLoaded.current = false;
    };
  }, [adKey, width, height]);

  if (!adKey) return null;

  return (
    <div className={`flex justify-center ${className}`} data-ad-name="ADSTERRA_BANNER">
      <div
        ref={containerRef}
        className="relative"
        style={{ minWidth: width, minHeight: height }}
      >
        {!adLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <AdPlaceholder width={width} height={height} />
          </div>
        )}
        <div id={`container-${adKey}`} />
      </div>
    </div>
  );
}
