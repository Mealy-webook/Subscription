#!/usr/bin/env python3
"""Extract v1's component CSS and script for Direction B (v2/b.html).

b-base.css  ← v1 <style>   (tokens, nav, plans, compare, FAQ, footer…)
b-core.js   ← v1 <script>  (plans, toggle, compare rows, tiles, stars, FAQ, craft layer)
Re-run after any v1 change:  python3 v2/build-b.py
"""
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
src = (HERE.parent / "index.html").read_text()

css = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
js = re.search(r"<script>(.*?)</script>", src, re.S).group(1)

js = js.replace("'assets/", "'../assets/").replace('"assets/', '"../assets/')
# Lenis owns anchor scrolling in v2
js, n = re.subn(r"/\* ---------- smooth anchors ---------- \*/\n.*?\n\s*\}\);\n\}\);\n", "", js, count=1, flags=re.S)
if n != 1:
    raise SystemExit("smooth-anchor block not found")

(HERE / "b-base.css").write_text("/* generated from ../index.html by build-b.py — do not edit */\n" + css)
(HERE / "b-core.js").write_text("/* generated from ../index.html by build-b.py — do not edit */\n" + js)
print("wrote b-base.css", len(css), "and b-core.js", len(js))
