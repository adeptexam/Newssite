"""Integration regression checks against disposable engagement-verification stories.
Prepare the two fixture IDs below, run lovable auth-session for a test reader,
then run python3 tests/readerReactions.browser.py. Remove fixtures afterwards.
Requires the Vite preview. Never use real story IDs.
"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context
OUT=Path('/tmp/browser/engagement-regression')
OUT.mkdir(parents=True, exist_ok=True)
POST='44b76f02-f734-4a3a-8812-ec07f6986711'
DRAFT='44b76f02-f734-4a3a-8812-ec07f6986712'
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await signed_in_context(browser)
  page=await context.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:8080/post/engagement-verification-20261125',wait_until='domcontentloaded')
  happy=page.get_by_role('button',name='खुसी',exact=True)
  sad=page.get_by_role('button',name='दुःखी',exact=True)
  await expect(happy).to_be_enabled(timeout=30000)
  await happy.click()
  await expect(happy).to_have_attribute('aria-pressed','true')
  await sad.click()
  await expect(sad).to_have_attribute('aria-pressed','true')
  await page.reload(wait_until='domcontentloaded')
  await expect(sad).to_have_attribute('aria-pressed','true',timeout=30000)
  await page.get_by_role('heading',name='यो खबर पढेर तपाईंलाई कस्तो महसुस भयो ?').locator('..').screenshot(path=str(OUT/'desktop-reaction.png'))
  result=await page.evaluate('''async ({post,draft})=>{
    const {supabase:s}=await import('/src/integrations/supabase/client.ts');
    const me=(await s.auth.getUser()).data.user;
    if (!me) throw Error('Not signed in');
    const stats=async()=> (await s.from('post_feelings').select('feeling,count').eq('post_id',post)).data;
    const before=await stats();
    const repeat=await s.rpc('react_to_post',{_post_id:post,_feeling:'sad'});
    if(repeat.error)throw Error('Repeat denied');
    const after=await stats();
    if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Same reaction changed counts');
    const own=await s.from('reader_feelings').select('feeling').eq('post_id',post);
    if(own.data?.length!==1||own.data[0].feeling!=='sad')throw Error('Not one stored choice');
    const bad=await s.rpc('react_to_post',{_post_id:draft,_feeling:'happy'});
    const invalid=await s.rpc('react_to_post',{_post_id:post,_feeling:'invalid'});
    const foreign=await s.from('reader_feelings').select('user_id').neq('user_id',me.id);
    const write=await s.from('reader_feelings').insert({post_id:draft,user_id:me.id,feeling:'happy'});
    if(!bad.error||!invalid.error||foreign.data?.length||!write.error)throw Error('Security denial failed');
    let blocked=false;
    for(let i=0;i<35;i++){
      const r=await s.rpc('react_to_post',{_post_id:post,_feeling:i%2?'happy':'sad'});
      if(r.error){blocked=true;break;}
    }
    if(!blocked)throw Error('Rate limit failed');
    return {sameChoice:true,oneChoice:true,draftDenied:true,invalidDenied:true,otherReadersHidden:true,directWriteDenied:true,rateLimit:true};
  }''',{'post':POST,'draft':DRAFT})
  print('Authenticated checks:',result)
  generated=page.get_by_role('region',name='स्वचालित नमुना गतिविधि')
  await generated.locator('summary').click()
  await generated.screenshot(path=str(OUT/'desktop-generated.png'))
  await generated.get_by_role('button',name='पछिल्ला नमुना टिप्पणी',exact=True).click()
  await expect(generated.get_by_text('स्वचालित नमुना #६',exact=True)).to_be_visible()
  await page.set_viewport_size({'width':390,'height':844})
  await generated.screenshot(path=str(OUT/'mobile-generated.png'))
  await happy.locator('..').screenshot(path=str(OUT/'mobile-reaction.png'))
  assert await page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  anon=await browser.new_context()
  ap=await anon.new_page()
  await ap.goto('http://localhost:8080/post/engagement-verification-20261125',wait_until='domcontentloaded')
  await ap.get_by_role('link',name='प्रतिक्रिया दिन लगइन गर्नुहोस्').wait_for()
  denial=await ap.evaluate('''async post=>{const {supabase:s}=await import('/src/integrations/supabase/client.ts');const r=await s.rpc('react_to_post',{_post_id:post,_feeling:'happy'});const q=await s.from('reader_feelings').select('*');return {reactionDenied:!!r.error,privateRowsDenied:!!q.error};}''',POST)
  assert denial['reactionDenied'] and denial['privateRowsDenied']
  print('Anonymous checks:',denial)
  print('Desktop/phone switching, reload, labelled samples, pagination: passed')
  print('Runtime error count:',len(errors))
  assert not errors
  await browser.close()
asyncio.run(main())
