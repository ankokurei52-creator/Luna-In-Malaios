import sys, os
root = sys.argv[1]
p = os.path.join(root, 'lunadraw.js'); s = open(p, encoding='utf8').read()
a = s.index('function drawWeapon'); b = s.index('function drawSword')
new = open(os.path.join(root, '_tools', 'weapons_new.js'), encoding='utf8').read()
open(p, 'w', encoding='utf8').write(s[:a] + new + s[b:])
print('applied')
