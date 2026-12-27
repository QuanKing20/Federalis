import base64, io, json, tempfile, unittest
from urllib.error import HTTPError
from PIL import Image
from pathlib import Path
from unittest.mock import patch
import pilot as p

class Pilot(unittest.TestCase):
    def test_input_hashes(self):
        p.selection()
    def test_aligned(self):
        names=[e['file'] for e in p.DATA['train']]
        g=p.train_graph(names,'test',320)
        t=next(n['inputs'] for n in g.values() if n['class_type']=='TrainLoraNode')
        def seq(link,lat):
            n=g[link[0]];v=n['inputs']
            if n['class_type']=='CLIPTextEncode':return [v['text']]
            if n['class_type']=='LoadImage':return [v['image']]
            if n['class_type']=='VAEEncode':return seq(v['pixels'],lat)
            if n['class_type']=='ImageScale':return seq(v['image'],lat)
            a,b=('samples1','samples2') if lat else ('conditioning_1','conditioning_2')
            return seq(v[a],lat)+seq(v[b],lat)
        self.assertEqual(seq(t['latents'],True),names)
        captions=seq(t['positive'],False)
        self.assertEqual(len(captions),80)
        for e,cap in zip(p.DATA['train'],captions):self.assertIn('age '+str(e['age'])+',',cap)
        self.assertTrue(t['offloading'] and t['gradient_checkpointing'])
    def test_140(self):
        seeds=set()
        for i in range(20):
            for k in range(7):
                g=p.render_graph(i,k,'x',None if k==2 else 'anchor')
                self.assertEqual('8' in g,k!=2)
                self.assertEqual(g['2']['inputs']['lora_name'],'x')
                seeds.add(g['10']['inputs']['seed'])
        self.assertEqual(len(seeds),140)
    def test_busy(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'call',return_value={'queue_running':[1],'queue_pending':[]}):
            with self.assertRaises(ValueError):p.run(8189,{},Path(d)/'log')
    def test_resume(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'call',side_effect=[{'queue_running':[],'queue_pending':[]},{'prompt_id':'id'},{'id':{'status':{'status_str':'success'},'outputs':{'12':{}}}}]) as call:
            log=Path(d)/'job.json'
            p.run(8189,{},log);p.run(8189,{},log)
            self.assertEqual(call.call_count,3)
            with self.assertRaises(ValueError):p.run(8189,{'other':{}},log)
    def test_nonfinite(self):
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/'fake'
            head=json.dumps({'model.lora_up.weight':{'shape':[1],'dtype':'BF16','data_offsets':[0,2]}}).encode()
            for x in (0,0x7f80,0xffc1):
                f.write_bytes(len(head).to_bytes(8,'little')+head+x.to_bytes(2,'little'))
                with self.assertRaises(ValueError):p.weights(f)
    def clean_observation(self):
        return dict(flags=[],reason='All ages progress with the same identity.',brief_fidelity='matches',
                    ages=[dict(target=a,min_apparent=a-4,max_apparent=a+4,confidence='medium',
                               visual_cues='Visible age cues appropriate to stage.') for a in p.AGES])
    def clean_reviews(self):
        return [p.review_item(i,'token','qwen3-vl:8b-instruct','a'*64,self.clean_observation()) for i in range(20)]
    def test_age_holds(self):
        clean=self.clean_observation()
        self.assertEqual(p.review_flags(clean),[])
        # An empty model flags array must not override visibly mature youth/young senior estimates.
        clean['ages'][0].update(min_apparent=34,max_apparent=44)
        clean['ages'][-1].update(min_apparent=55,max_apparent=65)
        self.assertIn('age_mismatch',p.review_flags(clean))
        self.assertIn('age_plateau',p.review_flags(clean))
        clean['ages'][3]['confidence']='low';clean['brief_fidelity']='mismatch'
        flags=p.review_flags(clean)
        self.assertIn('uncertain',flags);self.assertIn('brief_mismatch',flags)
    def test_invalid_and_reversed_age_observations(self):
        v=self.clean_observation();v['ages'][2].update(min_apparent=70,max_apparent=80)
        self.assertIn('age_reversal',p.review_flags(v))
        v=self.clean_observation();v['ages'][2]['target']=50
        with self.assertRaises(ValueError):p.review_flags(v)
        v=self.clean_observation();v['ages'][0]['min_apparent']=True
        with self.assertRaises(ValueError):p.review_flags(v)
        v=self.clean_observation();v['flags']=['unknown']
        with self.assertRaises(ValueError):p.review_flags(v)
    def test_cached_receipt_revalidated(self):
        r=p.review_item(0,'token','qwen3-vl:8b-instruct','a'*64,self.clean_observation())
        self.assertEqual(p.validate_review(r,0,'token','qwen3-vl:8b-instruct','a'*64),r)
        for i,stamp,model in [(1,'token','qwen3-vl:8b-instruct'),(0,'wrong','qwen3-vl:8b-instruct'),(0,'token','different')]:
            with self.assertRaises(ValueError):p.validate_review(r,i,stamp,model,'a'*64)
        r['observation']['ages'][0].update(min_apparent=40,max_apparent=50)
        with self.assertRaises(ValueError):p.validate_review(r,0,'token','qwen3-vl:8b-instruct','a'*64)
    def test_scoring(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'):
            w=Path(d);p.save(w/'answer-key.json',dict(stamp='token',sides=['A']*10+['B']*10))
            clean=self.clean_reviews()
            p.save(w/'vision-v4.json',clean)
            for count in (11,12):
                p.save(w/'ballot.json',dict(stamp='token',votes=['A']*10+['B']*(count-10)+['tie']*(20-count)))
                p.score(w,w/'ballot.json')
                self.assertEqual(json.loads((w/'decision-v4.json').read_text())['eligible_for_independent_review'],count==12)
            observation=self.clean_observation();observation['ages'][0].update(min_apparent=40,max_apparent=50)
            clean[0]=p.review_item(0,'token','qwen3-vl:8b-instruct','a'*64,observation)
            p.save(w/'vision-v4.json',clean);p.score(w,w/'ballot.json')
            self.assertFalse(json.loads((w/'decision-v4.json').read_text())['eligible_for_independent_review'])
            clean[1]=clean[0]
            p.save(w/'vision-v4.json',clean)
            with self.assertRaises(ValueError):p.score(w,w/'ballot.json')
    def test_scoring_refuses_legacy_and_bad_balanced_key(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'):
            w=Path(d);p.save(w/'answer-key.json',dict(stamp='token',sides=['A']*20))
            p.save(w/'ballot.json',dict(stamp='token',votes=['A']*20))
            p.save(w/'vision.json',[dict(stamp='token',flags=[]) for _ in range(20)])
            with self.assertRaises(FileNotFoundError):p.score(w,w/'ballot.json')
            p.save(w/'vision-v4.json',self.clean_reviews())
            with self.assertRaises(ValueError):p.score(w,w/'ballot.json')
    def test_local_model_metadata_and_digest(self):
        model='qwen3-vl:8b-instruct'
        tag=dict(name=model,digest='a'*64)
        show=dict(capabilities=['vision','completion'])
        with patch.object(p,'call',side_effect=[{'models':[tag]},show]) as call:
            self.assertEqual(p.local_vision_pin(model),'a'*64)
            self.assertEqual(call.call_args_list[1].args,(11434,'api/show',{'model':model}))
        for tags,response in [({'models':[dict(tag,remote_model='alias')]},show),
                              ({'models':[tag]},dict(show,remote_host='https://remote.invalid')),
                              ({'models':[tag]},dict(show,details={'remote_host':'remote.invalid'})),
                              ({'models':[tag]},dict(capabilities=['completion'])),
                              ({'models':[dict(tag,digest='unknown')]},show),
                              ({'models':[tag,tag]},show)]:
            with patch.object(p,'call',side_effect=[tags,response]):
                with self.assertRaises(ValueError):p.local_vision_pin(model)
        with patch.object(p,'call') as call:
            with self.assertRaises(ValueError):p.local_vision_pin('unknown:local')
            call.assert_not_called()
    def test_changed_model_digest_cannot_reuse_cached_receipt(self):
        model='qwen3-vl:8b-instruct'
        r=p.review_item(0,'token',model,'a'*64,self.clean_observation())
        with self.assertRaises(ValueError):p.validate_review(r,0,'token',model,'b'*64)
    def test_audit_refuses_changed_pin_before_chat_or_images(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'),patch.object(p,'local_vision_pin',side_effect=['a'*64,'b'*64]),patch.object(p,'call') as call,patch.object(p,'frames') as frames:
            with self.assertRaises(ValueError):p.audit(Path(d),'qwen3-vl:8b-instruct')
            call.assert_not_called();frames.assert_not_called()
    def test_audit_sheet_one_bounded_image_source_unchanged(self):
        with tempfile.TemporaryDirectory() as d:
            w=Path(d);paths=[]
            colors=[(25+j*24,40,90) for j in range(7)]
            for j,color in enumerate(colors):
                path=w/f'{j}.png';Image.new('RGB',(640,800),color).save(path);paths.append(path)
            original=[p.sha(path) for path in paths]
            with Image.open(io.BytesIO(p.audit_sheet(paths))) as sheet:
                self.assertEqual(sheet.size,(1280,860))
                for j,color in enumerate(colors):
                    pixel=sheet.getpixel(((j%4)*320+160,(j//4)*430+200))
                    self.assertTrue(all(abs(a-b)<=4 for a,b in zip(pixel,color)))
            self.assertEqual(original,[p.sha(path) for path in paths])
            with self.assertRaises(ValueError):p.audit_sheet(paths[:6])
    def test_audit_single_image_and_checked_post_response_pin(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'),patch.object(p,'local_vision_pin',side_effect=['a'*64,'a'*64,'b'*64]),patch.object(p,'audit_sheet',return_value=b'sheet'),patch.object(p,'request_review',return_value=self.clean_observation()) as call:
            w=Path(d)
            with self.assertRaisesRegex(ValueError,'during audit response'):p.audit(w,'qwen3-vl:8b-instruct')
            request=call.call_args.args[0]
            self.assertEqual(request['messages'][0]['images'],[base64.b64encode(b'sheet').decode()])
            self.assertFalse(list(w.glob('vision-v4*.json')))
    def test_http_failure_does_not_write_review_receipt(self):
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'),patch.object(p,'local_vision_pin',return_value='a'*64),patch.object(p,'audit_sheet',return_value=b'sheet'),patch.object(p,'call',side_effect=HTTPError('http://127.0.0.1:11434/api/chat',400,'Bad Request',{},None)) as call:
            w=Path(d)
            with self.assertRaisesRegex(ValueError,'HTTP 400'):p.audit(w,'qwen3-vl:8b-instruct')
            call.assert_called_once()
            self.assertFalse(list(w.glob('vision-v4*.json')))
    def test_gallery_fixture(self):
        with tempfile.TemporaryDirectory() as d:
            w=Path(d);(w/'frames').mkdir()
            with patch.object(p,'uri',side_effect=lambda q:q.name),patch.object(p,'fileset',return_value='fixture'):
                p.compare(w)
                key=json.loads((w/'answer-key.json').read_text())
                doc=(w/'blind.html').read_text()
                self.assertEqual(key['sides'].count('A'),10)
                self.assertIn('rp20g.png',doc)
                self.assertNotIn('civic4401a.webp',doc)
                self.assertIn('civic4401a.webp',(w/'after-voting.html').read_text())
    def test_bad_paths(self):
        with self.assertRaises(ValueError):p.get_file(Path.cwd(),dict(filename='../escape',subfolder='',type='output'))

class PanelChecks(unittest.TestCase):
    def test_panel_order_and_nearly_constant(self):
        self.assertNotIn('target', json.dumps(p.panel_schema()))
        for i in range(20):
            order=p.panel_order('sample',i)
            self.assertNotEqual(order,sorted(order))
            self.assertEqual(order,p.panel_order('sample',i))
            v=Pilot().clean_observation()
            shuffled=[]
            for panel,k in enumerate(order,1):
                e=dict(v['ages'][k]);del e['target'];e['panel']=panel
                shuffled.append(e)
            raw=dict(v,ages=shuffled[::-1])
            self.assertEqual(p.restore_order(raw,order),v)
            for e in shuffled:e.update(min_apparent=47,max_apparent=59)
            self.assertIn('age_plateau',p.review_flags(p.restore_order(raw,order)))
            self.assertIn('age_mismatch',p.review_flags(p.restore_order(raw,order)))
            shuffled[0]['panel']=2
            with self.assertRaises(ValueError):p.restore_order(raw,order)
    def test_local_audit_no_target_cues(self):
        def reply(data):
            self.assertNotIn('target',json.dumps(data['format']))
            self.assertNotIn('22,30',data['messages'][0]['content'])
            v=Pilot().clean_observation()
            for j,row in enumerate(v['ages'],1):
                del row['target']
                row.update(panel=j,min_apparent=50,max_apparent=55)
            return v
        with tempfile.TemporaryDirectory() as d,patch.object(p,'fileset',return_value='token'),patch.object(p,'local_vision_pin',return_value='a'*64),patch.object(p,'audit_sheet',return_value=b'sheet'),patch.object(p,'request_review',side_effect=reply) as chat:
            work=Path(d);p.audit(work,'qwen3-vl:8b-instruct')
            r=json.loads((work/'vision-v4.json').read_text())
            self.assertEqual(len(r),20)
            self.assertTrue(all('age_plateau' in e['flags'] for e in r))
            p.audit(work,'qwen3-vl:8b-instruct')
            self.assertEqual(chat.call_count,20)
if __name__=='__main__':unittest.main()
