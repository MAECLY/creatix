'use client';

import { useEffect, useRef } from 'react';

interface AdsterraSocialBarProps {
  adKey: string;
  domain?: string;
}

export default function AdsterraSocialBar({
  adKey,
  domain = 'pl28265989.effectivegatecpm.com'
}: AdsterraSocialBarProps) {
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (!adKey || scriptLoaded.current) return;

    // Social Bar script is added to document body
    const existingScript = document.querySelector(`script[src*="${adKey}"]`);
    if (!existingScript) {
      // Build the path from the key (e.g., "936b95..." -> "93/6b/95/")
      const pathPrefix = `${adKey.slice(0, 2)}/${adKey.slice(2, 4)}/${adKey.slice(4, 6)}/`;

      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.dataset.adName = 'ADSTERRA_SOCIAL';
      script.src = `https://${domain}/${pathPrefix}${adKey}.js`;
      document.body.appendChild(script);
      scriptLoaded.current = true;
    }

    return () => {
      // Cleanup on unmount
      const script = document.querySelector(`script[src*="${adKey}"]`);
      if (script) {
        script.remove();
      }
      scriptLoaded.current = false;
    };
  }, [adKey, domain]);

  // Social Bar renders itself, no container needed
  return null;
}
