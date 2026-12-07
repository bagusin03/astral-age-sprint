"""Entrypoint for the Astral Age Sprint entry (program/v1).

Copies the pre-rendered keyframes sheet (keyframes.jpg) to
/output/entry.png and prints its path. Standard library only.
The video itself was made on the author's own machine by the
program in src/ (see BUILD.md); this file only hands in the sheet.
"""

import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))


def main() -> None:
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, "entry.png")
    shutil.copyfile(os.path.join(HERE, "keyframes.jpg"), out)
    print(out)


if __name__ == "__main__":
    main()
