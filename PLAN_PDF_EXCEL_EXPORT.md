# Plan de Implementación: Exportación PDF y Excel (Pro/VIP)

## 📦 Dependencias Necesarias

```bash
npm install exceljs html2canvas
npm install -D @types/html2canvas
```

### Librerías a usar:
- **jspdf** (ya instalado) - Generación de PDF
- **jspdf-autotable** (ya instalado) - Tablas en PDF
- **html2canvas** (nueva) - Capturar charts/elementos DOM como imagen
- **exceljs** (nueva) - Generación de Excel con estilos y charts
- **recharts** (ya instalado) - Reutilizar charts existentes

---

## 🎯 Distribución por Tier

| Formato | Pro ($10+) | VIP ($25+) |
|---------|------------|------------|
| Excel básico | ✅ | ✅ |
| Excel con charts embebidos | ✅ | ✅ |
| PDF básico (tablas) | ✅ | ✅ |
| PDF con charts | ❌ | ✅ |
| PDF con thumbnails embebidos | ❌ | ✅ |
| PDF diseño premium | ❌ | ✅ |

---

## 🏗️ Arquitectura de Archivos

```
src/lib/
├── export-pdf.ts              # Exportación PDF para todas las herramientas
├── export-xlsx.ts             # Exportación Excel para todas las herramientas
├── export-utils.ts            # Utilidades compartidas
│   ├── fetchImageAsBase64()   # Convertir URL de imagen a base64
│   ├── formatters             # Formateo de números, fechas, etc.
│   └── colors/styles          # Paleta de colores Creatix
└── charts/
    └── export-charts.tsx      # Componentes de charts para exportación
        ├── ExportBarChart
        ├── ExportLineChart
        ├── ExportPieChart
        └── ExportRadarChart

src/components/shared/
├── ExportMenu.tsx             # (ya existe) - Agregar opciones PDF/XLSX
└── ExportChartRenderer.tsx    # Componente oculto para renderizar charts
```

---

## 🎨 Diseño de PDF

