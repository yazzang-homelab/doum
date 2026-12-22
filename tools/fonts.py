"""Cuts Paperlogy down to the letters this page uses: python tools/fonts.py FOLDER_WITH_TTF

    pip install fonttools brotli
"""
import pathlib, sys
from fontTools import subset
root = pathlib.Path(__file__).parent.parent
used = "".join((root / p).read_text() for p in ["index.html", "lines.json", "tools/build.mjs", "src/main.js", "src/screens.js", "src/voice.js"]) + "".join(map(chr, range(32, 127)))
for weight, name in {8: "ExtraBold", 5: "Medium"}.items():
    subset.main([str(pathlib.Path(sys.argv[1]) / f"Paperlogy-{weight}{name}.ttf"), f"--text={used}", "--flavor=woff2", "--layout-features=*", f"--output-file={root}/public/fonts/paperlogy-{weight}.woff2"])
