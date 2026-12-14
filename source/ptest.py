import sys
from playwright.sync_api import sync_playwright
OUT='/tmp/claude-0/-home-claude/ed5f1e33-3889-5641-93c5-c8e9efc95c84/scratchpad/v7/pshots/'
import os; os.makedirs(OUT,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1280,'height':1500})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('http://localhost:8765/test.html');pg.wait_for_timeout(1500)
    def svgpt(x,y):
        r=pg.evaluate("(()=>{const r=document.querySelector('#stage svg').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()");return r[0]+x*r[2]/1000,r[1]+y*r[3]/560
    def drag(a,b,steps=8):
        x0,y0=svgpt(*a);x1,y1=svgpt(*b);pg.mouse.move(x0,y0);pg.mouse.down();pg.mouse.move(x1,y1,steps=steps);pg.mouse.up();pg.wait_for_timeout(400)
    def msg(): return pg.inner_text('#msg')
    def passed(): return pg.evaluate('window.__lesson.passed()')
    # gating: try seeking past
    pg.evaluate("document.getElementById('v').currentTime=150");pg.wait_for_timeout(1200)
    print('after skip-ahead time',pg.evaluate("document.getElementById('v').currentTime"))
    pg.evaluate("document.getElementById('v').currentTime=70");pg.evaluate("document.getElementById('v').play()");pg.wait_for_timeout(3500)
    print('lab visible',pg.is_visible('#lab'),pg.inner_text('#lt'))
    # lab1
    drag((104,470),(100,300));print('wrong:',msg())
    m=pg.evaluate("(()=>{const m=rmid('e1');return [30+48*m[0],370-40*m[1]]})()");print('mid',m)
    for i in range(3): drag((40+i*160+64,470),(m[0],m[1]));print(msg())
    pg.screenshot(path=OUT+'lab1.png');print('passed',passed(),'cont',pg.is_visible('#cont'))
    pg.click('#cont');pg.wait_for_timeout(500);print('lab hidden',not pg.is_visible('#lab'))
    # lab2
    pg.evaluate("window.__lesson.open(1,true)");pg.wait_for_timeout(500)
    PX=lambda c:80+c*30;PY=lambda d:420-(d-10)*(300/21)
    drag((PX(6),PY(15.9)),(790,250));print('X2 ->bin:',msg())
    drag((PX(12),PY(29)),(790,250));print(msg())
    drag((PX(5),PY(19)),(790,250));print(msg());pg.screenshot(path=OUT+'lab2.png');print('passed',passed())
    # lab3
    pg.evaluate("window.__lesson.open(2,true)");pg.wait_for_timeout(500)
    drag((200,120),(300+130,70+50));print('e0 X1:',msg())
    for i,e in enumerate(['e0','e1','e2']):
        y=70+i*150;drag((200,y+50),(300+300+130,y+50));print(msg())
    pg.screenshot(path=OUT+'lab3.png');print('passed',passed())
    # lab4
    pg.evaluate("window.__lesson.open(3,true)");pg.wait_for_timeout(500)
    drag((660,420),(765,125));print('14.2:',msg());drag((610+50,420),(765,125));print('15.9:',msg())
    pg.screenshot(path=OUT+'lab4a.png')
    # stage2 chips at home 600+i*88,490 order 48.1,32.2,33.9,49.0
    drag((600+0*88+40,490),(765,265));print('48.1:',msg());drag((600+2*88+40,490),(765,265));print('33.9:',msg())
    pg.screenshot(path=OUT+'lab4b.png');print('passed',passed())
    # lab5
    pg.evaluate("window.__lesson.open(4,true)");pg.wait_for_timeout(500)
    ms=pg.evaluate("['e0','e1','e2'].map(e=>{const m=rmid(e);return [30+48*m[0],370-40*m[1]]})")
    for mm in ms: drag((40+160+64,480),(mm[0],mm[1]))
    print(msg());pg.screenshot(path=OUT+'lab5.png');pg.click('.labextra');print(msg(),'passed',passed())
    print('errors',errs);b.close()
