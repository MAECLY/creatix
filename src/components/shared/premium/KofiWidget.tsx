'use client';

import Script from 'next/script';

export default function KofiWidget() {
  return (
    <Script
      src="https://storage.ko-fi.com/cdn/scripts/overlay-widget.js"
      strategy="lazyOnload"
      onLoad={() => {
        // @ts-ignore
        if (window.kofiWidgetOverlay) {
          // @ts-ignore
          window.kofiWidgetOverlay.draw('migelangelec', {
            type: 'floating-chat',
            'floating-chat.donateButton.text': 'Support Us',
            'floating-chat.donateButton.background-color': '#00b9fe',
            'floating-chat.donateButton.text-color': '#fff',
          });
        }
      }}
    />
  );
}
