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
 a.locator('textarea').fill('<img src=x onerror=alert(2)>')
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
 assert not errors,errors
 print('verified')
