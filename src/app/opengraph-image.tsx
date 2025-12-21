import { ImageResponse } from 'next/og';

export const alt = 'Creatix YT - Smart Creator Tools';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#18181b',
          backgroundImage: 'linear-gradient(135deg, #18181b 0%, #27272a 50%, #18181b 100%)',
        }}
      >
        {/* Logo/Icon */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 120,
            height: 120,
            borderRadius: 24,
            background: 'linear-gradient(135deg, #00E5FF 0%, #06b6d4 25%, #3b82f6 50%, #7C3AED 75%, #a855f7 100%)',
            marginBottom: 40,
          }}
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="white"
          >
            <path d="M3 3v18h18V3H3zm16 16H5V5h14v14zM7 7h4v4H7V7zm6 0h4v2h-4V7zm0 4h4v2h-4v-2zm-6 4h10v2H7v-2z" />
          </svg>
        </div>

        {/* Title */}
        <div
          style={{
            display: 'flex',
            fontSize: 64,
            fontWeight: 'bold',
            background: 'linear-gradient(90deg, #00E5FF, #06b6d4, #3b82f6, #7C3AED)',
            backgroundClip: 'text',
            color: 'transparent',
            marginBottom: 20,
          }}
        >
          Creatix YT
        </div>

        {/* Subtitle */}
        <div
          style={{
            display: 'flex',
            fontSize: 32,
            color: '#a1a1aa',
          }}
        >
          Smart Creator Tools for YouTube
        </div>

        {/* Stats preview */}
        <div
          style={{
            display: 'flex',
            gap: 40,
            marginTop: 50,
          }}
        >
          {['Videos', 'Views', 'Duration', 'Trends'].map((stat) => (
            <div
              key={stat}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '20px 30px',
                borderRadius: 16,
                backgroundColor: 'rgba(39, 39, 42, 0.8)',
                border: '1px solid rgba(63, 63, 70, 0.5)',
              }}
            >
              <div style={{ fontSize: 24, color: '#06b6d4', fontWeight: 'bold' }}>
                {stat}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
