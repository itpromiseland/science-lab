
const $=id=>document.getElementById(id),pi=Math.PI,tau=2*pi,rad=pi/180,J=.35,fmt=x=>(Math.abs(x)<.0005?0:x).toFixed(3).replace(/\.?0+$/,'')||'0'
function put(id,s){if($(id).textContent!==s)$(id).textContent=s}
let dual=false,battery,ac,open,held,manual,omega,phi,sgn,run,slow,yaw,drag,phase,last=performance.now()
let k,R,U,f,E,I,M,P,H,Q,cos
function calculate(){
 ac=!dual&&$('kind').value==='ac';k=1.2*+$('b').value;R=+$('r').value;U=+$('u').value
 cos=Math.cos(phi);if(Math.abs(cos)<1e-10)cos=0
 f=ac?cos:Math.abs(cos);E=k*omega*f
 I=battery?(E-U)/2:open?0:E/(R+2);M=-k*f*I;P=E*I;H=2*I*I;Q=battery?-U*I:R*I*I
}
function controls(){
 $('gen').className=dual?'':'on';$('both').className=dual?'on':''
 $('one').hidden=dual;$('two').hidden=!dual;$('volts').hidden=!battery;$('load').hidden=battery;$('hand').hidden=battery
 $('motor').className=battery?'on':'';$('lamp').className=battery?'':'on'
 $('step').hidden=dual||manual
 put('disconnect',open?'接通灯泡':'断开灯泡');put('play',run?'Ⅱ 暂停':'▶ 继续');$('slow').className=slow?'on':''
 put('reverse',manual?'恢复恒速':sgn===1?'反转转轴':'恢复正转')
 put('wo',$('w').value+' rad/s');put('ro',$('r').value+' Ω');put('bo',$('b').value+' T');put('uo',$('u').value+' V')
 put('ename',battery?'反电动势':'感应电动势')
 put('hint',battery?'观察启动后反电动势怎样限制电流，再切换到灯泡。':manual||dual?'松手后比较接通和断开灯泡时的减速快慢。':'固定转速，降低电阻，观察阻力矩。拖动转速滑块可恢复恒速。')
 calculate();draw()
}
function reset(){
 battery=dual;open=held=slow=manual=false;run=true;sgn=1;omega=dual?0:5;phi=phase=0;yaw=-.58
 $('w').value=5;$('r').value=10;$('b').value=.5;$('u').value=6;$('kind').value='ac';lesson();controls()
}
function mode(){dual=document.body.dataset.mode==='reverse';reset()}
$('gen').onclick=()=>location.href='../generator/';$('both').onclick=()=>location.href='../reversible/';
function connect(on){battery=on;open=held=false;controls()}
$('motor').onclick=()=>connect(true);$('lamp').onclick=()=>connect(false)
$('disconnect').onclick=()=>{open=!open;controls()}
$('reverse').onclick=()=>{if(!manual)sgn*=-1;manual=false;omega=sgn*+$('w').value;controls()}
$('w').oninput=()=>{manual=false;omega=sgn*+$('w').value;controls()}
for(let i of ['b','u','r','kind'])$(i).oninput=controls
$('play').onclick=()=>{run=!run;controls()};$('slow').onclick=()=>{slow=!slow;controls()}
$('view').onclick=()=>{yaw=-.58;controls()}
$('step').onclick=()=>{run=false;phi=(Math.round(phi/rad/15)+sgn)*15*rad;controls()}
function crank(){manual=held=run=true;controls()}
$('hand').onpointerdown=e=>{$('hand').setPointerCapture(e.pointerId);crank()}
$('hand').onlostpointercapture=()=>held=false
$('hand').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();crank()}}
$('hand').onkeyup=window.onblur=()=>held=false
$('scene').onpointerdown=e=>{drag=e.clientX;$('scene').setPointerCapture(e.pointerId)}
$('scene').onpointermove=e=>{if(drag!=null){yaw+=(e.clientX-drag)*.008;drag=e.clientX;draw()}}
$('scene').onlostpointercapture=()=>drag=null
function integrate(dt){
 for(let j=0;j<16;j++){calculate()
 if(dual||manual)omega+=((held?sgn*1.5:0)+M-.025*omega)/J*dt/16
 phi+=omega*dt/16
 }
 calculate();phase=(phase+dt*Math.sign(I)*.32)%1
}
function tick(now){let dt=Math.min(.05,(now-last)/1000)*(slow?.25:1);last=now;if(run){integrate(dt);draw()}requestAnimationFrame(tick)}
const g=$('scene').getContext('2d'),blue='#62dbff',gold='#ffcf56',pink='#ff829a',green='#60ebc0',white='#f1f8ff'
function line(p,q,col,w=3,arrow=false){let [x,y]=p,[u,v]=q;g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();if(arrow){let h=Math.atan2(v-y,u-x);g.beginPath();g.moveTo(u,v);for(let j of [-.48,.48])g.lineTo(u-12*Math.cos(h+j),v-12*Math.sin(h+j));g.fill()}}
function text(s,x,y,col=white,n=18){g.fillStyle=col;g.textAlign='center';g.font='bold '+n+'px system-ui';g.fillText(s,x,y)}
function dot(p,r,col){g.fillStyle=col;g.beginPath();g.arc(...p,r,0,tau);g.fill()}
function chain(path,col,w,flow=0,num=14){let len=0;for(let j=1;j<path.length;j++){let p=path[j-1],q=path[j];line(p,q,col,w);len+=Math.hypot(q[0]-p[0],q[1]-p[1])}
 if(!flow)return;let dist=0
 for(let j=1;j<path.length;j++){let [x,y]=path[j-1],[u,v]=path[j],l=Math.hypot(u-x,v-y)
 for(let z=((phase*flow*len-dist)%(len/num)+len/num)%(len/num);z<l;z+=len/num)dot([x+(u-x)*z/l,y+(v-y)*z/l],3.8,'#fff579')
 dist+=l}}
