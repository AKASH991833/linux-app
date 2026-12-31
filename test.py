import subprocess,time,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 for engine,w in [('chromium',390),('chromium',320)]:
  b=getattr(p,engine).launch(**({'executable_path':os.environ.get('CHROME'),'args':['--no-sandbox','--disable-gpu','--single-process','--no-zygote']} if engine=='chromium' else {}))
  c=b.new_context(viewport={'width':w,'height':844},is_mobile=True,has_touch=True)
  a=c.new_page();a.set_default_timeout(4000);a.on('pageerror',lambda e: print(e))
  server=subprocess.Popen(['python','-m','http.server','8851','--directory','web'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
  a.goto('http://127.0.0.1:8851/')
  a.wait_for_selector('.hero')
  assert a.evaluate("""()=>{let bad=[];for(let i=0;i<6000;i++){let u=question(i);if(u.right<0||new Set(u.options.map(JSON.stringify.bind(JSON))).size!==4||u.options[u.right].join('|')!==u.ids.map(z=>esc(u.a.items[z][+u.reverse])).join('|'))bad.push(i)}return [bad.length,sets.length]}""".replace('JSON.stringify.bind(JSON)','o=>JSON.stringify(o)'))==[0,100]
  def shot(i):
   a.evaluate('document.fonts.ready.then(()=>true)')
   assert a.evaluate('document.body.scrollWidth<=innerWidth')
   a.screenshot(path=f'/tmp/{w}-{i}.png')
  shot(0)
  a.locator('.flash').click()
  a.get_by_text("Show answer").click()
  a.wait_for_timeout(260);shot(3)
  a.get_by_text("Got it").click()
  assert a.evaluate('Object.keys(d.due).length===1')
  a.evaluate('endCards();go(0)')
  a.locator('.avatar').click()
  a.get_by_text('Extra large').click()
  a.get_by_text('20',exact=True).click()
  a.locator('[aria-label="Close settings"]').click()
  shot(4)
  a.locator('[aria-label="Toggle theme"]').click();shot(5);a.locator('[aria-label="Toggle theme"]').click()
  a.evaluate("go(5)")
  a.locator('[aria-label="Search topics"]').click()
  a.locator('input').fill('chmod 640')
  a.locator('.item').first.click()
  assert a.evaluate('q===10&&t===2')
  a.evaluate("go(5);toggleSearch();d.size=0;d.pos={};save();render()")
  a.locator('.item').nth(2).click()
  shot(7)
  a.locator('.tabs button').nth(1).click();shot(1)
  a.locator('[aria-label=Bookmark]').click()
  a.locator('.tabs button').nth(2).click()
  a.wait_for_timeout(250);shot(6);a.locator("#countBox").fill("10");a.get_by_text("Start 10 questions").click()
  a.wait_for_timeout(200);shot(8)
  for i in [1,2,0]:
   a.evaluate(f"d.quizView={i};save();render()");a.wait_for_timeout(280);shot(10+i)
  a.locator('.opt').nth(a.evaluate('question(200).right')).click()
  a.wait_for_timeout(250);shot(2)
  a.locator('[aria-label=Back]').click();a.locator('nav button').nth(3).click();a.get_by_text("Daily challenge").click()
  a.locator("#countBox").fill("10");a.get_by_text("Start 10 questions").click()
  a.evaluate('()=>{for(let i=0;i<10;i++){choose(0);next()}}');assert 'complete' in a.inner_text('h1')
  a.wait_for_function("navigator.serviceWorker.controller!==null")
  server.terminate();server.wait();a.reload();a.wait_for_selector('.hero')
  assert a.evaluate('d.goal===20 && d.scores[200]===1 && d.marks[200]===1')
  print('offline passed')
  assert a.evaluate("""()=>{
    go(5);level=0;openTopic(9);show(2,0);startQuiz(10)
    let prev=session.list.slice()
    for(let i=0;i<10;i++){choose((question(session.list[i]).right+1)%4);next()}
    if(!done||session.missed.length!==10||session.score!==0)return false
    askSize(3);startQuiz(20)
    if(new Set([...prev,...session.list]).size!==30)return false
    for(let i=0;i<20;i++){choose(question(session.list[i]).right);next()}
    if(!done||session.score!==20)return false
    go(5);level=3;openTopic(11);show(2,q);startQuiz(20)
    if(!session.list.every(n=>n>=1165&&n<=1199))return false
    go(1);askSize(1);startQuiz(20)
    if(session.list.length!==20)return false
    go(1);examEntry();document.querySelector('#examSize').value='10';examStart()
    if(exam.list.length!==10||exam.left!==600)return false
    closePanel();examEntry();finishExam()
    if(!app.innerText.includes('0 / 10'))return false
    go(0);return true
  }"""
  )
  b.close()
