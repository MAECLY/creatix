#!/usr/bin/env python3
"""
Script para parsear el archivo HTML de YouTube y generar reportes analíticos.
Fecha de referencia: 1 de diciembre de 2025
"""

import re
import json
from datetime import datetime, timedelta
from collections import defaultdict
from pathlib import Path

# Fecha de referencia (el primer video dice "hace 1 día" respecto a esta fecha)
REFERENCE_DATE = datetime(2025, 12, 1)

def parse_views(views_str):
    """Convierte string de vistas a número."""
    views_str = views_str.strip().lower()
    views_str = views_str.replace('\xa0', ' ').replace('&nbsp;', ' ')
    views_str = views_str.replace('visualizaciones', '').replace('visualización', '').strip()

    # Patrones: "12 K", "1,2 M", "123", etc.
    multiplier = 1
    if 'k' in views_str.lower():
        multiplier = 1000
        views_str = views_str.lower().replace('k', '').strip()
    elif 'm' in views_str.lower():
        multiplier = 1000000
        views_str = views_str.lower().replace('m', '').strip()
    elif 'mil' in views_str.lower():
        multiplier = 1000
        views_str = views_str.lower().replace('mil', '').strip()

    # Limpiar y convertir
    views_str = views_str.replace(',', '.').replace(' ', '').strip()
    try:
        return int(float(views_str) * multiplier)
    except:
        return 0

def parse_relative_date(date_str, reference_date):
    """Convierte fecha relativa a fecha absoluta."""
    date_str = date_str.strip().lower()

    # Patrones comunes
    patterns = [
        (r'hace (\d+) segundo', 'seconds'),
        (r'hace (\d+) minuto', 'minutes'),
        (r'hace (\d+) hora', 'hours'),
        (r'hace (\d+) día', 'days'),
        (r'hace (\d+) semana', 'weeks'),
        (r'hace (\d+) mes', 'months'),
        (r'hace (\d+) año', 'years'),
        (r'(\d+) second', 'seconds'),
        (r'(\d+) minute', 'minutes'),
        (r'(\d+) hour', 'hours'),
        (r'(\d+) day', 'days'),
        (r'(\d+) week', 'weeks'),
        (r'(\d+) month', 'months'),
        (r'(\d+) year', 'years'),
    ]

    for pattern, unit in patterns:
        match = re.search(pattern, date_str)
        if match:
            value = int(match.group(1))
            if unit == 'seconds':
                return reference_date - timedelta(seconds=value)
            elif unit == 'minutes':
                return reference_date - timedelta(minutes=value)
            elif unit == 'hours':
                return reference_date - timedelta(hours=value)
            elif unit == 'days':
                return reference_date - timedelta(days=value)
            elif unit == 'weeks':
                return reference_date - timedelta(weeks=value)
            elif unit == 'months':
                return reference_date - timedelta(days=value*30)
            elif unit == 'years':
                return reference_date - timedelta(days=value*365)

    return None

def parse_duration(duration_str):
    """Convierte duración string a segundos."""
    duration_str = duration_str.strip()
    parts = duration_str.split(':')

    try:
        if len(parts) == 3:  # H:MM:SS
            return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
        elif len(parts) == 2:  # MM:SS
            return int(parts[0]) * 60 + int(parts[1])
        elif len(parts) == 1:  # SS
            return int(parts[0])
    except:
        pass
    return 0

def format_duration(seconds):
    """Formatea segundos a string legible."""
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60

    if hours > 0:
        return f"{hours}h {minutes}m {secs}s"
    elif minutes > 0:
        return f"{minutes}m {secs}s"
    else:
        return f"{secs}s"

