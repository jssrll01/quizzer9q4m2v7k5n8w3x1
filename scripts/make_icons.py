import os
import struct
import zlib

OUT = os.path.join('public', 'icons')
os.makedirs(OUT, exist_ok=True)

BODY = [(26, 53.7), (50, 64), (74, 53.7), (74, 70), (62, 77), (38, 77), (26, 70)]
C1 = (79, 70, 229)
C2 = (139, 92, 246)
R = 0.22
SS = 3


def in_poly(x, y, poly):
    inside = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def in_art(x, y):
    if x < 5 or x > 98 or y < 18 or y > 80:
        return False
    if abs(x - 50) / 42 + abs(y - 40) / 18 <= 1:
        return True
    if 90.8 <= x <= 93.2 and 40 <= y <= 62:
        return True
    if (x - 92) ** 2 + (y - 64) ** 2 <= 16:
        return True
    return in_poly(x, y, BODY)


def render(size, scale, rounded):
    rows = []
    inv = 1.0 / SS
    for py in range(size):
        row = bytearray()
        for px in range(size):
            n = 0
            sr = sg = sb = 0
            for sy in range(SS):
                for sx in range(SS):
                    fx = (px + (sx + 0.5) * inv) / size
                    fy = (py + (sy + 0.5) * inv) / size
                    if rounded:
                        qx = abs(fx - 0.5) - (0.5 - R)
                        qy = abs(fy - 0.5) - (0.5 - R)
                        if qx > 0 and qy > 0 and qx * qx + qy * qy > R * R:
                            continue
                    ax = (fx - 0.5) / scale * 100 + 52
                    ay = (fy - 0.5) / scale * 100 + 49.5
                    if in_art(ax, ay):
                        r, g, b = 255, 255, 255
                    else:
                        t = (fx + fy) / 2
                        r = C1[0] + (C2[0] - C1[0]) * t
                        g = C1[1] + (C2[1] - C1[1]) * t
                        b = C1[2] + (C2[2] - C1[2]) * t
                    n += 1
                    sr += r
                    sg += g
                    sb += b
            if n == 0:
                row += b'\x00\x00\x00\x00'
            else:
                row += bytes((int(sr / n), int(sg / n), int(sb / n), int(255 * n / (SS * SS))))
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    raw = b''.join(b'\x00' + r for r in rows)

    def chunk(tag, data):
        body = tag + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xFFFFFFFF)

    png = (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(raw, 9))
        + chunk(b'IEND', b'')
    )
    with open(path, 'wb') as f:
        f.write(png)


JOBS = [
    ('icon-192.png', 192, 0.8, True),
    ('icon-512.png', 512, 0.8, True),
    ('icon-maskable-192.png', 192, 0.7, False),
    ('icon-maskable-512.png', 512, 0.7, False),
    ('apple-touch-icon.png', 180, 0.72, False),
]

for name, size, scale, rounded in JOBS:
    print('Rendering ' + name + ' ...', flush=True)
    write_png(os.path.join(OUT, name), size, render(size, scale, rounded))

print('Done. Icons are in ' + OUT)
