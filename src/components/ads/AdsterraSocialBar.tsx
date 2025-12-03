'use client';

import { useEffect, useRef } from 'react';

interface AdsterraSocialBarProps {
  adKey: string;
}

export default function AdsterraSocialBar({ adKey }: AdsterraSocialBarProps) {
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (!adKey || scriptLoaded.current) return;

    // Social Bar script is added to document body
    const existingScript = document.querySelector(`script[src*="${adKey}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `//www.highperformanceformat.com/${adKey}/invoke.js`;
      script.dataset.cfasync = 'false';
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
  }, [adKey]);

  // Social Bar renders itself, no container needed
  return null;
}
