// @vitest-environment jsdom
import Papa from 'papaparse';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  exportChannelMonthlyCSV,
  exportChannelVideosCSV,
  exportChannelYearlyCSV,
} from '@/lib/export-csv';
import { generateAnalytics } from '@/lib/youtube';
import { makeChannel, makeVideo } from '../fixtures';

interface Download {
  filename: string;
  blob: Blob;
}

let downloads: Download[];

function readBytes(blob: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

/** Decoded CSV text (TextDecoder strips the BOM, which is asserted separately). */
async function readBlob(blob: Blob): Promise<string> {
  return new TextDecoder('utf-8').decode(await readBytes(blob));
}

beforeEach(() => {
  downloads = [];
  const blobs = new Map<string, Blob>();
  let n = 0;
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn((blob: Blob) => {
      const url = `blob:test/${++n}`;
      blobs.set(url, blob);
      return url;
    }),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push({ filename: this.download, blob: blobs.get(this.href)! });
  });
});

const data = generateAnalytics(makeChannel({ title: 'My Channel / ES' }), [
  makeVideo({
    id: 'abc12345678',
    title: 'Hello, "world"',
    publishedAt: '2024-01-15T10:00:00Z',
    viewCount: 1000,
    likeCount: 90,
    commentCount: 10,
    durationSeconds: 45,
  }),
  makeVideo({
    id: 'def12345678',
    title: 'Second',
    publishedAt: '2024-02-01T10:00:00Z',
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    durationSeconds: 3725,
  }),
]);

describe('CSV exports', () => {
  it('exports one row per video with a UTF-8 BOM and a safe filename', async () => {
    exportChannelVideosCSV(data, 'en');

    expect(downloads).toHaveLength(1);
    const { filename, blob } = downloads[0];
    expect(filename).toMatch(/^My_Channel___ES_videos_\d{4}-\d{2}-\d{2}\.csv$/);
    expect(blob.type).toBe('text/csv;charset=utf-8');

    const text = await readBlob(blob);
    expect(Array.from((await readBytes(blob)).slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);

    const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    expect(parsed.data).toHaveLength(2);
    const [first, second] = parsed.data;
    // Commas and quotes are escaped so the title survives a round trip.
    expect(first.Title).toBe('Hello, "world"');
    expect(Object.values(first)).toEqual(
      expect.arrayContaining(['abc12345678', '2024-01-15', '1000', '00:00:45', '10.00', 'https://youtube.com/watch?v=abc12345678']),
    );
    expect(Object.values(second)).toEqual(expect.arrayContaining(['01:02:05', '0.00']));
  });

  it('localizes headers to Spanish by default', async () => {
    exportChannelVideosCSV(data);
    const text = await readBlob(downloads[0].blob);
    const header = text.split(/\r?\n/)[0];
    expect(header).toContain('Título');
    expect(header).toContain('Vistas');
    expect(text).toContain('Sí');
  });

  it('exports monthly and yearly aggregates in chronological order', async () => {
    exportChannelMonthlyCSV(data, 'en');
    exportChannelYearlyCSV(data, 'en');
    expect(downloads.map((d) => d.filename)).toEqual([
      expect.stringContaining('_monthly_'),
      expect.stringContaining('_yearly_'),
    ]);

    const monthly = Papa.parse<string[]>(await readBlob(downloads[0].blob), { skipEmptyLines: true }).data;
    expect(monthly.slice(1).map((row) => row[0])).toEqual(['2024-01', '2024-02']);
    expect(monthly[1]).toEqual(expect.arrayContaining(['1', '1000', '90', '10', '10.00']));

    const yearly = await readBlob(downloads[1].blob);
    expect(yearly).toContain('2024');
  });

  it('neutralizes formula injection in third-party video titles', async () => {
    const titles = ['=HYPERLINK("http://evil","x")', '+cmd|calc', '-1+1', '@SUM(A1)'];
    const malicious = generateAnalytics(
      makeChannel(),
      titles.map((title, i) => makeVideo({ id: `vid${i}`.padEnd(11, '0'), title })),
    );
    exportChannelVideosCSV(malicious, 'en');

    const parsed = Papa.parse<Record<string, string>>(await readBlob(downloads[0].blob), {
      header: true,
      skipEmptyLines: true,
    });
    expect(parsed.data.map((row) => row.Title).sort()).toEqual(titles.map((title) => `'${title}`).sort());
  });
});
