import re, json, glob, os, sys, collections
ROOT = sys.argv[1]; os.chdir(ROOT)
FIX = {'myelindrite':'myelindrite',
 'cortex-toolbox':'office26','liber-aerie':'office26','cortex-codex':'office26','divergentcortex-marketplace':'office26',
 'career-vulture':'sccm','b&r':'sccm','b&amp;r':'sccm','caledon':'sccm','cortex-caledon':'sccm','curts_resumes':'sccm','reckoner':'sccm',
 'cortex-axon':'win11','Dowser':'win11','DbDowser':'win11','dowser':'win11','dbdowser':'win11','dowser-vscode':'win11',
 'modules':'intune','cortex-modules':'intune','visage':'intune','cortex-visage':'intune','mcp-connection-manager':'intune','chrome-devtools-mcp':'intune','github-tools':'intune',
 'cortex-pg':'patching','cortex-pg-mcp':'patching','palimpsest-v7':'patching','palimpsest':'patching'}
FIVE = ['office26','sccm','win11','intune','patching']
def proj(name):
    if name in FIX: return FIX[name]
    return FIVE[sum(name.encode()) % 5]
PROV = r'(?:claude|codex|gemini|grok|deepseek)'
ROLE = {'pursuivant':'powershell-7-expert','marshal':'devops-architect','steward':'project-conservator','scrivener':'sccm-engineer','scout':'heimdall',
        'registrar':'backend-architect','assayer':'testwright-maestro','sweeper':'powershell-5-expert','herald':'observability-engineer'}
seen = collections.Counter()
def paths(s):
    def rep(m):
        pre, cont, name = m.group(1), m.group(2), m.group(3)
        if name is None: return pre + '/projects'
        seen[name] += 1
        return pre + '/projects/' + proj(name)
    s = re.sub(r'(~|/home/operator)/projects(?:/(cortex-plugins|cortex-mcp)(?![A-Za-z0-9_.&+-]))?(?:/((?!cortex-plugins\b|cortex-mcp\b)(?:b&amp;r|[A-Za-z0-9_.&+-]+)))?', rep, s)
    return re.sub(r'(~|/home/operator)/\.hermes', r'\1/projects/intune', s)
TOK = sorted([k for k in FIX if k != 'myelindrite'] + ['metanoia','corvex','cortex-ventures','local-llm-rig','warden','mathematician','cortex-murmur','transcript-inventory','hermes'], key=len, reverse=True)
TOKRE = '|'.join(re.escape(t) for t in TOK)
def agents(s):
    s = s.replace('myelindrite:synapse-advisor', 'myelindrite:advisor').replace('synapse-advisor.md', 'advisor.md')
    s = re.sub(r'(?<![A-Za-z0-9_.:-])(?:[a-z0-9&]+-)*synapse-advisor(?:-i\d+)?(?:-' + PROV + r')?(?![a-z0-9-])', 'advisor', s)
    s = re.sub(r'(?<![A-Za-z0-9_.-])(' + TOKRE + r')-(?=[a-z0-9-]*?-(?:i\d+-)?' + PROV + r'(?![a-z0-9-]))', lambda m: proj(m.group(1)) + '-', s)
    s = re.sub(r'livery-(' + '|'.join(ROLE) + r')', lambda m: ROLE[m.group(1)], s)
    s = re.sub(r'("(?:[a-z_]*project[a-z_]*|[a-z_]*slug|p)"\s*:\s*")(' + TOKRE + r')(")', lambda m: m.group(1) + proj(m.group(2)) + m.group(3), s)
    s = re.sub(r'@(' + TOKRE + r')(?=["\\ ,])', lambda m: '@' + proj(m.group(1)), s)
    return s
changed = 0
for f in glob.glob('**/*', recursive=True):
    if not os.path.isfile(f) or f.startswith(('myelindrite-overview/', '.git')) or f.endswith(('.png','.svg','.woff2','.webp','.md','LICENSE')): continue
    if 'synapse/mockup' in f: continue          # the Synapse pages are edited by hand below
    s = open(f, encoding='utf-8').read(); t = agents(paths(s))
    if t != s: open(f, 'w', encoding='utf-8').write(t); changed += 1
print('files changed', changed, '| real project names seen', len(seen))
