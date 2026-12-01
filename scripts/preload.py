"""Rewrite the modulepreload list in index.html from the static imports of js/main.js. Run it after adding or removing an import."""
import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
seen = []
def walk(f):
    if f in seen: return
    seen.append(f)
    for m in re.findall(r"^(?:import|export)\b[^'\"()]*['\"](\.[^'\"]+)['\"]", open(f).read(), re.M):
        walk(os.path.normpath(os.path.join(os.path.dirname(f), m)))
walk("js/main.js")
links = "\n".join(f'<link rel="modulepreload" href="{f}">' for f in seen[1:])
html = open("index.html").read()
new = re.sub(r"(<!-- Every module.*?-->\n).*?(\n<!-- /preload -->)", lambda m: m[1] + links + m[2], html, flags=re.S)
open("index.html", "w").write(new)
print(len(seen) - 1, "modules", "(updated)" if new != html else "(already up to date)")
