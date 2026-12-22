"""Cuts the fonts down to the letters this page uses: python tools/fonts.py FOLDER_WITH_PAPERLOGY

    pip install fonttools brotli
"""
import pathlib, sys
from fontTools import subset
root = pathlib.Path(__file__).parent.parent
used = "".join((root / p).read_text() for p in ["index.html", "lines.json", "tools/build.mjs", "src/main.js", "src/screens.js", "src/voice.js"]) + "".join(map(chr, range(32, 127)))
rest = (root / "node_modules/pretendard/dist/public/variable/PretendardVariable.ttf")
subset.main([str(rest), f"--text={used}", "--flavor=woff2", f"--output-file={root}/public/fonts/pretendard.woff2"])
for weight, name in {8: "ExtraBold", 5: "Medium"}.items():
    subset.main([str(pathlib.Path(sys.argv[1]) / f"Paperlogy-{weight}{name}.ttf"), f"--text={used}", "--flavor=woff2", "--layout-features=*", f"--output-file={root}/public/fonts/paperlogy-{weight}.woff2"])
