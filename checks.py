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
 print(js('''()=>{let fail=[];go(4);for(let i=0;i<basics.length+incidents.length;i++){
 startLab(i);fillCmd('this-is-invalid');execute();if(step!==0)fail.push(i);
 for(let cmd of steps){fillCmd(cmd);execute()}
 if(!d.labs[i])fail.push([i,trace])}
 if(fail.length)throw Error(JSON.stringify(fail));return Object.keys(d.labs).length}'''))
 shot('shell')
 assert js("""()=>{for(let i=0;i<300;i++){let [title,q,b,solution]=drillSpec(i);if(!q||!solution||b.length!==3)return false}openDrill(29);document.querySelector("#solution").value="invalid";gradeDrill();if(d.units[29])return false;document.querySelector("#solution").value=drillSpec(29)[3];gradeDrill();return d.units[29]===1}""")
 import ipaddress,re
 for j,(_,prompt,blocks,solution,*_) in enumerate(js("Array.from({length:300},(_,n)=>drillSpec(n))")):
  if j<100:
   mode=solution.split()[1]
   assert re.fullmatch('[0-7]{3}',mode)
   for (_,bits),digit in zip(blocks,mode):
    assert bits==''.join(c if int(digit)&m else '-' for c,m in zip('rwx',[4,2,1]))
  elif j<200:
   net=ipaddress.ip_interface(re.search(r'192[.]0[.]2[.]\d+/\d+',prompt).group()).network
   assert solution==f'{net.network_address} {net.broadcast_address}'
  else:
   size,free,growth=[int(v.split()[0]) for k,v in blocks]
   assert solution==f'{size+growth} {free-growth}'
 print("300 exercises independently verified")
 js("openDrill(0)")
 a.wait_for_timeout(300)
 shot("drill")
 js('go(0);openPanel("interview");reveal=true;render()')
 a.wait_for_timeout(300)
 shot('interview')
 js('go(1);examEntry()')
 a.locator('#paper').select_option('99')
 a.locator('#negative').check()
 a.get_by_text('Start exam').click()
 js('exam.picks[0]=question(exam.list[0]).right;exam.picks[1]=(question(exam.list[1]).right+1)%4;exam.flag[2]=true;closePanel();examEntry()')
 assert js('exam.id===99&&exam.flag[2]&&exam.left>1190')
 shot('exam')
 js('finishExam()')
 assert js('exam.score===0.75')
 js('closePanel();go(5);openTopic(2);show(0,0)')
 a.locator("summary").first.click()
 a.locator('textarea').first.fill('<img src=x onerror=alert(2)>')
 js('go(3);openPanel("notes"); window.NativePrep={copyText(){}};backup();d.memo={};restore()')
 assert js('d.memo[2].startsWith("<img")&&!document.querySelector("img[src=x]")')
 js('go(3)')
 shot('progress')
 print(js('''()=>{let bad=[];for(let i=0;i<60;i++){if(!icons[topics[i].icon]||topics[i].items.some(x=>x.length!=2))bad.push(i);t=i;q=0;mode=0;lesson();mode=1;lesson();mode=2;lesson()}return bad}'''))
 js("go(5);openTopic(2);show(0,0)")
 a.locator("[data-index]").first.click();js("go(2)")
 assert js("d.highlights[20]===1")
 js("go(3);openPanel('notes')")
 a.pdf(path="/tmp/notes.pdf")
 assert js("""()=>{go(0);visit(2);completeLesson();return d.read[20]===1&&d.lesson[2]===1&&d.activity[day()].learn}""")
 js("go(0);openPanel('focus');toggleClock();toggleClock();resetClock(true)")
 assert js('d.focusLeft===300')
 js("closePanel();go(5);level=0;visit(2);show(2,0);d.timed=true;d.penalty=true;d.explainNow=false;startQuiz(10);choose(question(session.list[0]).right)")
 assert not a.locator('.opt.ok').count()
 js("next();choose((question(session.list[1]).right+1)%4);next();next();session.deadline=Date.now()-100")
 a.wait_for_function('done')
 assert js('session.points===0.75&&session.skips.length===8&&session.missed.length===1')
 js("go(5);visit(2);show(2,0);filterMode='new';quizLevel=4;startQuiz(20)")
 assert js('session.list.length===20&&session.list.every(n=>n>=280&&n<=299)')
 js("go(5);visit(2);show(2,0);filterMode='mistakes';startQuiz(20)")
 assert js('session.list.length===1&&d.scores[session.list[0]]===0')
 assert js("cases.length===60&&cases.every(x=>x.length===3)&&topics.every((a,i)=>{t=i;return a.items.every((item,j)=>{d.lesson[i]=j;return !miniLesson(a).includes('undefined')})})")
 print('600 lesson views, timers, scoring, filters, focus and progress passed')
 js("go(5);level=0;d.timed=false;d.penalty=false;d.explainNow=true;visit(2);show(2,0);filterMode='all';quizLevel=0;startQuiz(10)")
 for w,h in [(320,640),(390,844),(412,915)]:
  a.set_viewport_size({"width":w,"height":h})
  for l in [False,True]:
   js('d.leftHand='+str(l).lower()+';render()')
   assert js("""()=>{let keys=[...document.querySelectorAll('.key,.padNext')];return keys.length===5&&keys.every(k=>{let r=k.getBoundingClientRect();return r.height>=44 && r.top>=innerHeight*.60 && r.bottom<=innerHeight+1 && r.left>=0 && r.right<=innerWidth+1})}""")
 a.locator('.key').nth(1).click()
 assert js('answer===1')
 a.locator('.padNext').click()
 assert js('session.at===1&&answer===-1')
 print('Thumb pad passed')
 assert not errors,errors
 print('verified')
