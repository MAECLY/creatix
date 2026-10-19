import type { ChannelInfo, YouTubeVideo } from '@/lib/youtube';

let seq = 0;

/** Build a YouTubeVideo with sane defaults; override only what a test cares about. */
export function makeVideo(overrides: Partial<YouTubeVideo> = {}): YouTubeVideo {
  seq += 1;
  return {
    id: `vid${String(seq).padStart(8, '0')}`,
    title: `Video ${seq}`,
    description: '',
    publishedAt: '2024-03-10T12:00:00Z',
    thumbnailUrl: `https://img.youtube.com/vi/vid${seq}/hqdefault.jpg`,
    duration: 'PT5M',
    durationSeconds: 300,
    viewCount: 1000,
    likeCount: 40,
    commentCount: 5,
    ...overrides,
  };
}

export function makeChannel(overrides: Partial<ChannelInfo> = {}): ChannelInfo {
  return {
    id: 'UC_test_channel',
    title: 'Test Channel',
    description: 'A channel used in tests',
    subscriberCount: 5000,
    videoCount: 10,
    viewCount: 100000,
    thumbnailUrl: 'https://yt3.ggpht.com/test.jpg',
    customUrl: '@testchannel',
    ...overrides,
  };
}

/** ISO timestamp `days` before now (used by "last 30 days" heuristics). */
export function daysAgo(days: number, from: Date = new Date()): string {
  return new Date(from.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}
