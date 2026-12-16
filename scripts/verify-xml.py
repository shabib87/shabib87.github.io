import pathlib,xml.etree.ElementTree as ET
root=pathlib.Path('dist')
files=sorted(root.glob('*.xml'))
assert files,'No generated XML files'
for p in files:ET.parse(p)
atom=ET.parse(root/'feed.xml').getroot()
assert atom.tag=='{http://www.w3.org/2005/Atom}feed','feed.xml must remain Atom'
entries=atom.findall('{http://www.w3.org/2005/Atom}entry')
assert len(entries)==10,'Expected the latest 10 public posts'
ids=[e.findtext('{http://www.w3.org/2005/Atom}id') for e in entries]
assert len(set(ids))==10,'Duplicate Atom entry ID'
assert not any('linkedin.com' in x for x in ids),'Outbound notes are not feed entries'
print('Parsed',len(files),'XML files; Atom has 10 unique entries.')