### Estilo Branding Creatix (VIP)
- **Header**: Logo Creatix, título del reporte, fecha
- **Colores**: Gradiente cyan-blue (#06b6d4 → #3b82f6)
- **Footer**: "Generado con Creatix YT - creatixyt.com"
- **Fuentes**: Helvetica Bold para títulos, normal para contenido

### Estilo Corporativo (Pro)
- **Header**: Título simple, fecha
- **Colores**: Escala de grises con acentos azules
- **Sin logo ni branding**
- **Tablas limpias con bordes sutiles**

---

## 📊 Especificación por Herramienta

### 1. Channel Analyzer

**PDF:**
```
┌─────────────────────────────────────────────────────┐
│  [Logo] CHANNEL ANALYZER REPORT          [Fecha]   │
├─────────────────────────────────────────────────────┤
│  [Thumbnail Canal]                                  │
│  Nombre del Canal                                   │
│  Subs: X | Videos: Y | Views: Z                    │
├─────────────────────────────────────────────────────┤
│  📈 RENDIMIENTO MENSUAL (últimos 12 meses)         │
│  [LineChart: Views por mes]                        │
├─────────────────────────────────────────────────────┤
│  📊 ESTADÍSTICAS                                   │
│  ┌────────┬────────┬────────┬────────┐            │
│  │ Mes    │ Videos │ Views  │ Avg    │            │
│  ├────────┼────────┼────────┼────────┤            │
│  │ ...    │ ...    │ ...    │ ...    │            │
│  └────────┴────────┴────────┴────────┘            │
├─────────────────────────────────────────────────────┤
│  🏆 TOP 10 VIDEOS                                  │
│  ┌──────┬─────────────────────┬────────┐          │
│  │[Img] │ Título              │ Views  │          │
│  └──────┴─────────────────────┴────────┘          │
└─────────────────────────────────────────────────────┘
```

**Excel (5 hojas):**
1. **Resumen** - Info del canal, métricas clave
2. **Videos** - Todos los videos con todas las columnas
3. **Mensual** - Stats por mes + chart de líneas embebido
4. **Anual** - Stats por año + chart de barras embebido
5. **Top Videos** - Top 10 con métricas detalladas

---

### 2. Title Generator

**PDF:**
- Header con info del canal
- Chart: Distribución de longitud de títulos (BarChart horizontal)
- Chart: Rendimiento por patrón (BarChart comparativo)
- Tabla: Power words con multiplicador de rendimiento
- Tabla: Top 5 títulos con thumbnail miniatura
- Tabla: Templates generados

**Excel (5 hojas):**
1. **Resumen** - Métricas generales
2. **Patrones** - % uso y rendimiento por patrón
3. **Power Words** - Todas las palabras con stats
4. **Top Títulos** - Con thumbnail URL
5. **Templates** - Con ejemplos

---

### 3. Description Analyzer

**PDF (Single Video):**
- Info del video + thumbnail
- SEO Score grande (gauge visual o número destacado)
- Chart: Breakdown de puntuación SEO (BarChart horizontal)
- Tabla: Keywords con relevancia
- Métricas de legibilidad

**PDF (Channel):**
- Info del canal
- Chart: Distribución de scores SEO
- Top/Worst descripciones con thumbnails

**Excel:**
1. **Resumen SEO**
2. **Desglose de Score**
3. **Keywords**
4. **CTAs detectados**
5. **Patrones de links**

---

### 4. Channel Compare

**PDF:**
- Thumbnails de todos los canales en fila
- Tabla comparativa con ganadores resaltados (color)
- Chart: Radar comparativo (si hay 2-3 canales)
- Chart: Barras agrupadas para métricas clave
- Resumen: "Ganador general: [Canal]"

**Excel:**
1. **Comparación General** - Lado a lado
2. **Métricas Detalladas** - Una columna por canal
3. **Top Videos** - De cada canal
4. **Shorts Analysis** - Comparativa de shorts
5. **Proyecciones** - Datos VIP

---

### 5. Tags Extractor

**PDF:**
- Info del video/canal + thumbnail
- Chart: Top 20 tags por frecuencia (BarChart horizontal)
- Chart: Efectividad de tags (scatter o bar)
- Tabla: Todos los tags

**Excel:**
1. **Resumen**
2. **Tags con Frecuencia**
3. **Efectividad**
4. **Recomendaciones**

---

### 6. Comments Analyzer

**PDF:**
- Resumen con gauge de sentimiento
- Chart: Pie/Donut de distribución de sentimiento
- Chart: Línea de sentimiento en el tiempo
- Tabla: Top 5 comentarios positivos/negativos
- Chart: Barras de emojis más usados
- Tabla: Top fans con avatar embebido

**Excel:**
1. **Resumen**
2. **Todos los Comentarios** - Con score
3. **Sentimiento por Fecha**
4. **Keywords/Topics**
5. **Top Fans**
6. **Emojis**

---

### 7. Ads Analyzer (4 sub-herramientas)

**PDF ROI Estimator:**
- Input resumido en tabla
- Chart: Rangos estimados (min/mid/max) - BarChart con error bars
- Recomendaciones como bullets

**PDF Video Selector:**
- Canal + thumbnail
- Tabla: Top 10 videos con score visual (barra de progreso)
- Breakdown de scores

**PDF Ads Detector:**
- Tabla: Videos flagged con probabilidad
- Indicadores visuales (🔴🟡🟢)
- Chart: Distribución de probabilidades

**PDF Budget Planner:**
- Input/Output en tabla
- Timeline visual
- Recomendaciones

**Excel:** Una hoja por cada sub-herramienta

---

### 8. Revenue Calculator

**PDF:**
- Canal + thumbnail
- Chart: Proyecciones de ingresos (3, 6, 12 meses) - BarChart agrupado
- Tabla: Breakdown de multiplicadores
- Tabla: Sponsorship rates
- Insights con iconos

**Excel:**
1. **Resumen**
2. **Cálculo Detallado**
3. **Proyecciones**
4. **Sponsorship**

---

### 9. Trending Thumbnails

**PDF:**
- Grid de thumbnails (4x5) con título abajo
- Tabla: Lista de videos con stats
- Chart: Distribución por categoría

**Excel:**
1. **Videos Trending** - Con URL de thumbnail
2. **Por Categoría**
3. **Stats**

---

### 10. Thumbnail Previewer

**PDF:**
- Thumbnail en alta resolución (centrada)
- Info del video
- Análisis de colores (si hay)

**Excel:**
1. **Info del Video**
2. **URLs de Resoluciones**

---

## 🔧 Implementación Técnica

### Captura de Charts (html2canvas)

```typescript
// ExportChartRenderer.tsx
export async function captureChartAsBase64(
  ChartComponent: React.ComponentType<any>,
  data: any,
  width: number,
  height: number
): Promise<string> {
  // 1. Crear container oculto
  const container = document.createElement('div');
  container.style.cssText = `
    position: absolute;
    left: -9999px;
    width: ${width}px;
    height: ${height}px;
    background: white;
  `;
  document.body.appendChild(container);

  // 2. Renderizar chart con createRoot
  const root = createRoot(container);
  root.render(<ChartComponent data={data} width={width} height={height} />);

  // 3. Esperar render
  await new Promise(resolve => setTimeout(resolve, 100));

  // 4. Capturar con html2canvas
  const canvas = await html2canvas(container, {
    scale: 2, // Alta resolución
    backgroundColor: '#ffffff',
  });

  // 5. Limpiar
  root.unmount();
  document.body.removeChild(container);

  // 6. Retornar base64
  return canvas.toDataURL('image/png');
}
```

### Charts para Exportación

```typescript
// export-charts.tsx
// Charts especiales con labels visibles (sin interactividad)

export function ExportLineChart({ data, width, height }: ExportChartProps) {
  return (
    <LineChart width={width} height={height} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
      <YAxis tick={{ fontSize: 10 }} />
      <Line
        type="monotone"
        dataKey="views"
        stroke="#06b6d4"
        isAnimationActive={false}
        label={{ position: 'top', fontSize: 9 }}
      />
    </LineChart>
  );
}
```

### Embeber Imagen en PDF

```typescript
// export-pdf.ts
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export async function createChannelAnalyzerPDF(
  data: AnalyticsData,
  tier: 'pro' | 'vip'
): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');

  // Header
  if (tier === 'vip') {
    // Logo Creatix
    pdf.addImage(CREATIX_LOGO_BASE64, 'PNG', 10, 10, 30, 10);
  }
  pdf.setFontSize(20);
  pdf.text('Channel Analyzer Report', 105, 20, { align: 'center' });

  // Thumbnail del canal (VIP)
  if (tier === 'vip' && data.channel.thumbnailUrl) {
    const thumbBase64 = await fetchImageAsBase64(data.channel.thumbnailUrl);
    pdf.addImage(thumbBase64, 'JPEG', 10, 30, 25, 25);
  }

  // Chart de vistas mensuales (VIP)
  if (tier === 'vip') {
    const chartBase64 = await captureChartAsBase64(
      ExportLineChart,
      Object.entries(data.monthlyStats).map(([month, stats]) => ({
        month,
        views: stats.totalViews
      })),
      500,
      250
    );
    pdf.addImage(chartBase64, 'PNG', 10, 60, 190, 95);
  }

  // Tabla de videos
  pdf.autoTable({
    startY: tier === 'vip' ? 160 : 40,
    head: [['Título', 'Vistas', 'Likes', 'Fecha']],
    body: data.videos.slice(0, 20).map(v => [
      v.title.slice(0, 50),
      v.viewCount.toLocaleString(),
      v.likeCount.toLocaleString(),
      new Date(v.publishedAt).toLocaleDateString()
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [6, 182, 212] }, // cyan-500
  });

  // Footer
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(128);
    pdf.text(
      tier === 'vip' ? 'Generado con Creatix YT - creatixyt.com' : `Página ${i} de ${pageCount}`,
      105,
      287,
      { align: 'center' }
    );
  }

  pdf.save(`channel-analyzer-${data.channel.title}.pdf`);
}
```

### Excel con ExcelJS

```typescript
// export-xlsx.ts
import ExcelJS from 'exceljs';

export async function createChannelAnalyzerXLSX(
  data: AnalyticsData
): Promise<void> {
  const workbook = new ExcelJS.Workbook();

  // Metadatos
  workbook.creator = 'Creatix YT';
  workbook.created = new Date();

  // ===== HOJA 1: RESUMEN =====
  const summarySheet = workbook.addWorksheet('Resumen', {
    properties: { tabColor: { argb: '06B6D4' } }
  });

  // Header con estilo
  summarySheet.mergeCells('A1:D1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = data.channel.title;
  titleCell.font = { size: 18, bold: true, color: { argb: 'FFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '06B6D4' }
  };
  titleCell.alignment = { horizontal: 'center' };

  // Métricas
  summarySheet.getCell('A3').value = 'Total Videos:';
  summarySheet.getCell('B3').value = data.totalVideos;
  summarySheet.getCell('A4').value = 'Total Views:';
  summarySheet.getCell('B4').value = data.totalViews;
  summarySheet.getCell('B4').numFmt = '#,##0';

  // ===== HOJA 2: VIDEOS =====
  const videosSheet = workbook.addWorksheet('Videos');

  // Headers
  videosSheet.columns = [
    { header: 'ID', key: 'id', width: 15 },
    { header: 'Título', key: 'title', width: 50 },
    { header: 'Vistas', key: 'views', width: 12 },
    { header: 'Likes', key: 'likes', width: 10 },
    { header: 'Comentarios', key: 'comments', width: 12 },
    { header: 'Fecha', key: 'date', width: 12 },
    { header: 'Duración', key: 'duration', width: 10 },
    { header: 'Thumbnail', key: 'thumbnail', width: 60 },
  ];

  // Estilo de headers
  videosSheet.getRow(1).font = { bold: true };
  videosSheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'E0F2FE' }
  };

  // Datos
  data.videos.forEach(video => {
    videosSheet.addRow({
      id: video.id,
      title: video.title,
      views: video.viewCount,
      likes: video.likeCount,
      comments: video.commentCount,
      date: new Date(video.publishedAt),
      duration: formatDuration(video.duration),
      thumbnail: video.thumbnailUrl,
    });
  });

  // Formato de números
  videosSheet.getColumn('views').numFmt = '#,##0';
  videosSheet.getColumn('likes').numFmt = '#,##0';
  videosSheet.getColumn('date').numFmt = 'yyyy-mm-dd';

  // ===== HOJA 3: MENSUAL CON CHART =====
  const monthlySheet = workbook.addWorksheet('Mensual');

  // Datos
  const monthlyData = Object.entries(data.monthlyStats).map(([month, stats]) => ({
    month,
    videos: stats.count,
    views: stats.totalViews,
    avgViews: stats.avgViews,
  }));

  monthlySheet.columns = [
    { header: 'Mes', key: 'month', width: 12 },
    { header: 'Videos', key: 'videos', width: 10 },
    { header: 'Vistas', key: 'views', width: 15 },
    { header: 'Promedio', key: 'avgViews', width: 15 },
  ];

  monthlyData.forEach(row => monthlySheet.addRow(row));

  // Agregar chart como imagen
  const chartImage = await captureChartAsBase64(
    ExportLineChart,
    monthlyData.map(d => ({ month: d.month, views: d.views })),
    600,
    300
  );

  const imageId = workbook.addImage({
    base64: chartImage.split(',')[1],
    extension: 'png',
  });

  monthlySheet.addImage(imageId, {
    tl: { col: 5, row: 1 },
    ext: { width: 500, height: 250 }
  });

  // Guardar
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.channel.title}-analysis.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
```

---

## 📁 Estructura de Componentes de Charts para Export

```typescript
// src/lib/charts/export-charts.tsx

interface ExportChartProps {
  data: any[];
  width: number;
  height: number;
  colors?: string[];
}

// Con labels visibles, sin animación, fondo blanco
export const ExportBarChart: React.FC<ExportChartProps> = ({ data, width, height }) => (
  <BarChart width={width} height={height} data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
    <YAxis tick={{ fontSize: 10 }} />
    <Bar
      dataKey="value"
      fill="#06b6d4"
      isAnimationActive={false}
      label={{ position: 'top', fontSize: 9, fill: '#374151' }}
    />
  </BarChart>
);

export const ExportPieChart: React.FC<ExportChartProps> = ({ data, width, height }) => (
  <PieChart width={width} height={height}>
    <Pie
      data={data}
      cx="50%"
      cy="50%"
      outerRadius={Math.min(width, height) / 3}
      dataKey="value"
      isAnimationActive={false}
      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
    >
      {data.map((_, index) => (
        <Cell key={index} fill={COLORS[index % COLORS.length]} />
      ))}
    </Pie>
    <Legend />
  </PieChart>
);
```

---

## 🔄 Flujo de Trabajo

### 1. Usuario hace clic en "Exportar PDF" o "Exportar Excel"

### 2. ExportMenu verifica tier:
```typescript
const canExportPdf = tier === 'vip';
const canExportXlsx = tier === 'pro' || tier === 'vip';
const canExportPdfWithCharts = tier === 'vip';
```

### 3. Se muestra loading en el botón

### 4. Para PDF con charts:
- Se renderizan los charts en un div oculto
- Se capturan con html2canvas
- Se agregan al PDF con jsPDF
- Se agregan thumbnails (fetch → base64)
- Se genera el archivo

### 5. Para Excel:
- Se crea el workbook con exceljs
- Se agregan hojas con datos y estilos
- Se capturan charts como imágenes
- Se embeben con addImage
- Se descarga

---

## 📋 Orden de Implementación

### Fase 1: Infraestructura
1. Instalar dependencias
2. Crear `export-utils.ts` con helpers
3. Crear `export-charts.tsx` con componentes de chart

### Fase 2: PDF
4. Crear `export-pdf.ts` con estructura base
5. Implementar PDF para Channel Analyzer (más completo)
6. Probar y ajustar

### Fase 3: Excel
7. Crear `export-xlsx.ts` con estructura base
8. Implementar Excel para Channel Analyzer
9. Probar y ajustar

### Fase 4: Resto de herramientas
10. Implementar PDF/Excel para Title Generator
11. Implementar PDF/Excel para Description Analyzer
12. Implementar PDF/Excel para Channel Compare
13. Implementar PDF/Excel para Tags Extractor
14. Implementar PDF/Excel para Comments Analyzer
15. Implementar PDF/Excel para Ads Analyzer
16. Implementar PDF/Excel para Revenue Calculator
17. Implementar PDF/Excel para Trending Thumbnails
18. Implementar PDF/Excel para Thumbnail Previewer

### Fase 5: Integración
19. Actualizar ExportMenu con opciones PDF/XLSX
20. Actualizar kofi.ts con nuevos feature flags
21. Agregar traducciones
22. Testing final

---

## ⚠️ Consideraciones

1. **Tamaño de PDF**: Con muchas imágenes puede ser grande. Considerar compresión.

2. **CORS de thumbnails**: YouTube permite CORS, pero verificar. Si no, usar proxy.

3. **Rendimiento**: Capturar charts es lento. Mostrar loading apropiado.

4. **Memoria**: Limpiar referencias a imágenes después de generar.

5. **Mobile**: html2canvas puede ser lento en móvil. Considerar deshabilitar charts en móvil.

---

## 🎨 Paleta de Colores Creatix

```typescript
const CREATIX_COLORS = {
  primary: '#06b6d4',      // cyan-500
  secondary: '#3b82f6',    // blue-500
  accent: '#8b5cf6',       // violet-500
  success: '#10b981',      // emerald-500
  warning: '#f59e0b',      // amber-500
  error: '#ef4444',        // red-500
  background: '#18181b',   // zinc-900
  surface: '#27272a',      // zinc-800
  text: '#fafafa',         // zinc-50
  textMuted: '#a1a1aa',    // zinc-400
};

const CHART_COLORS = [
  '#06b6d4', // cyan
  '#8b5cf6', // violet
  '#f97316', // orange
  '#10b981', // emerald
  '#ec4899', // pink
  '#eab308', // yellow
];
```
