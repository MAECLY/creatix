'use client';

import { useEffect, useRef } from 'react';

interface AdsterraNativeProps {
  adKey: string;
  className?: string;
}

export default function AdsterraNative({
  adKey,
  className = ''
}: AdsterraNativeProps) {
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
    <div className={`w-full ${className}`}>
      <div ref={containerRef}>
        <div id={`container-${adKey}`} />
      </div>
    </div>
  );
}
