import sys, os
root = sys.argv[1]; out = sys.argv[2]; body = sys.argv[3]
t = open(os.path.join(root, '_tools', 'smoke.html'), encoding='utf8').read()
a = t.index('try{'); b = t.index("document.title='x'")
page = t[:a].replace('src="../', 'src="') + body + "\ndocument.body.style.margin=0;document.getElementById('c').style.cssText='width:960px;height:540px;display:block';</script></body></html>"
open(os.path.join(root, out), 'w', encoding='utf8').write(page)
