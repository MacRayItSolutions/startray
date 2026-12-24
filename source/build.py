# Rebuilds StartRay.html, a single file that runs with a double-click.
# Run after every change (also in config.js): python3 source/build.py
import base64, json, os, re
N=os.path.dirname(os.path.abspath(__file__))+os.sep
R=os.path.dirname(N[:-1])+os.sep if os.path.basename(N[:-1])=="source" else N
T={".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".woff2":"font/woff2"}
uri=lambda p:"data:"+T[os.path.splitext(p)[1]]+";base64,"+base64.b64encode(open(N+p,"rb").read()).decode()
h=open(N+"index.html",encoding="utf-8").read(); css=re.sub(r"url\((fonts/[^)]+)\)",lambda m:"url("+uri(m[1])+")",open(N+"style.css",encoding="utf-8").read())
A={}
for d,_,fs in os.walk(N+"assets"):
    for f in sorted(fs):
        p=os.path.relpath(os.path.join(d,f),N)
        if f!="icon.svg": A[p]=uri(p)
js=lambda s:s.replace("</script","<\\/script").replace("<!--","<\\!--")
h=re.sub(r"<script>if \(location\.protocol.*?</script>\n","",h)
h=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:"<style>"+css+"</style>",h); h=h.replace('href="assets/icon.svg"','href="'+uri("assets/icon.svg")+'"'); h=re.sub(r'<meta property="og:[^>]*>\n?',"",h)
h=re.sub(r'<script src="([^"?]+)\?v=[^"]*"></script>',lambda m:"<script>"+js(open(N+m[1],encoding="utf-8").read())+"</script>",h)
vor="<script>window.STARTRAY_FILE=true;window.STARTRAY_COMPAT="+js(open(N+"compat.json",encoding="utf-8").read())+";window.STARTRAY_ASSETS="+json.dumps(A)+";</script>"
i=h.index("<script>"); h=h[:i]+vor+h[i:]
lz=(open(N+"docs/THIRD_PARTY.md",encoding="utf-8").read()+"\n"+open(N+"fonts/OFL.txt",encoding="utf-8").read()).replace("--","- -"); h=h.replace("<head>","<head>\n<!-- StartRay (c) MacRayItSolutions\n\n"+lz+"\n-->",1)
open(R+"StartRay.html","w",encoding="utf-8").write(h); print(len(h)//1024,"KB","left over:",re.findall(r'(?:src|href)="(?!data:|#|https)[^"]+"',h[:h.index("STARTRAY_FILE=true")])[:5])
