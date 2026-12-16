import copy, importlib.util, tempfile, unittest
from pathlib import Path
from PIL import Image
spec=importlib.util.spec_from_file_location('prepare',Path(__file__).resolve().parents[1]/'scripts/prepare-visuals.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)

class PrepareVisuals(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.dir=Path(self.tmp.name)
        self.path='materials/visuals/S-TEST_F01.png'
        self.file=self.dir/'S-TEST_F01.png'
        Image.new('RGB',(1240,1754),'white').save(self.file)
        self.catalog={'schema':1,'revision':48,'cards':[{'id':'unchanged'}],'visuals':[]}
        self.tree={'truncated':False,'tree':[]}
        self.record={'id':'provisional:S-TEST/F01','revision':1,'title':'T','block':'III','unit':'U','law':'L','article':'1','session':'S-TEST','referenceStatus':'provisional','path':self.path,'sourceFilename':self.file.name,'sourceInput':{'bloque':'III','titulo':'T','norma':'L','sesion':'S-TEST','ficha':'F01','secciones':[{'tipo':'texto','titulo':'T','filas':['Test']}]}}
    def tearDown(self): self.tmp.cleanup()
    def prepare(self,records=None): return mod.prepare(self.catalog,self.tree,records if records is not None else [self.record],self.dir,'Test')
    def test_new_and_idempotent(self):
        m, p=self.prepare(); self.assertEqual(m['revision'],49);self.assertEqual(m['cards'],self.catalog['cards'])
        self.catalog=m;self.tree['tree']=[{'type':'blob','path':self.path,'sha':p[0]['sha']}]
        again, plan=self.prepare();self.assertEqual(again,m);self.assertEqual(plan,[])
        Image.new('RGB',(1240,1754),'black').save(self.file)
        with self.assertRaises(ValueError): self.prepare()
    def test_duplicate(self):
        with self.assertRaises(ValueError): self.prepare([self.record,self.record])
    def test_existing_unlinked_path(self):
        self.tree['tree']=[{'type':'blob','path':self.path,'sha':mod.git_sha(self.file.read_bytes())}]
        with self.assertRaises(ValueError): self.prepare()
    def test_same_bytes_different_path(self):
        self.tree['tree']=[{'type':'blob','path':'materials/visuals/other.png','sha':mod.git_sha(self.file.read_bytes())}]
        with self.assertRaises(ValueError): self.prepare()
    def test_private_field(self):
        self.record['score']=1
        with self.assertRaises(ValueError): self.prepare()
    def test_invalid_png(self):
        self.file.write_bytes(b'not png')
        with self.assertRaises(ValueError): self.prepare()
    def test_bad_path(self):
        self.record['path']='materials/visuals/../outside.png'
        with self.assertRaises(ValueError): self.prepare()
    def test_tree_truncated(self):
        self.tree['truncated']=True
        with self.assertRaises(ValueError): self.prepare()
if __name__=='__main__': unittest.main()
