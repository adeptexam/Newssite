"""Run with a temporary lovable auth-session test account; never creates stories."""
import json, os, unittest
from pathlib import Path
import requests

class TrustedOperations(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        s=json.loads(Path(os.environ.get('TEST_AUTH_SESSION', str(Path.home()/'.cache/lovable-auth/session.json'))).read_text())
        cls.uid=s['session']['user']['id']
        if not s['session']['user']['email'].startswith('agent-test+'):
            raise RuntimeError('Use a temporary test account only')
        cls.url=os.environ['SUPABASE_URL'].rstrip('/')
        cls.service={'apikey':os.environ['SUPABASE_SERVICE_ROLE_KEY'],'Authorization':'Bearer '+os.environ['SUPABASE_SERVICE_ROLE_KEY'],'Content-Type':'application/json','Prefer':'return=representation'}
        cls.reader={'apikey':os.environ['SUPABASE_SERVICE_ROLE_KEY'],'Authorization':'Bearer '+s['session']['access_token'],'Content-Type':'application/json','Prefer':'return=representation'}
        r=requests.get(cls.url+'/rest/v1/posts',headers=cls.service,params={'select':'id,slug','status':'eq.published','limit':'1','order':'published_at.desc'})
        r.raise_for_status(); cls.post=r.json()[0]; cls.comments=[]

    @classmethod
    def api(cls,path,data=None,method='POST',trusted=False):
        return requests.request(method,cls.url+'/rest/v1/'+path,headers=cls.service if trusted else cls.reader,json=data,timeout=30)

    @classmethod
    def role(cls,value=None):
        r=cls.api('user_roles?user_id=eq.'+cls.uid,method='DELETE',trusted=True); r.raise_for_status()
        if value:
            r=cls.api('user_roles',{'user_id':cls.uid,'role':value},trusted=True); r.raise_for_status()

    @classmethod
    def comment(cls,body,parent=None):
        data={'post_id':cls.post['id'],'user_id':cls.uid,'body':body,'author_name':'Temporary verification'}
        if parent: data['parent_id']=parent
        r=cls.api('post_comments',data)
        if r.ok:
            row=r.json()[0]; cls.comments.append(row['id'])
        return r

    def test_01_admin_comments_and_optimization(self):
        self.role('admin')
        first=self.comment('[Temporary verification] https://example.test/check')
        self.assertEqual(first.status_code,201,first.text)
        self.assertEqual(first.json()[0]['status'],'approved')
        second=self.comment('[Temporary verification] second comment')
        self.assertEqual(second.status_code,201)
        for _ in range(5):
            r=self.api('rpc/reserve_article_optimization',{})
            self.assertEqual(r.status_code,200); self.assertTrue(r.json())

    def test_02_admin_reactions_and_votes(self):
        self.role('admin')
        for i in range(35):
            r=self.api('rpc/react_to_post',{'_post_id':self.post['id'],'_feeling':'happy' if i%2 else 'sad'})
            self.assertEqual(r.status_code,204)
        for i in range(65):
            r=self.api('rpc/vote_comment',{'_comment_id':self.comments[0],'_vote':1 if i%2 else -1})
            self.assertEqual(r.status_code,204)

    def test_03_public_limits_and_moderation(self):
        self.role()
        denied=self.comment('[Temporary verification] repeated top-level comment')
        self.assertFalse(denied.ok)
        sensitive=self.comment('[Temporary verification] https://example.test/check',self.comments[0])
        self.assertEqual(sensitive.status_code,201)
        self.assertEqual(sensitive.json()[0]['status'],'pending')
        clean=self.comment('[Temporary verification] राम्रो समाचार धन्यवाद',self.comments[0])
        self.assertEqual(clean.status_code,201)
        self.assertEqual(clean.json()[0]['status'],'approved')
        for i in range(31):
            r=self.api('rpc/react_to_post',{'_post_id':self.post['id'],'_feeling':'angry' if i%2 else 'excited'})
            if i<30: self.assertEqual(r.status_code,204)
            else: self.assertFalse(r.ok)
        self.role('editor')
        for i in range(4):
            r=self.api('rpc/reserve_article_optimization',{})
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.json(),i<3)

    @classmethod
    def tearDownClass(cls):
        cls.role()
        for cid in reversed(cls.comments): cls.api('post_comments?id=eq.'+cid,method='DELETE',trusted=True).raise_for_status()
        r=cls.api('reader_feelings?post_id=eq.'+cls.post['id']+'&user_id=eq.'+cls.uid,method='GET',trusted=True); r.raise_for_status()
        for row in r.json():
            c=cls.api('post_feelings?post_id=eq.'+cls.post['id']+'&feeling=eq.'+row['feeling'],method='GET',trusted=True); c.raise_for_status()
            if c.json():
                cls.api('post_feelings?post_id=eq.'+cls.post['id']+'&feeling=eq.'+row['feeling'],{'count':max(0,c.json()[0]['count']-1)},method='PATCH',trusted=True).raise_for_status()
        cls.api('reader_feelings?post_id=eq.'+cls.post['id']+'&user_id=eq.'+cls.uid,method='DELETE',trusted=True).raise_for_status()

if __name__=='__main__': unittest.main(verbosity=2)
