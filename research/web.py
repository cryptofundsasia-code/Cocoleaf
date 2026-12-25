"""Generate the responsive reading edition from the IEEE manuscript using Pandoc."""
import re,subprocess
from pathlib import Path
t=Path("main.tex").read_text()
title=re.search(r'\\title\{(.*)\}',t)[1].replace('\\\\',' ')
abstract=t.split(r'\begin{abstract}')[1].split(r'\end{abstract}')[0]
source=t.split(r'\begin{IEEEkeywords}')[1].split(r'\begin{thebibliography}')[0]
source=source.replace(r'\end{IEEEkeywords}', '\n\n').replace('figure*','figure').replace('.pdf}', '.png}').replace(r'\newpage','')
source=r'\textbf{Abstract.} '+abstract+'\n\n'+r'\textbf{Index terms.} '+source
source+=r'\section*{References}'+'\n'+r'\begin{enumerate}'+'\n'+re.sub(r'\\bibitem\{.*?\}',r'\\item ',t.split(r'\begin{thebibliography}{9}')[1].split(r'\end{thebibliography}')[0])+r'\end{enumerate}'
for i,key in enumerate(['geo','sat','blocks','map','score','rl'],1):
 source=source.replace(r'\cite{'+key+'}',f'[{i}]')
s=subprocess.check_output(['pandoc','-f','latex','-t','html5','--mathml','--wrap=none'],input=source,text=True)
for i,name in enumerate(['architecture','area','diagnostics'],1):
 s=s.replace('src="'+name+'.png"','alt="Figure '+str(i)+' (see caption)" src="../research/'+name+'.png"')
s=s.replace('–','-').replace('—','·')
header="""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TITLE</title><meta name="citation_title" content="TITLE"><meta name="citation_author" content="Long Ngo">
<meta name="citation_pdf_url" content="https://cryptofundsasia-code.github.io/Cocoleaf/study/Cocoleaf-Preprint.pdf">
<style>
body{max-width:820px;padding:0 5% 8%;margin:auto;font:18px/1.63 Georgia,serif;color:#17392f}
a{color:#07644d;text-underline-offset:4px;overflow-wrap:anywhere}nav,header,h1,h2,figcaption,table,caption{font-family:Arial,sans-serif}
nav{padding:22px 0;font-size:14px;border-bottom:1px solid #c7d4cc;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{padding:28px 0;font-size:15px}header strong{color:#146f53;letter-spacing:1px;font-size:12px}header h1{font-size:clamp(29px,5vw,43px);margin:14px 0}
h1,h2{line-height:1.19;letter-spacing:-.03em;margin:34px 0 12px}h1{font-size:28px}h2{font-size:21px}
header+p{padding:20px;background:#eef5ed;border-left:4px solid #116347;margin-top:0}
figure{margin:30px 0}img{width:100%;display:block}img[src*="architecture"]{max-width:420px;margin:auto}
figcaption,caption{font-size:15px;color:#466359;margin:12px 0}table{border-collapse:collapse;font-size:clamp(11px,2vw,16px);width:100%}th,td{padding:8px 4px;border-bottom:1px solid #bfcec5}th{background:#15523f;color:white}
math[display=block]{display:block;overflow-x:auto;padding:14px 0;margin:auto}p,li{overflow-wrap:anywhere}
@media(max-width:550px){body{font-size:16px}figure{overflow:auto}img:not([src*="architecture"]){min-width:580px}table{font-size:11px}ol{padding-left:20px}}
</style></head><body><nav><a href="../index.html#preprint">← Cocoleaf</a><a href="Cocoleaf-Preprint.pdf">IEEE format · PDF ↓</a><a href="https://github.com/cryptofundsasia-code/Cocoleaf/tree/main/research">Code and data ↗</a></nav>
<header><strong>AUTHOR PREPRINT · V2 · 25 DEC 2026</strong><h1>TITLE</h1><b>Long Ngo</b> · Independent researcher, Vietnam<br><a href="mailto:nhdlong@vnuhcm.edu.vn">nhdlong@vnuhcm.edu.vn</a><br>Not peer reviewed. No organizational funding.</header>
""".replace('TITLE',title)
Path('../study/preprint.html').write_text(header+s+'</body></html>\n',encoding='utf8')
