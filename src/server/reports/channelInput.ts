import { extractChannelId } from '@/lib/youtube';
import { normalizeHandle } from '@/server/data';
import { fetchChannels, fetchYouTube } from '@/server/youtube/client';
import { resolveChannelIdByHandle } from '@/server/youtube/resolveHandle';

/**
 * What a user can type to subscribe to a report: a channel URL
 * (`/channel/UC…`, `/@handle`, `/user/name`, `/c/name`), an `@handle`, a bare
 * handle or a `UC…` channel id.
 */
export type ChannelInput = { type: 'id' | 'handle' | 'username'; value: string };

const CHANNEL_ID = /^UC[A-Za-z0-9_-]{22}$/;
const HANDLE = /^@?[A-Za-z0-9._-]{3,100}$/;

export function parseChannelInput(raw: unknown): ChannelInput | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value || value.length > 300) return null;
  if (CHANNEL_ID.test(value)) return { type: 'id', value };
  if (/youtube\.com\//i.test(value)) {
    const extracted = extractChannelId(value);
    if (!extracted) return null;
    let decoded = extracted.value;
    try {
      decoded = decodeURIComponent(extracted.value);
    } catch {
      // keep the raw value
    }
    return { ...extracted, value: decoded };
  }
  if (HANDLE.test(value)) return { type: 'handle', value: normalizeHandle(value) };
  return null;
}

export class ChannelNotFoundError extends Error {
  constructor() {
    super('channel_not_found');
    this.name = 'ChannelNotFoundError';
  }
}

/**
 * Resolves the input to `{ channelId, title }`: handles go through the
 * existing resolver (handle cache, then `search.list`), legacy usernames
 * through `channels.list?forUsername`, then one `channels.list` confirms the
 * channel exists and gives its title.
 */
export async function resolveReportChannel(input: ChannelInput): Promise<{ channelId: string; title: string }> {
  let channelId: string;
  if (input.type === 'id') {
    channelId = input.value;
  } else if (input.type === 'username') {
    const data = await fetchYouTube<{ items?: Array<{ id: string }> }>('channels', {
      part: 'id',
      forUsername: input.value,
    });
    const id = data.items?.[0]?.id;
    if (!id) throw new ChannelNotFoundError();
    channelId = id;
  } else {
    try {
      channelId = await resolveChannelIdByHandle(input.value, (endpoint, params) => fetchYouTube(endpoint, params));
    } catch (error) {
      if (error instanceof Error && error.message === 'Channel not found') throw new ChannelNotFoundError();
      throw error;
    }
  }

  const channel = (await fetchChannels([channelId])).get(channelId);
  if (!channel) throw new ChannelNotFoundError();
  return { channelId: channel.id, title: channel.title.slice(0, 200) };
}
