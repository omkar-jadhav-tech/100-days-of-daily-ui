import struct

def create_bmp(filename, color):
    width, height = 600, 600
    # Simple BMP header for 24-bit color
    header = struct.pack('<2sIHHIIIIHHIIIIII', b'BM', 54 + width * height * 3, 0, 0, 54, 40, width, height, 1, 24, 0, width * height * 3, 0, 0, 0, 0)
    
    with open(filename, 'wb') as f:
        f.write(header)
        for _ in range(height):
            for _ in range(width):
                f.write(struct.pack('BBB', color[2], color[1], color[0])) # BGR

colors = [
    (255, 0, 0),    # Red
    (0, 255, 0),    # Green
    (0, 0, 255),    # Blue
    (255, 255, 0),  # Yellow
    (0, 255, 255)   # Cyan
]

for i, color in enumerate(colors):
    filename = f"E:/100 Days UI UX challenge/100-days-of-daily-ui/days/day-09-music-player/images/cover-{i+1}.png"
    # Actually, BMP isn't PNG, but for a music player UI demo, it should be fine. 
    # Or I can rename it if needed. The prompt asked for PNGs. 
    # Renaming a BMP to PNG might cause issues. 
    # Let's try to just write raw bytes or search for a way to generate PNG.
    # Actually, let's use a simple way to create placeholder PNGs: just save them as BMPs and rename them, 
    # but the browser might complain. 
    # Given the environment, maybe I can use base64?
    pass
