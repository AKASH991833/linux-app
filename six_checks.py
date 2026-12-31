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
 assert js("plates.length===60&&plates.every(s=>s.length===7)")
 js("openPanel('diagrams')")
 for i in [4,10,5,2,13,15,47]:
  js(f"artIndex={i};render()")
  a.wait_for_timeout(250)
  shot("fig"+str(i))
 for w in [320,390]:
  a.set_viewport_size({'width':w,'height':844})
  bad=js("""()=>{let bad=[];for(let i=0;i<60;i++){
   artIndex=i;render();if(document.body.scrollWidth>innerWidth||document.querySelectorAll('.sketch g').length!==4)bad.push(i)
   document.querySelectorAll('.sketch g').forEach(g=>{let r=g.querySelector('text').getBBox(),b=g.querySelector('path').getBBox();if(r.x<40||r.x+r.width>b.width+1)bad.push([i,r.x,r.width,b.width])})}return bad}""")
  print('labels',w,bad[:15])
  assert not bad
 js('go(4);startLab(-1)')
 assert js("""()=>{command('echo red > log');command('echo blue >> log');return command('sort log')==='blue\\nred'&&command('wc -l log')==='2 log'&&command('grep red log')==='red'}""")
 for i in range(5):
  js(f"startLab({i+20});fillCmd('wrong');execute()")
  assert js('step===0')
  js("for(const line of steps){fillCmd(line);execute()}")
  assert js('step===steps.length&&d.fixes[lab-20]===1')
  if i==0:a.wait_for_timeout(400);shot("repair")
 js('go(1);openPanel("interview");window.NativePrep={dictate(l){speechResult("The kernel manages hardware and the shell interprets commands.")}};dictate();reveal=true;render();checkedAnswer()')
 assert js("d.checked[0]===1&&d.responses[0].includes('kernel')")
 a.wait_for_timeout(420);shot("voice")
 js('go(1);startCards(2);for(let i=0;i<4;i++){deck.i=0;flipped=true;rate(true)}')
 assert js("d.due[deck.list[0]].at>Date.now()+14*86400000")
 js("go(1);openPanel('calendar')")
 assert js('scheduled(15).length===1')
 shot("calendar")
 js('selectedDate=15;dateDeck();flipped=true;rate(false);go(1);openPanel("calendar")')
 assert js('scheduled(0).length===1')
 js("go(0);openPanel('readiness')")
 a.wait_for_timeout(400);shot("ready")
 assert js('progressSix().xp===210&&progressSix().score>=15')
 assert not errors,errors
 print('60 diagrams, free terminal, five repairs, voice callback, revision and XP passed')
