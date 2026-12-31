from playwright.sync_api import sync_playwright
import os,pathlib
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu','--single-process','--no-zygote'])
 a=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 errors=[]
 a.on("pageerror",lambda e:errors.append(str(e)))
 a.on("dialog",lambda e:e.accept())
 a.goto(pathlib.Path('web/index.html').resolve().as_uri())
 a.set_default_timeout(2500)
 def shot(n):
  a.evaluate('document.fonts.ready.then(()=>true)')
  a.screenshot(path='/tmp/studio'+n+'.png')
 def js(x):return a.evaluate(x)
 assert js("d.quizView===2")
 for size in [10,15,8]:
  js("go(5);level=0;visit(2);show(2,0)")
  for invalid in ['','0','-1','1.5','101']:
   a.locator('#countBox').fill(invalid)
   assert a.locator('#startSet').is_disabled()
  a.locator('#countBox').fill(str(size))
  a.wait_for_timeout(250);shot('setup')
  a.locator('#startSet').click()
  a.wait_for_timeout(260);shot("round"+str(size))
  assert js('session.list.length')==size
  js("()=>{let len=session.list.length;for(let i=0;i<len;i++){if(i!==len-1)choose((question(session.list[i]).right+(i===0?1:0))%4);next()}}")
  assert js("done && session.missed.length===1 && session.skips.length===1 && session.points===session.list.length-2")
  a.wait_for_timeout(300);shot('score')
  assert 'Your answer' in a.locator('.correction').first.inner_text()
  assert 'Correct answer' in a.locator('.correction').first.inner_text()
  print('passed',size)
 a.reload()
 js("go(1)")
 a.get_by_text("Quiz history",exact=False).first.click()
 a.locator('.item').first.click()
 a.wait_for_timeout(300);shot('review')
 a.get_by_text('Retry mistakes').first.click()
 assert js('session.list.length===1 && session.list[0]===d.rounds[0].list[0]')
 js('choose(question(session.list[0]).right);next()')
 assert js('session.points===1 && !wrong().includes(session.list[0])')
 js('go(1);examEntry()')
 a.locator('#examSize').fill('15')
 a.get_by_text('Start exam').click()
 assert js('exam.list.length===15&&exam.left===900')
 js('finishExam()')
 assert not errors,errors
 print("retake, reload and exam passed")
