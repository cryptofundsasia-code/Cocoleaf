# GIS as Latent Context in Cocoleaf

Long Ngo, independent research, v2, 25 December 2026. No organizational funding. This is an author preprint, not a peer-reviewed publication.

Run from this directory in a checkout of Cocoleaf. With the source archive, extract the directory tree first. The script reads the bundled study/dataset.js (CocoMap, 24 December 2026) as JSON without evaluating JavaScript.

    python -m pip install numpy==2.3.5 matplotlib==3.10.8
    python experiment.py
    pdflatex main.tex
    pdflatex main.tex
    python web.py

The simulation uses NumPy's default generator with seed 20261225. Python 3.12, Pandoc 3.1.11.1 and TeX Live with IEEEtran 1.8b, amsmath, graphicx, booktabs and hyperref were used. The source can be compiled with the supplied three PDF figures without running Python. Copy main.pdf to ../study/Cocoleaf-Preprint.pdf for publication. web.py regenerates the responsive reading edition. The home page comparison summarizes the printed results and must be refreshed if the experiment changes.

heldout.csv contains one row per administrative unit. Longitude and latitude describe bounding-box midpoints, never farm or reviewer coordinates. Block numbers 0 to 3 correspond to map labels 1 to 4. cover_pct is annual 2026 reported cover. mean, linear, nearest and rbf are cross-fitted estimates in percentage points. No diagnostic labels were collected. Classifier results are synthetic.

Code is MIT licensed. Boundaries are credited in ../study/LICENSE-map.txt. The agricultural data follow the original CocoMap and CocoNext terms. Use the dataset for research with attribution.
