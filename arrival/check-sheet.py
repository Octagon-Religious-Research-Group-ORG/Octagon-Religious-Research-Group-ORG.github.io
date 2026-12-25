#!/usr/bin/env python3
"""Can the words be read on the sheet of light? Every text tone against every colour it can lie on, in both looks.

  python3 -I arrival/check-sheet.py [folder]

Reads the tones from arrival/org.css (the lights) and arrival/sheet.css (the ground and the tabs) and the marbled ink's
from marble.js, mixes them as the pages do, and fails under 4.5 to 1 (WCAG AA for text). For Prism Light the ground is
taken at its strongest, without the core of light, which only helps. Night Sanctuary's marbled ink moves, so its open
ground is measured in a browser instead; here its plain ground, surfaces and tabs are checked. It also checks that
light comes first, that the button's two lights exist, and that nothing in sheet.css moves.
"""
import re
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
org = (ROOT / "arrival/org.css").read_text()
sheet = re.sub(r"/\*.*?\*/", "", (ROOT / "arrival/sheet.css").read_text(), flags=re.S)
config = (ROOT / "arrival/org.js").read_text()
marble = (ROOT / "marble.js").read_text()
bad = []


def block(css, selector):
    m = re.search(r"(?m)^" + re.escape(selector) + r"\s*\{([^}]*)\}", css)
    if not m:
        sys.exit(f"check-sheet: no rule for {selector}")
    return dict(re.findall(r"--([\w-]+):\s*([^;]+);", re.sub(r"/\*.*?\*/", "", m[1], flags=re.S)))


def colour(v):
    if v.startswith("#"):
        return [int(v[i:i + 2], 16) for i in (1, 3, 5)], 1.0
    n = [float(x) for x in re.findall(r"[\d.]+", v)]
    return n[:3], n[3]


def mix(over, under, share):
    return [a * share + b * (1 - share) for a, b in zip(over, under)]


def lum(c):
    p = [v / 255 for v in c]
    p = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in p]
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]


def ratio(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


wedge = block(sheet, ":root")
wedges = [colour(wedge[f"w{n}"])[0] for n in range(1, 9)]
for name, selector in (("Prism Light", '[data-theme="prism"]'), ("Night Sanctuary", '[data-theme="night"]')):
    t = block(org, selector)
    s = block(sheet, ":root" + selector)
    ground = colour(t["background"])[0]
    plain = [ground, colour(t["surface"])[0], colour(t["surface-muted"])[0]]
    if "sheet-light" in s:
        light = float(s["sheet-light"].rstrip("%")) / 100
        inks = re.search(r"prism:.*?inks: \[([^\]]*)\]", marble)[1]
        inks = [colour(c)[0] for c in re.findall(r"#[0-9a-f]{6}", inks)]
        through = float(s["sheet-ink"])
        grounds = [mix(ink, mix(w, ground, light), through) for w in wedges for ink in inks]
    else:
        grounds = [ground]
    tab, alpha = colour(s["sheet-tab"])
    wash = float(s["sheet-wash"].rstrip("%")) / 100
    tabs = [mix(w, mix(tab, g, alpha), wash) for g in grounds for w in wedges]
    for ink in ("foreground", "heading", "muted", "accent"):
        worst = min(ratio(colour(t[ink])[0], c) for c in plain + grounds + tabs)
        print(f"{name:16} {ink:11} {worst:5.2f}")
        if worst < 4.5:
            bad.append(f"{name}: {ink} falls to {worst:.2f}")
    if (r := ratio(colour(t["on-accent"])[0], colour(t["accent"])[0])) < 4.5:
        bad.append(f"{name}: words on the accent, {r:.2f}")

if not re.search(r'defaultMode:\s*"prism"', config):
    bad.append("light does not come first (org.js, defaultMode)")
for light in ("prism", "night"):
    if f'id: "{light}"' not in config:
        bad.append(f"the button's light {light} is not in org.js")
if re.search(r"@keyframes|animation|transition", sheet):
    bad.append("something in sheet.css moves")
print("\n".join("BAD  " + b for b in bad) or "ok: every tone reads at 4.5 or better, light comes first, nothing moves")
sys.exit(bool(bad))
