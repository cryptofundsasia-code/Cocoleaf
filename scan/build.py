"""Bundle the scanner and its sample images into one portable HTML file."""
from base64 import b64encode
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
def text(name):
    return (root/name).read_text(encoding='utf8')
def image(name):
    return 'data:image/webp;base64,' + b64encode((root/name).read_bytes()).decode()

css = text('style.css').replace('garden.webp',image('garden.webp'))
js = 'window.SAMPLE="' + image('sample.webp') + '";\n' + text('app.js')
html = text('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html = html.replace('<script src="app.js"></script>','<script>'+js+'</script>')
Path(sys.argv[1] if len(sys.argv)>1 else 'Cocoleaf.html').write_text(html,encoding='utf8')