function scene(){
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,720,425)
 let sy=Math.sin(yaw),cy=Math.cos(yaw),s=Math.sin(phi)
 function pt(x,y,z){return [226+cy*x+sy*z,205-.93*y+.37*(cy*z-sy*x)]}
 text('旋转线圈',218,34,white,22)
 for(let y of [-71,0,71])if(k)line(pt(-139,y,0),pt(139,y,0),'#3990ab',2,true)
 for(let j of [-1,1]){let [x,y]=pt(j*167,0,0);g.fillStyle=j<0?'#c6506588':'#357ed888';g.fillRect(x-20,y-91,40,182);text(j<0?'N':'S',x,y+6)}
 line(pt(0,0,-145),pt(0,0,154),'#728fa7',8)
 const side=(j,z)=>pt(j*90*cos,j*90*s,z)
 let p=[side(1,110),side(1,-110),side(-1,-110),side(-1,110)]
 let winding=ac?1:cos<0?-1:1
 chain([pt(18*cos,18*s,128),...p,pt(-18*cos,-18*s,128)],'#f49c53',9,I?winding:0,16)
 for(let j of [-1,1]){let [x,y]=side(j,0);dot([x,y],6,gold);text(j===1?'A':'C',x+17,y-6,gold,21)
 if(Math.abs(I*k)>1e-7)line([x,y],[x,y+Math.sign(I*winding)*j*54],pink,4,true)}
 text('拖动换视角　·　红色为安培力',224,391,pink,17)
 line([438,55],[438,365],'#456079',1)
 text(battery?'电池供电':ac?'滑环取电':'换向器取电',578,34,white,21)
 let path=[[504,280],[480,280],[480,115],[536,115],[562,115],[608,115],[671,115],[671,280],[645,280]]
 if(ac)path.push([650,344],[575,344],[575,325]);if(open){chain(path.slice(0,3),'#b2c8df',4);chain([[480,115],[510,91]],gold,4);chain(path.slice(3),'#b2c8df',4)}else chain(path,'#80a3c6',4,I?1:0,14)
 if(battery){g.fillStyle='#284b6b';g.fillRect(533,90,87,50);text('+   −',576,122,gold,25)}
 else{let bright=Math.min(1,Math.sqrt(Q/3));g.shadowBlur=bright*46;g.shadowColor='#ffcf49';dot([576,115],32,'#42576d');dot([576,115],29,'rgba(255,213,65,'+bright+')');g.shadowBlur=0;chain([[556,122],[566,110],[576,122],[586,110],[596,122]],white,3)}
 text(battery?U+' V':open?'开路':fmt(R)+' Ω',576,177)
 text(!I?'无电流':I>0?'I  →':'←  I',576,211,gold,20)
 g.fillStyle='#a7bfcb';g.fillRect(498,271,ac?26:20,18);g.fillRect(ac?645:631,271,ac?10:24,18)
 g.lineWidth=12
 for(let j=0;j<2;j++){g.strokeStyle=j?'#d28152':'#ffc173';g.beginPath();g.arc(575,280,ac?45+j*11:51,ac?0:-phi-pi/2+j*pi+.04,ac?tau:-phi+pi/2+j*pi-.04);g.stroke()}
 line([575,280],[575+32*cos,280-32*s],green,4,true)
 if(ac){dot([575,336],6,'#08192b');line([575,325],[575,344],'#a7bfcb',4)}text('转轴',575,310,white,15)
 text(battery?'电源与线圈':open?'有电压？看下方读数':'灯泡亮度随功率变化',575,391,green,17)
}
function graph(){
 let c=$('chart'),h=c.getContext('2d'),W=c.clientWidth,D=W<550?180:155
 if(c.width!==W*2||c.height!==D*2){c.width=W*2;c.height=D*2}
 h.setTransform(2,0,0,2,0,0);h.clearRect(0,0,W,D)
 let max=Math.max(1,k*Math.abs(omega)),x=t=>44+(W-68)*t/tau,y=v=>D/2-9-v/max*(D/2-32),angle=(phi%tau+tau)%tau
 h.font='13px system-ui';h.textAlign='center';h.fillStyle='#4c6885';h.strokeStyle='#dbe4ef';h.lineWidth=1
 for(let j=0;j<=4;j++){let u=x(j*pi/2);h.beginPath();h.moveTo(u,14);h.lineTo(u,D-28);h.stroke();h.fillText(90*j+'°',u,D-7)}
 for(let v of [-max,0,max]){h.beginPath();h.moveTo(44,y(v));h.lineTo(W-24,y(v));h.stroke();h.fillText(+v.toFixed(1),20,y(v)+4)}
 h.fillText('V',20,12)
 for(let dc of [true,false]){h.lineWidth=dc!==ac?3:1.5;h.strokeStyle=dc?'#ce7315':'#1479c1';h.setLineDash(dc!==ac?[]:[4,4]);h.beginPath()
 for(let j=0;j<=360;j++){let u=j*rad;h.lineTo(x(u),y(k*omega*(dc?Math.abs(Math.cos(u)):Math.cos(u))))}h.stroke()}
 h.setLineDash([]);h.fillStyle='#102f50';h.beginPath();h.arc(x(angle),y(E),5,0,tau);h.fill()
 put('angle',Math.round(angle/rad)+'° · '+fmt(E)+' V')
}
function draw(){
 if(dual){
 put('driveState',battery?(I>0?'回充 · 转子向电池送电':'电动 · 电池接入'):open?'开路 · 惯性滑行':'发电 · 灯泡接入')
 put('speedLive',fmt(omega)+' rad/s')
 put('joules',fmt(J*omega**2/2)+' J')
 put('togglePort',battery?'切到灯泡发电 →':'重新接电池启动 →')
 }
 scene();graph()
 let back=battery&&I>0,number=(id,v,unit)=>put(id,fmt(v)+' '+unit)
 number('emf',E,'V');number('amps',I,'A');number('torque',M,'N·m');number('rpm',omega,'rad/s');number('loss',H,'W');number('energy',J*omega**2/2,'J')
 function power(id,name,val){let item=$(id),s=name+'<strong>'+fmt(val)+' W</strong>';if(item.innerHTML!==s)item.innerHTML=s}
 power('p1',battery?(back?'机械转换输入':'机械转换输出'):'机械转换输入',Math.abs(P));power('p2',battery?(back?'回充功率':'电源输入'):'灯泡功率',Math.abs(Q))
 put('flow',battery?(back?'转子带动线圈发电，向理想电源回充。':I===0?'反电动势等于电源电压，瞬时电流为零。':'电源输入 → 机械转换输出 ＋ 线圈发热'):open?'开路时仍可产生感应电动势，电流和电磁阻力矩为零。':!E?'此刻电动势为零，灯泡没有电流。':'机械转换输入 → 灯泡发光发热 ＋ 线圈发热')
 $('read').innerHTML=(battery?'U − E = '+fmt(U-E)+' V':open?'开路电压 '+fmt(E)+' V':'灯泡两端电压 '+fmt(I*R)+' V')+'<br>电磁力矩大小 <b>'+fmt(Math.abs(M))+' N·m</b><br>'+(Math.abs(M)<1e-7?'此刻电磁力矩为零':M*omega<0?'力矩阻碍转动':!omega?'力矩使转子启动':'力矩推动转子')
}
function focusLab(){$('lab').scrollIntoView({block:'start'})}
function sample(){reset();run=false;controls();focusLab()}
function transfer(){reset();focusLab()}
function lesson(){
 put('chartHint','蓝线为交流，橙线为脉动直流。实线表示当前取电方式，黑点是当前值。曲线按此刻转速推算一整圈，正转时两条曲线在正半周重合。')
 $('explain').innerHTML=dual?`<small>实验二 · 保留转速切换</small><h2>断开电池，灯泡为什么还能亮？</h2>
 <p>① 接电池启动，观察反电动势。线圈运动时也在切割磁感线，沿电源供电方向的电流为 (U − E)/r。转速越高，反电动势的峰值越大。</p>
 <p>② 等转子转起来，点「接灯泡」。转角和转速保持连续，端口电流改为向外输出。转子的动能转化为电能，安培力产生阻力矩。</p>
 <p>③ 试试断开灯泡，再接通。开路时只剩机械阻尼。还可以手摇发电，再切回电池。</p>
 <div class=box>两种接法都用分裂环。电源视为允许回充的理想电源，若某一瞬间 E 大于 U，电流会反向。切换时没有电池与灯泡并联的阶段。</div>`:`<small>实验一 · 外力带动线圈</small><h2>转得越快，灯泡为什么越亮？</h2>
 <p>① 先在恒速模式下调整角速度。感应电动势峰值为 NBSω。转速加倍，峰值加倍，同一电阻上的平均功率变为四倍。</p>
 <p>② 点「断开灯泡」。电压表仍会变化，但没有电流，也就没有电磁阻力矩。再接通灯泡，减小电阻，看看需要多大的力矩维持相同的转速。</p>
 <p>③ 切换取电方式。两个滑环各自固定连接线圈的一端，输出交流。分裂环每半圈交换接线，外电路得到方向不变、大小变化的脉动直流。</p>
 <div class=box>按住手摇按钮时施加恒定驱动力矩，松开后靠惯性滑行。相同条件下，接通灯泡后转子会更快慢下来。</div>`
 $('case').innerHTML=dual?`<small>例题 · 反电动势</small><h2>电池没变，为什么电流变小了？</h2><p>电源电压 6 V，内阻仅计线圈的 2 Ω。转子静止在 0° 时，E = 0，启动电流大小为 6 ÷ 2 = 3 A。</p><p>若某时刻转速为 5 rad/s，线圈又到 0°，反电动势为 0.6 × 5 = 3 V，供电电流为 (6 − 3) ÷ 2 = 1.5 A。</p><p>电源输入 9 W，机械转换输出 4.5 W，线圈发热 4.5 W。仪表显示 −1.5 A，负号表示电流流入机器左端。</p><button class=on onclick="sample()">载入静止起点</button> <button onclick="sample();omega=5;controls()">对照 5 rad/s</button>`:`<small>例题 · 机械能去了哪里？</small><h2>灯泡得到多少电功率？</h2>
 <p>线圈转到 0°，磁感应强度为 0.50 T，角速度为 5 rad/s。灯泡电阻 10 Ω，线圈内阻 2 Ω。</p>
 <p>① E = 60 × 0.50 × 0.020 × 5 = 3 V。</p><p>② I = 3 ÷ (10 + 2) = 0.25 A。</p>
 <p>③ 灯泡功率 I²R = 0.625 W。线圈发热功率 I²r = 0.125 W。两项相加正好是机械转换功率 EI = 0.75 W。</p>
 <p>④ 电磁阻力矩大小为 0.75 ÷ 5 = 0.15 N·m。以上都是这一瞬间的值。</p>
 <button class=on onclick="sample()">载入例题并暂停</button> <button onclick="location.href='../reversible/';focusLab()">下一步 · 互换实验 →</button>`
}
let qs=[['线圈在磁场中转动，灯泡断开，哪项一定为零？','电动势','电流',1,'开路没有持续电流，磁通量变化仍可产生电动势。'],['恒速发电时，减小负载电阻，电磁阻力矩峰值怎样变化？','变大','变小',0,'同转速下电动势峰值不变，电流峰值增大。'],['分裂环发电机输出什么？','大小恒定的直流','脉动直流',1,'每半圈交换一次线圈接线，改变输出极性关系，电压仍随角度变化。'],['从电池切换到灯泡后，灯泡所需能量从哪里来？','转子动能','永久磁铁',0,'没有继续手摇时，转子动能减少，供给电路并克服阻尼。'],['在同一角度，电动机的反电动势从 2 V 升至 4 V，供电 6 V，线圈 2 Ω，供电电流如何变化？','从 2 A 减至 1 A','从 1 A 增至 2 A',0,'沿供电方向的电流为 (U − E)/r。']]
qs= document.body.dataset.mode==="reverse"?qs.slice(3):qs.slice(0,3);qs.forEach(([q,a,b,k,h],i)=>{let d=document.createElement('div');d.innerHTML='<b>'+(i+1)+'　'+q+'</b><br><button>'+a+'</button><button>'+b+'</button><p aria-live="polite"></p>';d.querySelectorAll('button').forEach((e,j)=>e.onclick=()=>d.querySelector('p').textContent=(j===k?'答对了。':'再想想。')+h);$('quiz').append(d)})
mode();requestAnimationFrame(tick)
