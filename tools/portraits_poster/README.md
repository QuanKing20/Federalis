# Campaign-poster converter

Turns the painted originals in `desktop-preview/assets/portraits/` into the posters in `desktop-preview/assets/posters/`. No AI, no GPU, no cost. The originals are never changed.

Needs Python with `opencv-python numpy scipy scikit-image scikit-learn`. Run from the repository root with this folder on the path; work files go in `m/`, `m1/` and `m2/`:

1. `seg.py`: first cutout of every portrait, checked against the person's other six ages. Copy `m` to `m1`.
2. `segb.py <ids in second_pass.txt>`: second cutout for people whose dark hair matches the background. Copy `m` to `m2`.
3. `hyb.py`, then `hyb2.py`: join hair from the second pass to shoulders from the first.
4. `poster.py`: even lighting, preserve skin tone, write five flat gray levels.

Color is not in the files. `pface.js` colors them live: blue Democrat, red Republican, gold independent, slate for judges and people with no party. After changing posters, refresh the package inventory.
