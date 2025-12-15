'use client';

import { useEffect, useRef, useState } from 'react';

interface AdsterraNativeProps {
  adKey: string;
  domain?: string;
  className?: string;
}

function NativeAdPlaceholder() {
  return (
    <div className="w-full py-4 flex items-center justify-center bg-zinc-800/20 border border-zinc-700/20 rounded-lg">
      <span className="text-[10px] text-zinc-600 uppercase tracking-widest">
        Sponsored
      </span>
    </div>
  );
}

export default function AdsterraNative({
  adKey,
  domain = 'pl28265921.effectivegatecpm.com',
  className = ''
}: AdsterraNativeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoaded = useRef(false);
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (!adKey || scriptLoaded.current) return;

    if (containerRef.current && !containerRef.current.querySelector('script')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://${domain}/${adKey}/invoke.js`;
      script.dataset.cfasync = 'false';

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
  }, [adKey, domain]);

  if (!adKey) return null;

  return (
    <div className={`w-full ${className}`} data-ad-name="ADSTERRA_NATIVE">
      <div ref={containerRef} className="relative min-h-[60px]">
        {!adLoaded && (
          <div className="absolute inset-0">
            <NativeAdPlaceholder />
          </div>
        )}
        <div id={`container-${adKey}`} />
      </div>
    </div>
  );
}
