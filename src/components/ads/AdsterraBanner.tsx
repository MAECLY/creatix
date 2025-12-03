'use client';

import { useEffect, useRef } from 'react';

interface AdsterraBannerProps {
  adKey: string;
  width?: number;
  height?: number;
  className?: string;
}

export default function AdsterraBanner({
  adKey,
  width = 728,
  height = 90,
  className = ''
}: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (!adKey || scriptLoaded.current) return;

    if (containerRef.current && !containerRef.current.querySelector('script')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;
      script.dataset.cfasync = 'false';
      containerRef.current.appendChild(script);
      scriptLoaded.current = true;
    }

    return () => {
      scriptLoaded.current = false;
    };
  }, [adKey]);

  if (!adKey) return null;

  return (
    <div className={`flex justify-center ${className}`}>
      <div
        ref={containerRef}
        style={{ minWidth: width, minHeight: height }}
      >
        <div id={`container-${adKey}`} />
      </div>
    </div>
  );
}
