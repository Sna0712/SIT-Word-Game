const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function wheel(canvas,list){
 const ctx=canvas.getContext('2d'),n=list.length,step=2*Math.PI/(n||1)
 ctx.translate(900,900)
 if(!n){ctx.fillStyle='#39345c';ctx.fillRect(-900,-900,1800,1800)}
 list.forEach((p,i)=>{
 ctx.save();ctx.rotate(-Math.PI/2+step*i)
 ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,900,0,step);ctx.closePath()
 ctx.fillStyle=['#6950d9','#ac99ff','#293b86','#85f2cc','#4f52ac','#e3b5ff'][i%6];ctx.fill()
 ctx.rotate(step/2);ctx.fillStyle=i%2?'#14112d':'#fff';ctx.font='bold '+Math.min(67,Math.floor(3500/n))+'px sans-serif';ctx.textAlign='right';ctx.textBaseline='middle'
 ctx.fillText(p.name+'  '+p.team+'조',870,0,430);ctx.restore()
 })
}
function stage(doc,p){
 let el=doc.getElementById('screen'),n=p.list.length
 let head='<div class="top"><span>◎ SIT DAY &nbsp; / &nbsp; '+({wheel:'LUCKY SPIN',board:'WORD ORBIT',scores:'TEAM RANKING'})[p.view]+'</span><span>ROUND '+String(p.num).padStart(2,'0')+' &nbsp; <span class="clock"></span></span></div>'
 let content='',overlay=''
 function win(label,text,sub,party=true){
 overlay='<div class="win"><em class="eyebrow">'+esc(label)+'</em><b style="font-size:'+Math.min(6,85/Math.max(1,text.length))+'cqw">'+esc(text)+'</b><span>'+esc(sub)+'</span></div>'
 if(party)for(let i=0;i<42;i++)overlay+='<i class="spark" style="left:'+i*2.4+'%;background:'+['#8cfccc','#ffd569','#a990ff'][i%3]+';animation-delay:'+((i*13)%41)/22+'s"></i>'
 }
 if(p.view==='wheel'){
 content='<div class="copy"><em>PLAYER DRAW</em><h1>'+(p.spin?'행운의 주인공<br>추첨 중…':n?'이번 차례는<br>누구일까요?':'추첨을<br>기다려 주세요')+'</h1><p>추첨 대상 &nbsp; '+n+'명</p></div><div class="orbit"><canvas width="1800" height="1800"></canvas><div class="hub">SIT</div></div>'
 if(p.picked)win('YOUR TURN',p.picked.name,p.picked.team+'조')
 }else if(p.view==='scores'){
 let rows=p.scores.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score)
 content='<div class="scores">'+rows.map(({score,i})=>'<div class="rank"><small style="font-size:1.6cqw">'+(1+rows.filter(r=>r.score>score).length)+'위</small>'+(i+1)+'조<b>'+score+'점</b></div>').join('')+'</div>'
 }else{
 let used=new Map(),size=Math.min(7.5,92/p.len-.5,29/Math.min(6,1+p.rows.length))
 const matched=Array(p.len).fill('')
 let rows=p.rows.map((r,k)=>'<div class="tiles">'+r.g.map((v,j)=>{
 if(r.r[j]===2 && (!p.flip || k<p.rows.length-1))matched[j]=v
 used.set(v,Math.max(used.get(v)??0,r.r[j]))
 return '<div class="tile c'+r.r[j]+(k===p.rows.length-1&&p.flip?' flip':'')+'" style="animation-delay:'+j*105+'ms">'+esc(v)+'</div>'
 }).join('')+'</div>').join('')
 if(!p.end)rows+='<div class="tiles">'+'<div class="tile"></div>'.repeat(p.len)+'</div>'
 const strip=matched.map(v=>'<span'+(v?' class="c2"':'')+'>'+esc(v)+'</span>').join('')
 content='<div class="board" style="--size:'+size+'cqw"><div class="eyebrow attempt">'+esc(p.person? p.person.team+'조  '+p.person.name:'')+' &nbsp; '+p.len+'칸 / '+p.mode+' &nbsp; '+p.rows.length+'회 시도</div><div class="matched" aria-label="위치까지 맞힌 글자">'+strip+'</div><div class="grid">'+rows+'</div></div><div class="used">'+[...used].map(([v,r])=>'<b class="c'+r+'">'+esc(v)+'</b>').join('')+'</div><div class="legend"><span style="color:#51e4ac">■ 위치 일치</span><span style="color:#ffcc59">■ 다른 위치</span><span>■ 없음 또는 초과</span></div>'
 if(p.end&&p.celebrate)win(p.end,p.solution,p.reward,p.end==='정답!')
 }
 el.innerHTML='<div class="scene">'+head+content+overlay+'</div>'
 let canvas=el.querySelector('canvas')
 if(canvas){
 wheel(canvas,p.list)
 if(p.spin&&p.picked){canvas.style.transform="rotate("+angle(p.spin.i,n)+"deg)"}else if(p.spin){
 let a=canvas.animate([{transform:'rotate(0deg)'},{transform:'rotate('+angle(p.spin.i,n)+'deg)'}],{duration:3900,easing:'cubic-bezier(.12,.68,.16,1)',fill:'forwards'})
 a.currentTime=Math.max(0,Date.now()-p.spin.at)
 }}
 let grid=el.querySelector('.grid');if(grid)grid.scrollTop=grid.scrollHeight
 clearInterval(doc._tick)
 const tick=()=>{let c=el.querySelector('.clock');if(c)c.textContent=p.until?Math.max(0,Math.ceil((p.until-Date.now())/1000))+'s':''}
 tick();if(p.until)doc._tick=setInterval(tick,250)
}
