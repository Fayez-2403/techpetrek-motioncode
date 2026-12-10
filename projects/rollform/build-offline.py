"""Bundle the shipped table, fonts and modules into one offline HTML file."""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "site" / "dist"


def data_url(mime, data):
    return "data:" + mime + ";base64," + base64.b64encode(data).decode("ascii")


def build():
    modules = ["vendor/three.module.min", "physics", "courses", "table", "game"]
    imports = {}
    for name in modules:
        source = (DIST / (name + ".js")).read_text(encoding="utf-8")
        for dependency in modules:
            source = source.replace("'./" + dependency + ".js'", "'rollform/" + dependency + "'")
        imports["rollform/" + name] = data_url("text/javascript", source.encode("utf-8"))
    styles = (DIST / "style.css").read_text(encoding="utf-8")
    styles = styles.replace("vendor/display.woff2", data_url("font/woff2", (DIST / "vendor/display.woff2").read_bytes()))
    html = (DIST / "index.html").read_text(encoding="utf-8").replace(
        '<link rel="stylesheet" href="style.css">', "<style>" + styles + "</style>"
    ).replace(
        '<script type="module" src="game.js"></script>',
        '<script type="importmap">' + json.dumps({"imports": imports}) +
        '</script><script type="module">import "rollform/game";</script>'
    )
    licenses = "\n".join((DIST / "vendor" / name).read_text(encoding="utf-8") for name in ["LICENSE-three.txt", "LICENSE-font.txt"])
    html = html.replace("</body>", '<script type="text/plain" id="licenses">' + licenses + "</script></body>")
    (ROOT / "play-rollform.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    build()
