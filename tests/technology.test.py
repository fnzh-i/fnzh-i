import unittest,sys,tempfile,xml.etree.ElementTree as ET,json,re
from pathlib import Path
sys.path.insert(0,str(Path('scripts').resolve()))
from svg_geometry import squircle_path,logo_svg
NS='{http://www.w3.org/2000/svg}'

class TechnologyGeometry(unittest.TestCase):
 def test_curvature_is_configurable_without_rectangular_corners(self):
  a=squircle_path(10,20,80,80,4);b=squircle_path(10,20,80,80,5)
  self.assertNotEqual(a,b);self.assertEqual(a.count('C'),4);self.assertTrue(a.startswith('M50 20'));self.assertTrue(a.endswith('Z'))
  with self.assertRaises(ValueError):squircle_path(0,0,-10,80)
 def test_full_svg_geometry_and_clip_references_survive(self):
  with tempfile.TemporaryDirectory(dir='.cache') as d:
   p=Path(d)/'logo.svg';p.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 24"><defs><clipPath id="cut"><rect width="48" height="24"/></clipPath></defs><g transform="translate(2 1)" clip-path="url(#cut)"><path d="M0 0H20V20Z" fill-rule="evenodd"/><path d="M24 0H44V20Z" fill="black"/></g></svg>')
   root=ET.fromstring(logo_svg(p,1,2,40,'#171717','#F2F1EB','test'))
   self.assertEqual(root.get('viewBox'),'0 0 48 24');self.assertEqual(len(root.findall('.//'+NS+'path')),2)
   self.assertEqual(root.find('.//'+NS+'g').get('transform'),'translate(2 1)');self.assertEqual(root.find('.//'+NS+'g').get('clip-path'),'url(#test-cut)')
   self.assertEqual(root.find('.//'+NS+'path').get('fill-rule'),'evenodd')
 def test_masks_keep_their_black_white_semantics(self):
  with tempfile.TemporaryDirectory(dir='.cache') as d:
   p=Path(d)/'logo.svg';p.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><mask id="m"><rect width="24" height="24" fill="white"/><circle r="2" fill="black"/></mask></defs><path mask="url(#m)" d="M0 0H24V24Z"/></svg>')
   root=ET.fromstring(logo_svg(p,0,0,40,'#F2F1EB','#1C1C1C','masked'))
   self.assertEqual(root.find('.//'+NS+'mask/'+NS+'rect').get('fill'),'white');self.assertEqual(root.find('.//'+NS+'mask/'+NS+'circle').get('fill'),'black')
 def test_all_grids_are_transparent_monochrome_and_keep_every_logo_path(self):
  catalog=json.loads(Path('assets/technology/catalog.json').read_text())
  for category in catalog:
   for variant in ['', 'mobile-', 'mobile-wide-']:
    for theme in ['light','dark']:
     p=Path('assets/technology')/(category['slug']+'-'+variant+theme+'.svg');root=ET.parse(p).getroot()
     self.assertEqual(root.findall(NS+'rect'),[],'No full-width rectangular panel')
     self.assertEqual(len([e for e in root.findall(NS+'path') if e.get('data-tile')]),len(category['items']))
     logos=root.findall(NS+'svg');self.assertEqual(len(logos),len(category['items']))
     for rendered,(name,label) in zip(logos,category['items']):
      source=ET.parse(Path('assets/technology/logos')/(name+'.svg')).getroot()
      self.assertEqual(rendered.get('viewBox'),source.get('viewBox'))
      self.assertEqual([e.get('d') for e in rendered.findall('.//'+NS+'path')],[e.get('d') for e in source.findall('.//'+NS+'path')])
     allowed={'#171717','#F2F1EB','#D9D8D2','#626262','#1C1C1C','#303030','#A1A1AA','none','black','white'}
     for e in root.iter():
      for key in ['fill','stroke']:
       if e.get(key):self.assertIn(e.get(key),allowed)

if __name__=='__main__':unittest.main()
