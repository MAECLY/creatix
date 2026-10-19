// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { CreatixPDF } from '@/lib/export-pdf/core/pdf-document';

// 1x1 transparent PNG, standing in for a captured chart.
const PNG_1X1 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

/**
 * Smoke test of the branded PDF builder on the jspdf / jspdf-autotable
 * versions in package.json (jspdf 4.x since P7: the 3.x line had critical
 * advisories). Covers the calls the exports make: text, autoTable, addImage
 * and binary output.
 */
describe('CreatixPDF (jspdf 4 + jspdf-autotable)', () => {
  it('builds a multi-section PDF with a table and a chart image', async () => {
    const pdf = new CreatixPDF({ title: 'Channel report', subtitle: 'QA', locale: 'en', channelName: 'Chan' });
    pdf.addSection('Overview');
    pdf.addParagraph('A paragraph of text.');
    pdf.addBulletList(['one', 'two']);
    pdf.addTable(
      [
        { header: 'Title', dataKey: 'title' },
        { header: 'Views', dataKey: 'views', format: 'number', align: 'right' },
      ],
      Array.from({ length: 60 }, (_, i) => ({ title: `Video ${i}`, views: i * 1000 })),
      { title: 'Videos' },
    );
    pdf.addChart(PNG_1X1, { caption: 'Monthly views' });

    const doc = pdf.getDoc();
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
    const bytes = new Uint8Array(doc.output('arraybuffer'));
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
    expect(pdf.getBlob().size).toBeGreaterThan(1000);
  });
});
