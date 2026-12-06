import sys, os
root = sys.argv[1]
p = os.path.join(root, 'render.js'); s = open(p, encoding='utf8').read()
marker = "\n// ================= weapon attack VFX (physics-driven) ================="
i = s.index(marker)
s = s[:i] + open(os.path.join(root, '_tools', 'vfx_tail3.js'), encoding='utf8').read()
open(p, 'w', encoding='utf8').write(s)
print('v4 applied')
