import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #00E5FF 0%, #06b6d4 25%, #3b82f6 50%, #7C3AED 75%, #a855f7 100%)',
          borderRadius: 36,
        }}
      >
        <div
          style={{
            fontSize: 110,
            fontWeight: 'bold',
            color: 'white',
            letterSpacing: -4,
          }}
        >
          C
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
