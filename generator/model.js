
function installMotor(){
const cyan=blue
const canvas=$('machine'),ctx=canvas.getContext('2d'),P=(x,y,z)=>new THREE.Vector3(x,y,z),axisX=P(1,0,0),axisY=P(0,1,0)
let yaw=-.74,tilt=.54,drag=null,explode=false,labels=true,magnets=true,phase=0,previous=0,visible=true
new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(canvas)
window.camera3=(y,p)=>{yaw=y;tilt=p}
function assemble(){explode=false;$('parts').textContent='拆开零件'}
function setPort(left){assemble();if(dual)connect(left);else{$('kind').value=left?'ac':'dc';controls()}}
$('first3').onclick=()=>setPort(true)
$('second3').onclick=()=>setPort(false)
$('cut3').onclick=()=>{assemble();$('disconnect').click()}
$('pause3').onclick=()=>{if(explode){assemble();run=false}$('play').click()}
$('slow3').onclick=()=>$('slow').click()
$('slider3').oninput=e=>{assemble();run=false;phi=+e.target.value*rad;controls()}
$('parts').onclick=()=>{if(explode)assemble();else{run=false;controls();explode=true;labels=magnets=true;camera3(-.85,.42);$('parts').textContent='重新组装'}}
$('tags').onclick=()=>labels=!labels
$('hideMag').onclick=()=>magnets=!magnets
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;tilt=Math.max(-pi/2,Math.min(pi/2,tilt+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY]}
function render(time){
requestAnimationFrame(render)
let dt=Math.min(.05,(time-previous)/1000);previous=time
if(!visible)return
let running=run,comm=!ac,a=phi,C=cos,S=Math.sin(phi),mag=1,pol=1,B=k,sign=-Math.sign(I)*(comm&&C<0?-1:1)
if(running&&explode)assemble()
let w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
if(!w||!h)return
if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
const scale=Math.min((w-32)/(explode?12.7:9.9),(h-42)/(explode?11:9.5)),off=explode?1.45:0
const proj=v=>{let q=v.clone().sub(P(0,-.36,.66+off*.6)).applyAxisAngle(axisY,yaw).applyAxisAngle(axisX,tilt);return [w/2+q.x*scale,h/2-q.y*scale,q.z]}
let queue=[],notes=[]
function line(p,q,col,width=3,arrow=false,front=0){
let [x,y,z]=proj(p),[u,v,r]=proj(q)
queue.push([(z+r)/2+front,()=>{ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
if(arrow){let ang=Math.atan2(v-y,u-x);if(Math.hypot(u-x,v-y)<5){ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillText(r>z?'⊙':'⊗',x,y+6);return}ctx.beginPath();ctx.moveTo(u,v);for(let j of [-.45,.45])ctx.lineTo(u-12*Math.cos(ang+j),v-12*Math.sin(ang+j));ctx.fill()}}])
}
function pipe(path,color,width){for(let j=1;j<path.length;j++){let p=path[j-1],q=path[j],n=Math.ceil(p.distanceTo(q)*5);for(let k=0;k<n;k++){let x=p.clone().lerp(q,k/n),y=p.clone().lerp(q,(k+1)/n);line(x,y,color,width);if(width>5)line(x,y,'#ffffff40',width*.34)}}}
function block(pos,x,y,z,color){
let pts=Array.from({length:8},(_,j)=>proj(pos.clone().add(P((j&1?1:-1)*x/2,(j&2?1:-1)*y/2,(j&4?1:-1)*z/2))))
for(let face of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){
let vs=face.map(k=>pts[k]);queue.push([vs.reduce((n,p)=>n+p[2],0)/4,()=>{ctx.fillStyle=color;ctx.strokeStyle='#ffffff40';ctx.lineWidth=1;ctx.beginPath();for(let p of vs)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();ctx.stroke()}])}}
function note(p,str,color=white,dx=0,dy=0,always=false){if(!labels&&!always)return;let [x,y]=proj(p);notes.push({x,y,str,color,dx,dy})}
let gap=comm&&C===0,live=I&&!explode,coil=(j,z,r=1.48)=>P(j*C*r,j*S*r,z),ringZ=j=>3.05+off+(comm?0:j*.27),ring=(z,theta)=>P(.59*Math.cos(theta),.59*Math.sin(theta),z)
pipe([P(0,0,-1.94),P(0,0,3.68+off)],'#6e879f',scale*.15)
let backA=coil(1,-2.15),backC=coil(-1,-2.15),frontA=coil(1,1.87),frontC=coil(-1,1.87)
const lead=j=>[coil(j,ringZ(j),.59),coil(j,ringZ(j),.35),coil(j,1.87+off,.35),coil(j,1.87+off,1.48)]
let loop=[frontC,backC,backA,frontA]
pipe(loop,'#f49847',Math.max(6,.17*scale))
note(backA.clone().lerp(backC,.5),'矩形线圈','#ffd299',0,-26)
let batteryZ=3.15+off*1.3,by=-2.9
block(P(0,by,batteryZ),2.04,.65,.66,'#27517c')
if(battery)note(P(0,by,batteryZ),'电池',white,0,0)
else{
 let [x,y,z]=proj(P(0,by-.04,batteryZ)),brightness=live?Math.min(1,Math.sqrt(Q/3)):0
 queue.push([z+.6,()=>{ctx.save();ctx.beginPath();ctx.arc(x,y,scale*.43,0,tau);ctx.fillStyle='#405567';ctx.fill();ctx.fillStyle='rgba(255,212,68,'+brightness+')';ctx.shadowColor='#ffbe24';ctx.shadowBlur=brightness*40;ctx.fill();ctx.strokeStyle='#ffe199';ctx.lineWidth=1.6;ctx.stroke();ctx.beginPath();for(let j of [-1,1]){ctx.moveTo(x+j*scale*.2,y-scale*.2);ctx.lineTo(x-j*scale*.2,y+scale*.2)}ctx.stroke();ctx.restore()}])
 note(P(0,by,batteryZ),'灯泡',white,0,scale*.43+15)
}
let branches={}
for(let j of [-1,1]){
let side=comm?(C<0?-j:j):j,z=ringZ(j),start=a+(j<0?pi:0),color=j>0?'#ffbd66':'#dd7e50'
let path=Array.from({length:65},(_,k)=>ring(z,start+(k/64-.5)*(comm?pi-.046:2*pi)))
pipe(path,color,scale*.21)
pipe(lead(j),'#e8904e',scale*.115)
let bx=side*(1.03+off*.65),wireColor=side*pol<0?'#ff6b74':'#6bafff'
block(P(bx,0,z),.68,.32,.32,'#8fa7bf')
let wire=[P(side*1.02,by,batteryZ),P(side*(2.18+off*.65),by,batteryZ),P(side*(2.18+off*.65),0,z),P(bx,0,z)]
if(open&&side===-1){
let t=wire[1].clone().lerp(wire[2],.33),u=wire[1].clone().lerp(wire[2],.61)
pipe([wire[0],wire[1],t,t.clone().add(P(-.6,.55,0))],wireColor,5);pipe([u,wire[2],wire[3]],wireColor,5);note(t,'开路',white,-20,13,true)
}else pipe(wire,wireColor,5)
if(battery)note(wire[0],side*pol<0?'＋':'−',side*pol<0?'#ff9898':'#b9e3ff',0,0,true)
note(P(bx,0,z),side<0?'左电刷':'右电刷',white,side*20,-24)
let contact=side>0?0:pi,delta=Math.atan2(Math.sin(start-contact),Math.cos(start-contact))
branches[j]=wire.concat(Array.from({length:21},(_,k)=>ring(z,contact+delta*k/20)),lead(j))
let p=coil(j,-.25);note(p,j>0?'A 边':'C 边','#ffd05b',j*20,-14,true)
if(live&&B)line(p,p.clone().add(P(0,j*mag*sign*1.24,0)),'#ff5065',4,true,9)
if(magnets){let pos=P(j*(2.48+off*.65),0,-.15);block(pos,.61,3.55,4.48,j*mag<0?'#e7475b50':'#338bee58');note(pos,j*mag<0?'N':'S',white,0,0,true)}
}
if(B&&!explode)for(let z of [-1.7,.8])line(P(-2.18*mag,0,z),P(2.18*mag,0,z),cyan,2,true,-8)
note(P(0,0,3.6+off),comm?'换向器':'滑环','#ffc47e',0,25)
if(explode)note(P(0,0,-1.94),'转轴')
if(live){
phase+=dt*(slow?.25:1)*2.1
let circuit=branches[-sign].concat(sign>0?loop:loop.slice().reverse(),branches[sign].slice().reverse()),distance=0
if(!battery)circuit.push(circuit[0]);for(let i=1;i<circuit.length;i++){let p=circuit[i-1],q=circuit[i],len=p.distanceTo(q)
for(let k=(phase-distance%1.02+1020)%1.02;k<len;k+=1.02){let [x,y,z]=proj(p.clone().lerp(q,k/len));queue.push([z+.28,()=>{ctx.beginPath();ctx.arc(x,y,3.3,0,pi*2);ctx.fillStyle='#fff76c';ctx.shadowColor='#ffe04a';ctx.shadowBlur=7;ctx.fill();ctx.shadowBlur=0}])}distance+=len}
}
queue.sort((p,q)=>p[0]-q[0]).forEach(o=>o[1]())
ctx.textAlign='center';ctx.font='bold '+(w<500?12:14)+'px system-ui'
let used=[]
for(let {x,y,str,color,dx,dy} of notes){
let half=ctx.measureText(str).width/2+5,u=Math.max(half+2,Math.min(w-half-2,x+dx)),v=Math.max(13,Math.min(h-13,y+dy))
for(let i=0;i<12&&used.some(([p,q,d])=>Math.abs(p-u)<d+half&&Math.abs(q-v)<22);i++)v=13+((v+12)%(h-26))
used.push([u,v,half]);ctx.lineWidth=1;ctx.strokeStyle='#ffffff90';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.fillStyle='#08182bdd';ctx.fillRect(u-half,v-10,2*half,20);ctx.fillStyle=color;ctx.fillText(str,u,v+5)}
function put(id,t){if($(id).textContent!==t)$(id).textContent=t}
let deg=a===2*pi?360:Math.round(((a/rad)%360+360)%360)
$('slider3').value=deg;put('angle3',deg+'°');put('pause3',running?'Ⅱ 暂停':'▶ 继续');$('slow3').className=slow?'on':''
put('tags',labels?'隐藏标注':'显示标注');put('hideMag',magnets?'隐藏磁铁':'显示磁铁')
let from=sign>0?'C':'A',to=sign>0?'A':'C'
let incoming=I>0?'右':'左',outgoing=I>0?'左':'右'
put('state3',dual?'08 · 保留转速切换接线':'07 · 切换取电方式')
put('first3',dual?'接电池':'双滑环 · 交流');put('second3',dual?'接灯泡':'分裂环 · 直流')
$('first3').className=(dual?battery:ac)?'on':'';$('second3').className=(dual?battery:ac)?'':'on'
$('cut3').hidden=battery;put('cut3',open?'接通灯泡':'断开灯泡')
put('wirePath',explode?'拆解中 · 暂停路径演示':open?'开路，电刷之间没有持续电流。':!I?'此刻没有电流。':incoming+'电刷 → '+from+(comm?' 片':' 环')+' → '+from+' 边 → 后方短边 → '+to+' 边 → '+to+(comm?' 片':' 环')+' → '+outgoing+'电刷 → '+(battery?'电池':'灯泡')+' → '+incoming+'电刷')
put('contact3',explode?'重新组装后可继续观察。':live?'A 边电流'+(sign>0?'从后往前，正面看是 ⊙。':'从前往后，正面看是 ⊗。'):'')
put('power3',explode?'':(battery?'电池端':'灯泡端')+' · '+fmt(Q)+' W　'+(M*omega<0?'电磁力矩阻碍转动':M?'电磁力矩驱动转子':'电磁力矩为零'))
}
requestAnimationFrame(render)
}
if(window.THREE)installMotor()
