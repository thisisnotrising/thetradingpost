"""jukebox3.json: where everything is on the new wall (the same names the page already reads, so only the numbers
change). Wall: 3840 x 2429 (the files are 2880 wide and, for phones, a 1500-wide strip at full size from x 700).
Stage: the jukebox's box on the wall. Parts and hints: in the stage's own pixels. Bulbs, record and tubes: in %."""
import json
W, H = 3840, 2429
d = json.load(open("bulbs.json"))
wall = []
roof_i = 0
for x, y in d["wall"]:
    X, Y = x / 100 * W, y / 100 * H
    if 180 <= X <= 900 and 1930 <= Y <= 2200: continue            # (glints on the sheepskin)
    if X <= 190 and Y >= 1900 or 860 <= X <= 1100 and Y >= 1990: continue   # (the lanterns: they get flames)
    if Y < 500:                                                     # the roof's string lights: half of them
        roof_i += 1
        if roof_i % 2: continue
    wall.append([x, y])
flames = [(51, 2086), (114, 2128), (947, 2127), (1014, 2157), (3615, 1801)]
J = {
  "W": W, "H": H, "renderH": H,
  "stage": [1080, 985, 740, 1200],
  "stageBulbs": d["stage"], "wallBulbs": wall,
  "flames": [[round(x / W * 100, 3), round(y / H * 100, 3)] for x, y in flames], "pendants": [],
  "phone": {"x": 700, "w": 1500},
  "garlandTop": 993, "signTop": 639,
  "body": [73, 188, 607, 1006],
  "parts": {"coin": [281, 615, 178, 109], "plate": [297, 615, 150, 62], "strips": [227, 486, 289, 102],
            "bar": [354, 489, 30, 113], "btnL": [224, 624, 42, 42], "btnR": [474, 624, 42, 42], "jewel": [336, 869, 67, 67]},
  "hints": {"coin": [370, 728], "strips": [371, 592], "disc": [356, 619]},
  "record": [39.19, 33.36, 16.89, 1.78],
  "tubes": [[11.76, 48.33, 13.51, 28.92], [73.78, 48.33, 13.92, 28.92]],
}
json.dump(J, open("out/jukebox3.json", "w"), separators=(",", ":"))
print("wall bulbs", len(wall), "stage bulbs", len(d["stage"]), "bytes", len(json.dumps(J, separators=(",", ":"))))