def parse_html_file(filepath):
    """Parsea el archivo HTML y extrae datos de videos."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    videos = []

    # Normalizar espacios en blanco para facilitar el parseo
    # Reemplazar múltiples espacios/saltos de línea con un solo espacio
    content_normalized = re.sub(r'\s+', ' ', content)

    # Buscar títulos de videos
    title_pattern = r'id="video-title"[^>]*>([^<]+)</yt-formatted-string>'
    titles = re.findall(title_pattern, content_normalized)

    # Buscar metadatos (vistas y fechas) - ahora con contenido normalizado
    # Patrón para vistas (puede contener &nbsp;)
    views_pattern = r'<span class="inline-metadata-item[^"]*">([^<]*(?:visualizaci|views)[^<]*)</span>'
    views_matches = re.findall(views_pattern, content_normalized, re.IGNORECASE)

    # Patrón para fechas - buscar "hace X tiempo" en el span
    date_pattern = r'<span class="inline-metadata-item[^"]*">\s*(hace[^<]+)</span>'
    date_matches = re.findall(date_pattern, content_normalized, re.IGNORECASE)

    # Patrón para duración - primera ocurrencia de cada video
    duration_pattern = r'<div class="yt-badge-shape__text">(\d+:\d+(?::\d+)?)</div>'
    duration_matches = re.findall(duration_pattern, content_normalized)

    # Eliminar duplicados de duración (el HTML tiene duplicados)
    # Cada video tiene la duración repetida 2 veces
    duration_unique = duration_matches[::2] if len(duration_matches) > len(titles) else duration_matches

    print(f"Encontrados: {len(titles)} títulos, {len(views_matches)} vistas, {len(date_matches)} fechas, {len(duration_unique)} duraciones")

    # Crear lista de videos
    min_len = min(len(titles), len(views_matches), len(date_matches), len(duration_unique))

    for i in range(min_len):
        title = titles[i].strip()
        views = parse_views(views_matches[i])
        date = parse_relative_date(date_matches[i], REFERENCE_DATE)
        duration = parse_duration(duration_unique[i])

        if date:
            videos.append({
                'title': title,
                'views': views,
                'date': date,
                'duration_seconds': duration,
                'duration_str': duration_unique[i]
            })

    return videos

def generate_analytics(videos):
    """Genera estadísticas analíticas de los videos."""
    if not videos:
        return {}

    # Ordenar por fecha
    videos_sorted = sorted(videos, key=lambda x: x['date'])

    # Agrupar por mes
    monthly = defaultdict(list)
    for v in videos:
        month_key = v['date'].strftime('%Y-%m')
        monthly[month_key].append(v)

    # Agrupar por año
    yearly = defaultdict(list)
    for v in videos:
        year_key = v['date'].strftime('%Y')
        yearly[year_key].append(v)

    # Estadísticas generales
    total_views = sum(v['views'] for v in videos)
    total_duration = sum(v['duration_seconds'] for v in videos)
    avg_views = total_views / len(videos) if videos else 0
    avg_duration = total_duration / len(videos) if videos else 0

    # Estadísticas mensuales
    monthly_stats = {}
    for month, vids in sorted(monthly.items()):
        month_views = sum(v['views'] for v in vids)
        month_duration = sum(v['duration_seconds'] for v in vids)
        monthly_stats[month] = {
            'count': len(vids),
            'total_views': month_views,
            'avg_views': month_views / len(vids) if vids else 0,
            'total_duration': month_duration,
            'avg_duration': month_duration / len(vids) if vids else 0,
            'videos': vids
        }

    # Estadísticas anuales
    yearly_stats = {}
    for year, vids in sorted(yearly.items()):
        year_views = sum(v['views'] for v in vids)
        year_duration = sum(v['duration_seconds'] for v in vids)
        yearly_stats[year] = {
            'count': len(vids),
            'total_views': year_views,
            'avg_views': year_views / len(vids) if vids else 0,
            'total_duration': year_duration,
            'avg_duration': year_duration / len(vids) if vids else 0
        }

    # Top videos por vistas
    top_by_views = sorted(videos, key=lambda x: x['views'], reverse=True)[:20]

    # Videos más largos
    top_by_duration = sorted(videos, key=lambda x: x['duration_seconds'], reverse=True)[:20]

    # Días de la semana
    weekday_stats = defaultdict(list)
    for v in videos:
        weekday = v['date'].strftime('%A')
        weekday_stats[weekday].append(v)

    return {
        'total_videos': len(videos),
        'total_views': total_views,
        'total_duration_seconds': total_duration,
        'avg_views': avg_views,
        'avg_duration': avg_duration,
        'monthly_stats': monthly_stats,
        'yearly_stats': yearly_stats,
        'top_by_views': top_by_views,
        'top_by_duration': top_by_duration,
        'weekday_stats': dict(weekday_stats),
        'first_video_date': videos_sorted[0]['date'] if videos_sorted else None,
        'last_video_date': videos_sorted[-1]['date'] if videos_sorted else None,
        'all_videos': videos_sorted
    }

def format_number(num):
    """Formatea números grandes."""
    if num >= 1000000:
        return f"{num/1000000:.2f}M"
    elif num >= 1000:
        return f"{num/1000:.1f}K"
    else:
        return str(int(num))

def generate_html_report(analytics, output_dir):
    """Genera reportes HTML completos."""
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    # CSS común
    css = """
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            min-height: 100vh;
            padding: 20px;
        }
        .container { max-width: 1400px; margin: 0 auto; }
        h1, h2, h3 { margin-bottom: 20px; }
        h1 {
            font-size: 2.5em;
            text-align: center;
            background: linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 30px;
        }
        h2 {
            color: #48dbfb;
            border-bottom: 2px solid #48dbfb;
            padding-bottom: 10px;
            margin-top: 40px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        .stat-card {
            background: rgba(255,255,255,0.05);
            border-radius: 15px;
            padding: 25px;
            text-align: center;
            border: 1px solid rgba(255,255,255,0.1);
            transition: transform 0.3s, box-shadow 0.3s;
        }
        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        .stat-value {
            font-size: 2.5em;
            font-weight: bold;
            background: linear-gradient(90deg, #ff6b6b, #feca57);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .stat-label { color: #aaa; margin-top: 10px; font-size: 0.9em; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: rgba(255,255,255,0.03);
            border-radius: 10px;
            overflow: hidden;
        }
        th, td {
            padding: 15px;
            text-align: left;
            border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        th {
            background: rgba(72, 219, 251, 0.2);
            color: #48dbfb;
            font-weight: 600;
        }
        tr:hover { background: rgba(255,255,255,0.05); }
        .chart-container {
            background: rgba(255,255,255,0.03);
            border-radius: 15px;
            padding: 20px;
            margin: 20px 0;
        }
        .bar-chart { display: flex; flex-direction: column; gap: 10px; }
        .bar-row { display: flex; align-items: center; gap: 15px; }
        .bar-label { width: 100px; text-align: right; font-size: 0.9em; color: #aaa; }
        .bar-container { flex: 1; background: rgba(255,255,255,0.1); border-radius: 5px; height: 30px; }
        .bar {
            height: 100%;
            border-radius: 5px;
            background: linear-gradient(90deg, #ff6b6b, #feca57);
            display: flex;
            align-items: center;
            padding-left: 10px;
            font-size: 0.85em;
            font-weight: bold;
            min-width: fit-content;
        }
        .bar-value { width: 80px; text-align: right; color: #48dbfb; }
        nav {
            display: flex;
            gap: 15px;
            justify-content: center;
            flex-wrap: wrap;
            margin-bottom: 30px;
        }
        nav a {
            color: #48dbfb;
            text-decoration: none;
            padding: 10px 20px;
            border: 1px solid #48dbfb;
            border-radius: 25px;
            transition: all 0.3s;
        }
        nav a:hover, nav a.active {
            background: #48dbfb;
            color: #1a1a2e;
        }
        .video-card {
            background: rgba(255,255,255,0.05);
            border-radius: 10px;
            padding: 15px;
            margin: 10px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .video-title { flex: 1; }
        .video-meta { display: flex; gap: 20px; color: #aaa; font-size: 0.9em; }
        .trend-up { color: #2ecc71; }
        .trend-down { color: #e74c3c; }
        footer {
            text-align: center;
            margin-top: 50px;
            padding: 20px;
            color: #666;
            border-top: 1px solid rgba(255,255,255,0.1);
        }
    </style>
    """

    nav_html = """
    <nav>
        <a href="index.html">Resumen</a>
        <a href="monthly.html">Mensual</a>
        <a href="yearly.html">Anual</a>
        <a href="top_videos.html">Top Videos</a>
        <a href="all_videos.html">Todos los Videos</a>
    </nav>
    """

    # 1. Página principal (index.html)
    first_date = analytics['first_video_date'].strftime('%d/%m/%Y') if analytics['first_video_date'] else 'N/A'
    last_date = analytics['last_video_date'].strftime('%d/%m/%Y') if analytics['last_video_date'] else 'N/A'

    # Calcular promedios mensuales
    monthly_data = analytics['monthly_stats']
    if monthly_data:
        avg_videos_per_month = analytics['total_videos'] / len(monthly_data)
        avg_views_per_month = analytics['total_views'] / len(monthly_data)
    else:
        avg_videos_per_month = 0
        avg_views_per_month = 0

    index_html = f"""
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Análisis YouTube - Faello1</title>
        {css}
    </head>
    <body>
        <div class="container">
            <h1>Análisis del Canal YouTube</h1>
            {nav_html}

            <h2>Estadísticas Generales</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">{analytics['total_videos']}</div>
                    <div class="stat-label">Total de Videos</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{format_number(analytics['total_views'])}</div>
                    <div class="stat-label">Visualizaciones Totales</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{format_number(analytics['avg_views'])}</div>
                    <div class="stat-label">Promedio de Vistas por Video</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{format_duration(int(analytics['avg_duration']))}</div>
                    <div class="stat-label">Duración Promedio</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{format_duration(analytics['total_duration_seconds'])}</div>
                    <div class="stat-label">Tiempo Total de Contenido</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{len(monthly_data)}</div>
                    <div class="stat-label">Meses Activos</div>
                </div>
            </div>

            <h2>Promedios</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">{avg_videos_per_month:.1f}</div>
                    <div class="stat-label">Videos por Mes (promedio)</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{format_number(avg_views_per_month)}</div>
                    <div class="stat-label">Vistas por Mes (promedio)</div>
                </div>
            </div>

            <h2>Período de Actividad</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">{first_date}</div>
                    <div class="stat-label">Primer Video</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{last_date}</div>
                    <div class="stat-label">Último Video</div>
                </div>
            </div>

            <h2>Videos por Año</h2>
            <div class="chart-container">
                <div class="bar-chart">
    """

    max_yearly = max(s['count'] for s in analytics['yearly_stats'].values()) if analytics['yearly_stats'] else 1
    for year, stats in sorted(analytics['yearly_stats'].items()):
        pct = (stats['count'] / max_yearly) * 100
        index_html += f"""
                    <div class="bar-row">
                        <div class="bar-label">{year}</div>
                        <div class="bar-container">
                            <div class="bar" style="width: {pct}%">{stats['count']} videos</div>
                        </div>
                        <div class="bar-value">{format_number(stats['total_views'])} vistas</div>
                    </div>
        """

    index_html += """
                </div>
            </div>

            <footer>
                <p>Reporte generado el 1 de diciembre de 2025</p>
                <p>Datos extraídos del canal de YouTube</p>
            </footer>
        </div>
    </body>
    </html>
    """

    with open(output_path / 'index.html', 'w', encoding='utf-8') as f:
        f.write(index_html)

    # 2. Página mensual (monthly.html)
    monthly_html = f"""
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Análisis Mensual - YouTube</title>
        {css}
    </head>
    <body>
        <div class="container">
            <h1>Análisis Mensual</h1>
            {nav_html}

            <h2>Estadísticas por Mes</h2>
            <table>
                <thead>
                    <tr>
                        <th>Mes</th>
                        <th>Videos</th>
                        <th>Vistas Totales</th>
                        <th>Promedio Vistas</th>
                        <th>Duración Total</th>
                        <th>Duración Promedio</th>
                    </tr>
                </thead>
                <tbody>
    """

    for month, stats in sorted(analytics['monthly_stats'].items(), reverse=True):
        month_name = datetime.strptime(month, '%Y-%m').strftime('%B %Y')
        monthly_html += f"""
                    <tr>
                        <td>{month_name}</td>
                        <td>{stats['count']}</td>
                        <td>{format_number(stats['total_views'])}</td>
                        <td>{format_number(stats['avg_views'])}</td>
                        <td>{format_duration(stats['total_duration'])}</td>
                        <td>{format_duration(int(stats['avg_duration']))}</td>
                    </tr>
        """

    monthly_html += """
                </tbody>
            </table>

            <h2>Gráfico de Videos por Mes</h2>
            <div class="chart-container">
                <div class="bar-chart">
    """

    max_monthly = max(s['count'] for s in analytics['monthly_stats'].values()) if analytics['monthly_stats'] else 1
    for month, stats in sorted(analytics['monthly_stats'].items(), reverse=True)[:24]:  # Últimos 24 meses
        pct = (stats['count'] / max_monthly) * 100
        month_short = datetime.strptime(month, '%Y-%m').strftime('%b %Y')
        monthly_html += f"""
                    <div class="bar-row">
                        <div class="bar-label">{month_short}</div>
                        <div class="bar-container">
                            <div class="bar" style="width: {pct}%">{stats['count']}</div>
                        </div>
                        <div class="bar-value">{format_number(stats['total_views'])}</div>
                    </div>
        """

    monthly_html += """
                </div>
            </div>

            <h2>Gráfico de Vistas por Mes</h2>
            <div class="chart-container">
                <div class="bar-chart">
    """

    max_views_monthly = max(s['total_views'] for s in analytics['monthly_stats'].values()) if analytics['monthly_stats'] else 1
    for month, stats in sorted(analytics['monthly_stats'].items(), reverse=True)[:24]:
        pct = (stats['total_views'] / max_views_monthly) * 100 if max_views_monthly > 0 else 0
        month_short = datetime.strptime(month, '%Y-%m').strftime('%b %Y')
        monthly_html += f"""
                    <div class="bar-row">
                        <div class="bar-label">{month_short}</div>
                        <div class="bar-container">
                            <div class="bar" style="width: {pct}%; background: linear-gradient(90deg, #48dbfb, #0abde3);">{format_number(stats['total_views'])}</div>
                        </div>
                    </div>
        """

    monthly_html += """
                </div>
            </div>

            <footer>
                <p>Reporte generado el 1 de diciembre de 2025</p>
            </footer>
        </div>
    </body>
    </html>
    """

    with open(output_path / 'monthly.html', 'w', encoding='utf-8') as f:
        f.write(monthly_html)

    # 3. Página anual (yearly.html)
    yearly_html = f"""
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Análisis Anual - YouTube</title>
        {css}
    </head>
    <body>
        <div class="container">
            <h1>Análisis Anual</h1>
            {nav_html}

            <h2>Estadísticas por Año</h2>
            <div class="stats-grid">
    """

    for year, stats in sorted(analytics['yearly_stats'].items(), reverse=True):
        yearly_html += f"""
                <div class="stat-card">
                    <div class="stat-value">{year}</div>
                    <div class="stat-label">{stats['count']} videos</div>
                    <div style="margin-top: 15px; color: #48dbfb;">{format_number(stats['total_views'])} vistas</div>
                    <div style="color: #aaa; font-size: 0.85em;">Promedio: {format_number(stats['avg_views'])} vistas/video</div>
                    <div style="color: #feca57; margin-top: 10px;">{format_duration(stats['total_duration'])} total</div>
                </div>
        """

    yearly_html += """
            </div>

            <h2>Comparativa Anual</h2>
            <table>
                <thead>
                    <tr>
                        <th>Año</th>
                        <th>Videos</th>
                        <th>Vistas Totales</th>
                        <th>Promedio Vistas</th>
                        <th>Contenido Total</th>
                        <th>Videos/Mes</th>
                    </tr>
                </thead>
                <tbody>
    """

    for year, stats in sorted(analytics['yearly_stats'].items(), reverse=True):
        videos_per_month = stats['count'] / 12
        yearly_html += f"""
                    <tr>
                        <td><strong>{year}</strong></td>
                        <td>{stats['count']}</td>
                        <td>{format_number(stats['total_views'])}</td>
                        <td>{format_number(stats['avg_views'])}</td>
                        <td>{format_duration(stats['total_duration'])}</td>
                        <td>{videos_per_month:.1f}</td>
                    </tr>
        """

    yearly_html += """
                </tbody>
            </table>

            <footer>
                <p>Reporte generado el 1 de diciembre de 2025</p>
            </footer>
        </div>
    </body>
    </html>
    """

    with open(output_path / 'yearly.html', 'w', encoding='utf-8') as f:
        f.write(yearly_html)

    # 4. Top Videos (top_videos.html)
    top_html = f"""
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Top Videos - YouTube</title>
        {css}
    </head>
    <body>
        <div class="container">
            <h1>Top Videos</h1>
            {nav_html}

            <h2>Top 20 Videos por Vistas</h2>
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Título</th>
                        <th>Vistas</th>
                        <th>Duración</th>
                        <th>Fecha</th>
                    </tr>
                </thead>
                <tbody>
    """

    for i, video in enumerate(analytics['top_by_views'], 1):
        date_str = video['date'].strftime('%d/%m/%Y')
        top_html += f"""
                    <tr>
                        <td>{i}</td>
                        <td>{video['title'][:60]}{'...' if len(video['title']) > 60 else ''}</td>
                        <td><strong>{format_number(video['views'])}</strong></td>
                        <td>{video['duration_str']}</td>
                        <td>{date_str}</td>
                    </tr>
        """

    top_html += """
                </tbody>
            </table>

            <h2>Top 20 Videos por Duración</h2>
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Título</th>
                        <th>Duración</th>
                        <th>Vistas</th>
                        <th>Fecha</th>
                    </tr>
                </thead>
                <tbody>
    """

    for i, video in enumerate(analytics['top_by_duration'], 1):
        date_str = video['date'].strftime('%d/%m/%Y')
        top_html += f"""
                    <tr>
                        <td>{i}</td>
                        <td>{video['title'][:60]}{'...' if len(video['title']) > 60 else ''}</td>
                        <td><strong>{format_duration(video['duration_seconds'])}</strong></td>
                        <td>{format_number(video['views'])}</td>
                        <td>{date_str}</td>
                    </tr>
        """

    top_html += """
                </tbody>
            </table>

            <footer>
                <p>Reporte generado el 1 de diciembre de 2025</p>
            </footer>
        </div>
    </body>
    </html>
    """

    with open(output_path / 'top_videos.html', 'w', encoding='utf-8') as f:
        f.write(top_html)

    # 5. Todos los videos (all_videos.html)
    all_html = f"""
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Todos los Videos - YouTube</title>
        {css}
        <style>
            .filter-container {{
                background: rgba(255,255,255,0.05);
                padding: 20px;
                border-radius: 10px;
                margin-bottom: 20px;
            }}
            .filter-container input {{
                padding: 10px 15px;
                border: 1px solid rgba(255,255,255,0.2);
                background: rgba(255,255,255,0.1);
                color: #fff;
                border-radius: 5px;
                width: 300px;
                font-size: 1em;
            }}
            .filter-container input::placeholder {{ color: #888; }}
        </style>
        <script>
            function filterTable() {{
                const input = document.getElementById('searchInput');
                const filter = input.value.toLowerCase();
                const table = document.getElementById('videosTable');
                const rows = table.getElementsByTagName('tr');

                for (let i = 1; i < rows.length; i++) {{
                    const title = rows[i].cells[1].textContent.toLowerCase();
                    rows[i].style.display = title.includes(filter) ? '' : 'none';
                }}
            }}
        </script>
    </head>
    <body>
        <div class="container">
            <h1>Todos los Videos ({analytics['total_videos']})</h1>
            {nav_html}

            <div class="filter-container">
                <input type="text" id="searchInput" onkeyup="filterTable()" placeholder="Buscar por título...">
            </div>

            <table id="videosTable">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Título</th>
                        <th>Vistas</th>
                        <th>Duración</th>
                        <th>Fecha</th>
                    </tr>
                </thead>
                <tbody>
    """

    for i, video in enumerate(sorted(analytics['all_videos'], key=lambda x: x['date'], reverse=True), 1):
        date_str = video['date'].strftime('%d/%m/%Y')
        all_html += f"""
                    <tr>
                        <td>{i}</td>
                        <td>{video['title']}</td>
                        <td>{format_number(video['views'])}</td>
                        <td>{video['duration_str']}</td>
                        <td>{date_str}</td>
                    </tr>
        """

    all_html += """
                </tbody>
            </table>

            <footer>
                <p>Reporte generado el 1 de diciembre de 2025</p>
            </footer>
        </div>
    </body>
    </html>
    """

    with open(output_path / 'all_videos.html', 'w', encoding='utf-8') as f:
        f.write(all_html)

    print(f"\nReportes generados en: {output_path}")
    print("- index.html (Resumen general)")
    print("- monthly.html (Análisis mensual)")
    print("- yearly.html (Análisis anual)")
    print("- top_videos.html (Top videos)")
    print("- all_videos.html (Lista completa)")

if __name__ == '__main__':
    # Rutas
    html_file = '/Users/miguel50flowers/Documents/Tests/VideosTime/youtube_videos_faello1.html'
    output_dir = '/Users/miguel50flowers/Documents/Tests/VideosTime/reports'

    print("Parseando archivo HTML...")
    videos = parse_html_file(html_file)
    print(f"Total videos extraídos: {len(videos)}")

    if videos:
        print("\nGenerando estadísticas...")
        analytics = generate_analytics(videos)

        print("\nGenerando reportes HTML...")
        generate_html_report(analytics, output_dir)

        # Mostrar resumen
        print(f"\n{'='*50}")
        print("RESUMEN")
        print(f"{'='*50}")
        print(f"Total videos: {analytics['total_videos']}")
        print(f"Total vistas: {format_number(analytics['total_views'])}")
        print(f"Promedio vistas: {format_number(analytics['avg_views'])}")
        print(f"Duración promedio: {format_duration(int(analytics['avg_duration']))}")
        if analytics['first_video_date']:
            print(f"Primer video: {analytics['first_video_date'].strftime('%d/%m/%Y')}")
        if analytics['last_video_date']:
            print(f"Último video: {analytics['last_video_date'].strftime('%d/%m/%Y')}")
    else:
        print("No se pudieron extraer videos del archivo.")
