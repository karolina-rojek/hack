"""Generate simple PNG icons for the extension."""
import struct
import zlib

def make_png(size, color=(255, 107, 157)):
    """Create a simple solid-color PNG with a ring emoji placeholder."""
    w = h = size
    raw = []
    for y in range(h):
        row = [0]  # filter byte
        for x in range(w):
            # Draw a ring/circle shape
            cx, cy = w / 2, h / 2
            dist = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            r_outer = w * 0.42
            r_inner = w * 0.28
            r_gem = w * 0.12

            if r_inner <= dist <= r_outer:
                row += list(color) + [255]
            elif dist <= r_gem:
                row += [255, 215, 0, 255]  # gold gem
            else:
                row += [26, 10, 46, 255]  # dark bg
        raw.append(bytes(row))

    def chunk(name, data):
        c = struct.pack(">I", len(data)) + name + data
        crc = zlib.crc32(name + data) & 0xFFFFFFFF
        return c + struct.pack(">I", crc)

    ihdr_data = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    compressed = zlib.compress(b"".join(raw), 9)

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr_data)
        + chunk(b"IDAT", compressed)
        + chunk(b"IEND", b"")
    )
    return png


import os
icons_dir = os.path.join(os.path.dirname(__file__), "icons")
os.makedirs(icons_dir, exist_ok=True)

for size in [16, 48, 128]:
    with open(os.path.join(icons_dir, f"icon{size}.png"), "wb") as f:
        f.write(make_png(size))
    print(f"Generated icon{size}.png")

print("Done!")
