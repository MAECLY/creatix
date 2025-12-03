import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AnalyticsData } from './youtube';
import { formatDuration } from './youtube';

// Extend jsPDF type to include lastAutoTable
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
  }
}

/**
 * Format large numbers for display
 */
function formatNumberForExport(num: number): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2) + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(2) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

/**
 * Trigger file download in browser
 */
function downloadFile(content: string | Blob, filename: string, type?: string): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Sanitize filename for safe download
 */
function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
}

/**
 * Export analytics data to CSV
 */
export function exportToCSV(
  data: AnalyticsData,
  type: 'videos' | 'monthly' | 'yearly'
): void {
  let csvData: Record<string, string | number>[];
  let filename: string;
  const channelName = sanitizeFilename(data.channel.title);

  switch (type) {
    case 'videos':
      csvData = data.videos.map((v) => ({
        ID: v.id,
        Title: v.title,
        Published: new Date(v.publishedAt).toISOString().split('T')[0],
        Views: v.viewCount,
        Likes: v.likeCount,
        Comments: v.commentCount,
        Duration: v.duration,
        'Duration (seconds)': v.durationSeconds,
        URL: `https://youtube.com/watch?v=${v.id}`,
      }));
      filename = `${channelName}_videos_${new Date().toISOString().split('T')[0]}.csv`;
      break;

    case 'monthly':
      csvData = Object.entries(data.monthlyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, stats]) => ({
          Month: month,
          Videos: stats.count,
          'Total Views': stats.totalViews,
          'Avg Views': Math.round(stats.avgViews),
          'Total Duration (s)': stats.totalDuration,
          'Avg Duration (s)': Math.round(stats.avgDuration),
        }));
      filename = `${channelName}_monthly_${new Date().toISOString().split('T')[0]}.csv`;
      break;

    case 'yearly':
      csvData = Object.entries(data.yearlyStats)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([year, stats]) => ({
          Year: year,
          Videos: stats.count,
          'Total Views': stats.totalViews,
          'Avg Views': Math.round(stats.avgViews),
          'Total Duration (s)': stats.totalDuration,
          'Avg Duration (s)': Math.round(stats.avgDuration),
        }));
      filename = `${channelName}_yearly_${new Date().toISOString().split('T')[0]}.csv`;
      break;
  }

  const csv = Papa.unparse(csvData);
  // Add BOM for Excel UTF-8 compatibility
  const csvWithBom = '\ufeff' + csv;
  downloadFile(csvWithBom, filename, 'text/csv;charset=utf-8');
}

/**
 * Export analytics data to PDF
 */
export async function exportToPDF(data: AnalyticsData): Promise<void> {
  const doc = new jsPDF();
  const channel = data.channel;
  const channelName = sanitizeFilename(channel.title);

  // Colors
  const primaryColor: [number, number, number] = [0, 185, 254]; // Cyan
  const textColor: [number, number, number] = [50, 50, 50];

  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 220, 35, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(channel.title.substring(0, 40), 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`YouTube Analytics Report`, 14, 26);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 32);

  // Reset text color
  doc.setTextColor(...textColor);

  // Channel Statistics Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Channel Overview', 14, 48);

  autoTable(doc, {
    startY: 53,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    head: [['Metric', 'Value']],
    body: [
      ['Subscribers', formatNumberForExport(channel.subscriberCount)],
      ['Total Videos', formatNumberForExport(data.totalVideos)],
      ['Total Views', formatNumberForExport(data.totalViews)],
      ['Avg Views per Video', formatNumberForExport(Math.round(data.avgViews))],
      ['Total Content Duration', formatDuration(data.totalDuration)],
      ['Avg Video Duration', formatDuration(Math.round(data.avgDuration))],
    ],
    columnStyles: {
      0: { cellWidth: 60 },
      1: { cellWidth: 60, halign: 'right' },
    },
  });

  // Top 10 Videos Section
  const topVideos = [...data.videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);

  const tableEndY = doc.lastAutoTable.finalY;

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Top 10 Videos by Views', 14, tableEndY + 15);

  autoTable(doc, {
    startY: tableEndY + 20,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    head: [['#', 'Title', 'Views', 'Likes', 'Published']],
    body: topVideos.map((v, i) => [
      (i + 1).toString(),
      v.title.length > 35 ? v.title.substring(0, 35) + '...' : v.title,
      formatNumberForExport(v.viewCount),
      formatNumberForExport(v.likeCount),
      new Date(v.publishedAt).toLocaleDateString(),
    ]),
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 80 },
      2: { cellWidth: 25, halign: 'right' },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 30, halign: 'center' },
    },
  });

  // Monthly Stats (Last 12 months)
  const monthlyEntries = Object.entries(data.monthlyStats)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 12)
    .reverse();

  if (monthlyEntries.length > 0) {
    // Check if we need a new page
    const currentY = doc.lastAutoTable.finalY;
    if (currentY > 200) {
      doc.addPage();
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Monthly Statistics (Last 12 months)', 14, 20);

      autoTable(doc, {
        startY: 25,
        theme: 'grid',
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        head: [['Month', 'Videos', 'Total Views', 'Avg Views']],
        body: monthlyEntries.map(([month, stats]) => [
          month,
          stats.count.toString(),
          formatNumberForExport(stats.totalViews),
          formatNumberForExport(Math.round(stats.avgViews)),
        ]),
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 25, halign: 'center' },
          2: { cellWidth: 40, halign: 'right' },
          3: { cellWidth: 40, halign: 'right' },
        },
      });
    } else {
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Monthly Statistics (Last 12 months)', 14, currentY + 15);

      autoTable(doc, {
        startY: currentY + 20,
        theme: 'grid',
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        head: [['Month', 'Videos', 'Total Views', 'Avg Views']],
        body: monthlyEntries.map(([month, stats]) => [
          month,
          stats.count.toString(),
          formatNumberForExport(stats.totalViews),
          formatNumberForExport(Math.round(stats.avgViews)),
        ]),
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 25, halign: 'center' },
          2: { cellWidth: 40, halign: 'right' },
          3: { cellWidth: 40, halign: 'right' },
        },
      });
    }
  }

  // Footer on all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      'Generated by YouTube Analytics - https://youtube-analytics.com',
      14,
      doc.internal.pageSize.height - 10
    );
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width - 30,
      doc.internal.pageSize.height - 10
    );
  }

  // Save the PDF
  const filename = `${channelName}_report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
