#!/usr/bin/env python3
"""
Generador de iconos Ko-fi v4 - Programático con Pillow
Estilo consistente con el branding de Creatix
"""

from PIL import Image, ImageDraw, ImageFont
import os
import math

# Configuración
SIZE = 512
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(SCRIPT_DIR, "..", "assets", "kofi-products")
VERSION = "v4"

# Colores Creatix
COLORS = {
    "bg": "#18181b",          # zinc-900
    "cyan": "#06b6d4",        # cyan-500
    "blue": "#3b82f6",        # blue-500
    "purple": "#a855f7",      # purple-500
    "white": "#ffffff",
    "gold": "#fbbf24",        # amber-400
    "gray": "#71717a",        # zinc-500
}

def hex_to_rgb(hex_color):
    """Convierte hex a RGB"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def create_gradient_image(size, color1, color2, direction="diagonal"):
    """Crea una imagen con gradiente"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    r1, g1, b1 = hex_to_rgb(color1)
    r2, g2, b2 = hex_to_rgb(color2)

    for i in range(size):
        if direction == "diagonal":
            ratio = i / size
        elif direction == "horizontal":
            ratio = i / size
        else:  # vertical
            ratio = i / size

        r = int(r1 + (r2 - r1) * ratio)
        g = int(g1 + (g2 - g1) * ratio)
        b = int(b1 + (b2 - b1) * ratio)

        if direction == "horizontal":
            draw.line([(i, 0), (i, size)], fill=(r, g, b, 255))
        elif direction == "vertical":
            draw.line([(0, i), (size, i)], fill=(r, g, b, 255))
        else:  # diagonal
            draw.line([(i, 0), (0, i)], fill=(r, g, b, 255))
            draw.line([(size, i), (i, size)], fill=(r, g, b, 255))

    return img

def draw_rounded_rect(draw, xy, radius, fill):
    """Dibuja un rectángulo con esquinas redondeadas"""
    x1, y1, x2, y2 = xy
    draw.rectangle([x1 + radius, y1, x2 - radius, y2], fill=fill)
    draw.rectangle([x1, y1 + radius, x2, y2 - radius], fill=fill)
    draw.ellipse([x1, y1, x1 + 2*radius, y1 + 2*radius], fill=fill)
    draw.ellipse([x2 - 2*radius, y1, x2, y1 + 2*radius], fill=fill)
    draw.ellipse([x1, y2 - 2*radius, x1 + 2*radius, y2], fill=fill)
    draw.ellipse([x2 - 2*radius, y2 - 2*radius, x2, y2], fill=fill)

def create_base_icon(accent_color1=None, accent_color2=None):
    """Crea la base del icono con fondo oscuro y gradiente opcional"""
    img = Image.new('RGBA', (SIZE, SIZE), hex_to_rgb(COLORS["bg"]) + (255,))

    if accent_color1 and accent_color2:
        # Agregar un sutil glow en el centro
        gradient = create_gradient_image(SIZE, accent_color1, accent_color2, "diagonal")
        # Hacer el gradiente más transparente para efecto glow
        gradient.putalpha(30)
        img = Image.alpha_composite(img, gradient)

    return img

def draw_play_icon(draw, center, size, color):
    """Dibuja un icono de play (triángulo)"""
    cx, cy = center
    half = size // 2
    points = [
        (cx - half//2, cy - half),
        (cx - half//2, cy + half),
        (cx + half, cy)
    ]
    draw.polygon(points, fill=color)

def draw_frame_icon(draw, center, size, color, line_width=4):
    """Dibuja un marco de imagen"""
    cx, cy = center
    half = size // 2
    # Marco exterior
    draw.rectangle([cx - half, cy - half, cx + half, cy + half], outline=color, width=line_width)
    # Montañas simplificadas dentro
    points = [
        (cx - half + 20, cy + half - 20),
        (cx - 20, cy),
        (cx + 20, cy + 20),
        (cx + half - 20, cy + half - 20)
    ]
    draw.polygon(points, fill=color)
    # Sol
    draw.ellipse([cx + half - 60, cy - half + 20, cx + half - 30, cy - half + 50], fill=color)

def draw_phone_icon(draw, center, size, color, line_width=4):
    """Dibuja un icono de smartphone (shorts)"""
    cx, cy = center
    w, h = size // 3, size // 2
    # Cuerpo del teléfono
    draw_rounded_rect(draw, [cx - w, cy - h, cx + w, cy + h], 15, color)
    # Pantalla interior (oscura)
    inner_color = hex_to_rgb(COLORS["bg"])
    draw.rectangle([cx - w + 10, cy - h + 30, cx + w - 10, cy + h - 30], fill=inner_color)
    # Play button en pantalla
    play_color = color
    draw_play_icon(draw, (cx, cy), 40, play_color)

def draw_clock_icon(draw, center, size, color, line_width=4):
    """Dibuja un icono de reloj"""
    cx, cy = center
    r = size // 2
    # Círculo exterior
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, width=line_width)
    # Manecillas
    draw.line([(cx, cy), (cx, cy - r + 30)], fill=color, width=line_width)  # hora
    draw.line([(cx, cy), (cx + r - 40, cy)], fill=color, width=line_width)  # minuto
    # Centro
    draw.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=color)

