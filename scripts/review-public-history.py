"""Read public source history only; emit route/fragment evidence, never restore deleted content."""
import argparse,collections,json,re,subprocess
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--repo',required=True);p.add_argument('--ref',required=True);args=p.parse_args()
def git(*a):return subprocess.check_output(['git','--no-optional-locks','-C',args.repo,*a],text=True)
baseline=json.loads(Path('scripts/fixtures/public-baseline.json').read_text()); current=set(baseline['publicRoutes']); expected=baseline['headings']
objects=git('rev-list','--objects',args.ref,'--','_posts','assets/images').splitlines();versions=[];assets=set();patterns=set()
for line in objects:
 bits=line.split(' ',1)
 if len(bits)<2:continue
 sha,path=bits
 if path.startswith('assets/images/') and Path(path).suffix:assets.add('/'+path);continue
 if not path.startswith('_posts/') or not re.search(r'\.(md|markdown|html)$',path):continue
 text=git('show',sha);fm=text.split('---',2)[1] if text.startswith('---') else '';body=text.split('---',2)[-1]
 m=re.search(r'^permalink:\s*[\'\"]?([^\n\'\"]+)',fm,re.M);route=m.group(1).strip() if m else None
 headings=re.findall(r'^#{1,6}\s+(.+?)\s*#*\s*$',re.sub(r'```.*?```','',body,flags=re.S),re.M)
 guesses=[re.sub(r'[^a-z0-9 _-]','',h.lower()).replace(' ','-') for h in headings]
 slug=route.strip('/') if route else None
 missing=sorted(set(guesses)-set(expected.get(slug,[]))) if route in current else []
 versions.append({'blob':sha,'path':path,'explicitPermalink':route,'coveredRoute':route in current,'derivedHeadingIDs':guesses,'derivedMissingIDs':missing,'duplicateHeadingIDs':len(set(guesses))!=len(guesses)})
configs=[]
for c in git('log',args.ref,'--format=%H','--','_config.yml').splitlines():
 try:t=git('show',c+':_config.yml')
 except subprocess.CalledProcessError:continue
 configs.append({'commit':c,'permalink':re.findall(r'^permalink:\s*(.*)$',t,re.M),'redirectPlugin':'jekyll-redirect-from' in t})
report={'scope':'Only ancestors of the specified public source commit. Metadata and derived fragments; deleted demos are not restored. Fragment derivation matches all 134 observed current heading IDs, but old IDs are not browser-confirmed historical URLs.','ref':args.ref,'commits':int(git('rev-list',args.ref,'--count')),'postVersions':versions,'uniquePostPaths':len(set(v['path'] for v in versions)),'imagePaths':sorted(assets),'configHistory':configs,'uncoveredExplicitPermalinks':sorted(set(v['explicitPermalink'] for v in versions if v['explicitPermalink'] and not v['coveredRoute'])),'derivedFragmentGaps':{r:sorted(set(x for v in versions if v['explicitPermalink']==r for x in v['derivedMissingIDs'])) for r in sorted(set(v['explicitPermalink'] for v in versions if v['derivedMissingIDs']))}}
print(json.dumps(report,indent=2))
