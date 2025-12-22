import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

const validSizes = [192, 512] as const;
type ValidSize = (typeof validSizes)[number];

function isValidSize(size: number): size is ValidSize {
  return validSizes.includes(size as ValidSize);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size: sizeParam } = await params;
  const size = parseInt(sizeParam, 10);

  if (!isValidSize(size)) {
    return new Response('Invalid size. Use 192 or 512.', { status: 400 });
  }

  const borderRadius = Math.round(size * 0.2);
  const fontSize = Math.round(size * 0.625);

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
          borderRadius,
        }}
      >
        <div
          style={{
            fontSize,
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
      width: size,
      height: size,
    }
  );
}
