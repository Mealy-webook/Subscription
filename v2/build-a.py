#!/usr/bin/env python3
"""Generate v2/a.html (Direction A, motion-first) from the v1 page (../index.html).

Layout and copy stay v1's; this only rewires markup the motion layer needs.
Re-run after any v1 change:  python3 v2/build-a.py
"""
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
src = (HERE.parent / "index.html").read_text()
html = src


def swap(old, new, count=1):
    global html
    if html.count(old) < 1:
        raise SystemExit(f"anchor not found: {old[:70]!r}")
    html = html.replace(old, new, count)


# assets live one level up
html = re.sub(r'(["\'])assets/', r'\1../assets/', html)

swap("</head>", '<link rel="stylesheet" href="a-motion.css" />\n</head>')

# preloader
swap("<body>\n", """<body>
<div class="pre" aria-hidden="true">
  <img class="pre-badge" src="../assets/plus_badge.svg" alt="" />
  <div class="pre-count"><span>0</span></div>
  <div class="pre-bar"></div>
</div>
""")

# hero: GSAP owns the entrance, so drop data-reveal; wrap the stack (scroll-out)
# and the logo (scroll scale) so intro, tilt and scrub never share a transform
hero = re.search(r'<header class="hero">.*?</header>', html, re.S).group(0)
h = hero.replace(" data-reveal", "")
h = h.replace('<img class="hero-logo"', '<div class="hero-stack">\n  <span class="hero-logo-wrap"><img class="hero-logo"')
h = h.replace('alt="WBK Plus" />', 'alt="WBK Plus" /></span>')
h = h.replace('  <div class="hero-mark"', '  </div>\n\n  <div class="hero-mark"')
html = html.replace(hero, h)

# page body above the footer, so the footer can be revealed from behind it
swap("</nav>\n", "</nav>\n<main class=\"a-main\">\n")
swap("<!-- ================= FOOTER ================= -->", "</main>\n\n<!-- ================= FOOTER ================= -->")

# plan cards are dealt in by GSAP instead of the grid fading as one block
swap('<div class="plans" id="plansGrid" data-reveal>', '<div class="plans" id="plansGrid">')

# stacked deal cards also dim as the next one slides over them
swap("cards[i].style.transform = 'scale(' + (1 - 0.1 * p).toFixed(4) + ')';",
     "cards[i].style.transform = 'scale(' + (1 - 0.1 * p).toFixed(4) + ')';\n"
     "      cards[i].style.filter = 'brightness(' + (1 - 0.5 * p).toFixed(3) + ')';")

# Lenis owns in-page anchor scrolling; v1's scrollIntoView handler would fight it
html = re.sub(r"/\* ---------- smooth anchors ---------- \*/\n.*?\n\s*\}\);\n\}\);\n", "", html, count=1, flags=re.S)
if "scrollIntoView" in html:
    raise SystemExit("smooth-anchor block not removed")

swap("</body>", """<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="shared/fx.js"></script>
<script src="a-motion.js"></script>
</body>""")

html = html.replace("<title>WBK+ — Elevate your experience</title>",
                    "<title>WBK+ — Direction A · Motion</title>")
(HERE / "a.html").write_text(html)
print("wrote", HERE / "a.html", len(html), "bytes")
