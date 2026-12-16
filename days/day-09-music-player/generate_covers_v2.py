from PIL import Image, ImageDraw, ImageFont
import os

def generate_cover(filename, title, artist, color1, color2):
    width, height = 600, 600
    image = Image.new("RGB", (width, height), color1)
    draw = ImageDraw.Draw(image)
    
    # Create a simple diagonal gradient
    for i in range(width):
        for j in range(height):
            # Calculate gradient factor
            factor = (i + j) / (width + height)
            r = int(color1[0] + (color2[0] - color1[0]) * factor)
            g = int(color1[1] + (color2[1] - color1[1]) * factor)
            b = int(color1[2] + (color2[2] - color1[2]) * factor)
            draw.point((i, j), fill=(r, g, b))
    
    # Add some geometric abstract shapes
    draw.ellipse([50, 50, 550, 550], outline=(255, 255, 255, 30), width=2)
    draw.rectangle([100, 100, 500, 500], outline=(255, 255, 255, 20), width=1)
    
    # Text (fallback to default font if needed)
    try:
        font_title = ImageFont.truetype("arial.ttf", 40)
        font_artist = ImageFont.truetype("arial.ttf", 25)
    except:
        font_title = ImageFont.load_default()
        font_artist = ImageFont.load_default()
        
    draw.text((300, 480), title, fill="white", font=font_title, anchor="mm")
    draw.text((300, 530), artist, fill="white", font=font_artist, anchor="mm")
    
    image.save(filename)

covers = [
    ("cover-1.png", "Midnight Lo-Fi", "Kairo Beats", (20, 30, 48), (36, 59, 85)),
    ("cover-2.png", "Neon Skyline", "Aether Wave", (142, 45, 226), (74, 0, 224)),
    ("cover-3.png", "Velvet Rain", "Nora & The Keys", (0, 4, 40), (0, 78, 146)),
    ("cover-4.png", "Solar Drift", "Sora Horizon", (255, 81, 47), (221, 36, 118)),
    ("cover-5.png", "Paper Planes", "Milo Vance", (86, 171, 47), (168, 224, 99))
]

base_path = r"E:\100 Days UI UX challenge\100-days-of-daily-ui\days\day-09-music-player\images"
if not os.path.exists(base_path):
    os.makedirs(base_path)

for filename, title, artist, c1, c2 in covers:
    generate_cover(os.path.join(base_path, filename), title, artist, c1, c2)
    print(f"Generated {filename}")