def draw_vs_icon(draw, center, size, color):
    """Dibuja dos círculos con VS"""
    cx, cy = center
    r = size // 4
    gap = size // 3
    # Círculo izquierdo
    draw.ellipse([cx - gap - r, cy - r, cx - gap + r, cy + r], outline=color, width=4)
    # Círculo derecho
    draw.ellipse([cx + gap - r, cy - r, cx + gap + r, cy + r], outline=color, width=4)
    # VS text (simplificado como líneas)
    draw.line([(cx - 15, cy - 20), (cx, cy + 20)], fill=color, width=4)
    draw.line([(cx, cy + 20), (cx + 15, cy - 20)], fill=color, width=4)

def draw_bar_chart(draw, center, size, color):
    """Dibuja un gráfico de barras"""
    cx, cy = center
    bar_width = size // 6
    heights = [0.4, 0.7, 1.0]  # Alturas relativas

    for i, h in enumerate(heights):
        x = cx - size//3 + i * (bar_width + 20)
        bar_height = int(size * 0.6 * h)
        y_top = cy + size//4 - bar_height
        y_bottom = cy + size//4
        draw_rounded_rect(draw, [x, y_top, x + bar_width, y_bottom], 8, color)

def draw_hashtag(draw, center, size, color, line_width=6):
    """Dibuja un hashtag #"""
    cx, cy = center
    s = size // 3
    # Líneas verticales
    draw.line([(cx - s//2, cy - s), (cx - s//2, cy + s)], fill=color, width=line_width)
    draw.line([(cx + s//2, cy - s), (cx + s//2, cy + s)], fill=color, width=line_width)
    # Líneas horizontales
    draw.line([(cx - s, cy - s//2), (cx + s, cy - s//2)], fill=color, width=line_width)
    draw.line([(cx - s, cy + s//2), (cx + s, cy + s//2)], fill=color, width=line_width)

def draw_speech_bubbles(draw, center, size, color):
    """Dibuja 3 burbujas de chat"""
    cx, cy = center
    bubble_size = size // 4
    positions = [(cx - size//3, cy), (cx, cy - 30), (cx + size//3, cy)]

    for i, (bx, by) in enumerate(positions):
        # Burbuja
        draw_rounded_rect(draw, [bx - bubble_size, by - bubble_size//2,
                                  bx + bubble_size, by + bubble_size//2], 15, color)
        # Pico de la burbuja
        if i == 1:  # Burbuja central
            points = [(bx - 10, by + bubble_size//2), (bx + 10, by + bubble_size//2),
                     (bx, by + bubble_size//2 + 15)]
        else:
            points = [(bx - 10, by + bubble_size//2), (bx + 10, by + bubble_size//2),
                     (bx, by + bubble_size//2 + 15)]
        draw.polygon(points, fill=color)

def draw_infinity(draw, center, size, color, line_width=8):
    """Dibuja símbolo de infinito"""
    cx, cy = center
    r = size // 4
    # Dos círculos que se cruzan
    draw.arc([cx - r*2, cy - r, cx, cy + r], 45, 315, fill=color, width=line_width)
    draw.arc([cx, cy - r, cx + r*2, cy + r], 225, 135, fill=color, width=line_width)

def draw_crown(draw, center, size, color, accent=None):
    """Dibuja una corona"""
    cx, cy = center
    w, h = size // 2, size // 3
    # Base de la corona
    points = [
        (cx - w, cy + h//2),
        (cx - w, cy - h//4),
        (cx - w//2, cy + h//4),
        (cx, cy - h),
        (cx + w//2, cy + h//4),
        (cx + w, cy - h//4),
        (cx + w, cy + h//2),
    ]
    draw.polygon(points, fill=color)
    # Joyas
    gem_color = accent if accent else color
    draw.ellipse([cx - 10, cy - h + 10, cx + 10, cy - h + 30], fill=gem_color)

def draw_dollar_arrow(draw, center, size, color, accent=None):
    """Dibuja $ con flecha hacia arriba"""
    cx, cy = center
    # Símbolo de dólar simplificado
    r = size // 4
    draw.arc([cx - r, cy - r, cx + r, cy + r], 180, 0, fill=color, width=6)
    draw.arc([cx - r, cy - r//2, cx + r, cy + r + r//2], 0, 180, fill=color, width=6)
    draw.line([(cx, cy - r - 20), (cx, cy + r + 20)], fill=color, width=6)
    # Flecha hacia arriba
    arrow_x = cx + size//3
    draw.line([(arrow_x, cy + r), (arrow_x, cy - r - 20)], fill=accent or color, width=6)
    draw.polygon([(arrow_x - 15, cy - r), (arrow_x + 15, cy - r), (arrow_x, cy - r - 30)],
                 fill=accent or color)

def draw_line_chart(draw, center, size, color):
    """Dibuja gráfico de línea ascendente"""
    cx, cy = center
    points = [
        (cx - size//2 + 20, cy + size//4),
        (cx - size//4, cy),
        (cx, cy + size//8),
        (cx + size//4, cy - size//4),
        (cx + size//2 - 20, cy - size//3),
    ]
    # Línea del gráfico
    draw.line(points, fill=color, width=6)
    # Flecha al final
    last_x, last_y = points[-1]
    draw.polygon([(last_x, last_y - 15), (last_x, last_y + 15), (last_x + 25, last_y)], fill=color)
    # Puntos en cada vértice
    for px, py in points:
        draw.ellipse([px - 6, py - 6, px + 6, py + 6], fill=color)

def draw_document(draw, center, size, color):
    """Dibuja un documento con flecha de descarga"""
    cx, cy = center
    w, h = size // 3, size // 2
    # Documento
    fold = 30
    points = [
        (cx - w, cy - h),
        (cx + w - fold, cy - h),
        (cx + w, cy - h + fold),
        (cx + w, cy + h),
        (cx - w, cy + h),
    ]
    draw.polygon(points, fill=color)
    # Pliegue
    draw.polygon([
        (cx + w - fold, cy - h),
        (cx + w - fold, cy - h + fold),
        (cx + w, cy - h + fold)
    ], fill=hex_to_rgb(COLORS["bg"]))
    # Flecha de descarga
    arrow_y = cy + 20
    bg_color = hex_to_rgb(COLORS["bg"])
    draw.line([(cx, cy - 30), (cx, arrow_y + 20)], fill=bg_color, width=6)
    draw.polygon([(cx - 20, arrow_y), (cx + 20, arrow_y), (cx, arrow_y + 30)], fill=bg_color)

# ============================================================
# ICONOS POR PLAN
# ============================================================

def create_supporter_main():
    """Thumbnail Previewer - Frame con play"""
    img = create_base_icon(COLORS["cyan"], COLORS["purple"])
    draw = ImageDraw.Draw(img)
    draw_frame_icon(draw, (SIZE//2, SIZE//2), 200, hex_to_rgb(COLORS["white"]))
    return img

def create_supporter_shorts():
    """Shorts Breakdown - Teléfono vertical"""
    img = create_base_icon(COLORS["purple"], COLORS["cyan"])
    draw = ImageDraw.Draw(img)
    draw_phone_icon(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

def create_supporter_schedule():
    """Upload Schedule - Reloj"""
    img = create_base_icon(COLORS["cyan"], COLORS["blue"])
    draw = ImageDraw.Draw(img)
    draw_clock_icon(draw, (SIZE//2, SIZE//2), 200, hex_to_rgb(COLORS["white"]))
    return img

def create_supporter_compare():
    """Compare Channels - VS"""
    img = create_base_icon(COLORS["cyan"], COLORS["purple"])
    draw = ImageDraw.Draw(img)
    draw_vs_icon(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

def create_pro_main():
    """Analytics Dashboard - Bar chart"""
    img = create_base_icon(COLORS["cyan"], COLORS["purple"])
    draw = ImageDraw.Draw(img)
    draw_bar_chart(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

def create_pro_tags():
    """Tags Extractor - Hashtag"""
    img = create_base_icon(COLORS["cyan"], COLORS["blue"])
    draw = ImageDraw.Draw(img)
    draw_hashtag(draw, (SIZE//2, SIZE//2), 200, hex_to_rgb(COLORS["white"]))
    return img

def create_pro_comments():
    """Comments Analyzer - Speech bubbles"""
    img = create_base_icon(COLORS["purple"], COLORS["cyan"])
    draw = ImageDraw.Draw(img)
    draw_speech_bubbles(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

def create_pro_unlimited():
    """Unlimited - Infinity"""
    img = create_base_icon(COLORS["cyan"], COLORS["purple"])
    draw = ImageDraw.Draw(img)
    draw_infinity(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

def create_vip_main():
    """VIP - Crown"""
    img = create_base_icon(COLORS["purple"], COLORS["cyan"])
    draw = ImageDraw.Draw(img)
    draw_crown(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]), hex_to_rgb(COLORS["gold"]))
    return img

def create_vip_revenue():
    """Revenue Calculator - Dollar with arrow"""
    img = create_base_icon(COLORS["cyan"], COLORS["gold"])
    draw = ImageDraw.Draw(img)
    draw_dollar_arrow(draw, (SIZE//2, SIZE//2), 240, hex_to_rgb(COLORS["white"]), hex_to_rgb(COLORS["gold"]))
    return img

def create_vip_growth():
    """Growth Prediction - Line chart up"""
    img = create_base_icon(COLORS["cyan"], COLORS["purple"])
    draw = ImageDraw.Draw(img)
    draw_line_chart(draw, (SIZE//2, SIZE//2), 300, hex_to_rgb(COLORS["white"]))
    return img

def create_vip_pdf():
    """PDF Export - Document download"""
    img = create_base_icon(COLORS["purple"], COLORS["cyan"])
    draw = ImageDraw.Draw(img)
    draw_document(draw, (SIZE//2, SIZE//2), 280, hex_to_rgb(COLORS["white"]))
    return img

# ============================================================
# MAIN
# ============================================================

ICONS = {
    "supporter": [
        ("supporter-main.png", create_supporter_main),
        ("supporter-shorts.png", create_supporter_shorts),
        ("supporter-schedule.png", create_supporter_schedule),
        ("supporter-compare.png", create_supporter_compare),
    ],
    "pro": [
        ("pro-main.png", create_pro_main),
        ("pro-tags.png", create_pro_tags),
        ("pro-comments.png", create_pro_comments),
        ("pro-unlimited.png", create_pro_unlimited),
    ],
    "vip": [
        ("vip-main.png", create_vip_main),
        ("vip-revenue.png", create_vip_revenue),
        ("vip-growth.png", create_vip_growth),
        ("vip-pdf.png", create_vip_pdf),
    ],
}

def main():
    print("=" * 60)
    print(f"Generador de Iconos Ko-fi - Creatix YT ({VERSION})")
    print("=" * 60)
    print(f"Tamaño: {SIZE}x{SIZE}")
    print(f"Output: {ASSETS_DIR}/{VERSION}/")
    print()

    total = sum(len(icons) for icons in ICONS.values())
    generated = 0

    for plan, icons in ICONS.items():
        print(f"\n📦 Plan: {plan.upper()}")
        print("-" * 40)

        dest_folder = os.path.join(ASSETS_DIR, VERSION, plan)
        os.makedirs(dest_folder, exist_ok=True)

        for filename, create_func in icons:
            print(f"  Generando: {filename}...", end=" ")
            try:
                img = create_func()
                dest_path = os.path.join(dest_folder, filename)
                img.save(dest_path, "PNG")
                print(f"✅")
                generated += 1
            except Exception as e:
                print(f"❌ Error: {e}")

    print("\n" + "=" * 60)
    print(f"✅ Completado: {generated}/{total} iconos generados")
    print(f"📁 Ubicación: {ASSETS_DIR}/{VERSION}/")
    print("=" * 60)

if __name__ == "__main__":
    main()
