const $=id=>document.getElementById(id),key='sit.orbit.v1',channel=typeof BroadcastChannel==='function'?new BroadcastChannel('sit-orbit-v1'):null
let popup,ac,spin=null,lock=false,undo=null,tab=0,noticeTimer
const defaultAwards=[60,50,40,30,20,10]
function fresh(){return {version:1,people:Array.from({length:69},(_,i)=>({name:'참가'+String(i+1).padStart(2,'0'),id:uniqueId(),team:i%10+1,off:false})),qs:['연습문제','ORBIT'],q:0,mode:'음절',seconds:0,limit:0,points:6,awards:defaultAwards.slice(),repeat:false,sound:true,scores:Array(10).fill(0),rows:[],drawn:[],log:[],current:null,until:0,end:'',reward:'',view:'board'}}
function award(attempts){return s.awards[Math.min(5,attempts)]}
let s=fresh()
try{if(localStorage.getItem(key))s=validate(JSON.parse(localStorage.getItem(key)))}catch{alert('기존 저장 데이터를 읽을 수 없습니다. 저장소 설정을 확인하세요.')}
if(s.view==='wheel'&&!s.current)s.view='board'
function notify(t){$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',4200)}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{notify('자동 저장 실패! JSON으로 백업하세요.')}}
function song(freq,d=.12,delay=0){
 if(!s.sound||!ac)return
 let a=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay
 a.frequency.value=freq;a.connect(v);v.connect(ac.destination);v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);a.start(t);a.stop(t+d)
}
document.addEventListener('click',()=>{if(window.AudioContext){ac??=new AudioContext();ac.resume()}},true)
function cheer(){[523,659,784,1047].forEach((f,i)=>song(f,.5,i*.12))}
function pool(){return s.people.filter(p=>!p.off&&(s.repeat||!s.drawn.includes(p.id)))}
function target(){return units(s.qs[s.q],s.mode)}
function log(t){s.log.unshift(new Date().toLocaleTimeString('ko-KR')+'  Q'+(s.q+1)+'  '+t)}
function label(p){return p.team+'조 '+p.name}
function packet(flip=false,celebrate=true){
 return {view:s.view,num:s.q+1,list:spin?spin.list:pool(),spin:spin&&{at:spin.at,i:spin.i},picked:s.current,person:s.current,mode:s.mode,len:target().length,rows:s.rows,until:s.until,scores:s.scores,end:s.end,solution:s.end?s.qs[s.q]:'',reward:s.reward,flip,celebrate}
}
let last
function display(p){last=p;stage(document,p);if(popup&&!popup.closed&&location.protocol==='file:')stage(popup.document,p);channel?.postMessage(p)}
if(channel)channel.onmessage=e=>{if(e.data==='ready')channel.postMessage(last||packet())}
const teamSelect=$('team')
for(let i=1;i<=10;i++)teamSelect.add(new Option(i+'조',i))
teamSelect.onchange=()=>{
 s.current=null;s.manual=Number(teamSelect.value);s.until=0;s.view='board';render();$('guess').focus()
}
$('timer').onclick=()=>{
 if(lock||s.end||!s.seconds)return
 s.until=s.until?0:Date.now()+s.seconds*1000;s.view='board';render();$('guess').focus()
}
function speaker(){return s.current?label(s.current):s.manual?s.manual+'조':'자유 입력'}
function render(flip=false,celebrate=true){
 if(!flip)save();display(packet(flip,celebrate))
 $('num').textContent='문제 '+(s.q+1)+' / '+s.qs.length
 $('answer').textContent=s.qs[s.q]
 $('info').textContent=s.mode+' · '+target().length+'칸 · '+(s.end?'종료':(s.rows.length+1)+'차 '+award(s.rows.length)+'점')+' · '+(s.seconds?s.seconds+'초':'시간 무제한')
 $('status').textContent=spin?'추첨 중…':s.end|| (s.current?label(s.current):'직접 입력')
 $('draw').textContent=spin?'추첨 중…':(s.current?'다시 추첨':'룰렛 돌리기')+' · '+pool().length+'명'
 let opt=teamSelect.querySelector('[value="auto"]')
 if(opt)opt.remove()
 if(s.current)teamSelect.add(new Option('추첨 · '+label(s.current),'auto'))
 teamSelect.value=s.current?'auto':String(s.manual||0)
 teamSelect.disabled=lock||!!s.end
 $('timer').hidden=!s.seconds||!!s.end
 $('timer').disabled=lock
 $('timer').textContent=s.until?'시간 중지':'시간 시작'
 $('sound').textContent=s.sound?'소리 켬':'소리 끔'
 $('restartWheel').disabled=lock
 $('draw').disabled=lock||!!s.end||!pool().length
 $('submit').disabled=$('guess').disabled=lock||!!s.end
 $('undo').disabled=lock||!undo
 $('next').disabled=lock||!s.end||s.q===s.qs.length-1
 $('skip').disabled=lock||s.q===s.qs.length-1
 $('show').disabled=lock||!!s.end
 document.querySelectorAll('[data-v]').forEach(b=>{b.classList.toggle('on',b.dataset.v===s.view);b.disabled=lock})
 document.querySelectorAll('[data-tab],#config').forEach(b=>b.disabled=lock)
 count()
}
function count(){$('count').textContent=units($('guess').value,s.mode).length+' / '+target().length+'칸   ·   시도 '+s.rows.length+' / '+(s.limit||'∞')}
$('guess').oninput=count
$('open').onclick=()=>{
 if(popup&&!popup.closed){popup.focus();return}
 const file=location.protocol==='file:'
 popup=window.open(file?'about:blank':'audience.html','sit'+Date.now(),'popup,width=1280,height=720')
 if(!popup)return alert('브라우저에서 팝업을 허용해 주세요.')
 if(file){
 let d=popup.document;d.title='단어 궤도';d.body.className='aud';d.body.innerHTML='<div class="screen" id="screen"></div>'
 let link=d.createElement('link');link.rel='stylesheet';link.href=new URL('css/game.css',location.href).href;d.head.append(link)
 d.ondblclick=()=>d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen()
 stage(d,last)
 }
}
$('sound').onclick=()=>{s.sound=!s.sound;$('sound').textContent=s.sound?'소리 켬':'소리 끔';save();song(690)}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{s.view=b.dataset.v;render(false,false)})
function restartWheel(){
 if(lock||!confirm('룰렛을 처음부터 다시 시작할까요? 이전 당첨자는 다시 추첨 대상에 포함되고, 현재 추첨 차례는 취소됩니다. 제외 설정, 점수, 추리판과 진행 기록은 유지됩니다.'))return false
 s.drawn=[]
 if(s.current){s.current=null;s.until=0;s.manual=0}
 if(undo?.current){undo.current=null;undo.timed=false;undo.manual=0}
 log('룰렛 초기화 · '+pool().length+'명')
 render()
 notify('룰렛 초기화 완료 · 추첨 대상 '+pool().length+'명')
 return true
}
$('restartWheel').onclick=restartWheel
$('draw').onclick=()=>{
 if(lock||s.end)return
 let list=pool();if(!list.length)return
 let i=randomIndex(list.length)
 s.manual=0;s.current=null;s.until=0;s.view='wheel';spin={list,i,at:Date.now()};lock=true;render()
 for(let k=0;k<28;k++)song(490+k*9,.07,.055*k+.0035*k*k)
 setTimeout(()=>{
 s.current=list[i];if(!s.drawn.includes(s.current.id))s.drawn.push(s.current.id)
 log('추첨 · '+label(s.current));cheer();render();spin=null
 setTimeout(()=>{s.view='board';s.until=s.seconds?Date.now()+1000*s.seconds:0;lock=false;render();$('guess').focus()},2000)
 },4250)
}
function finish(t,reward=''){s.until=0;s.end=t;s.reward=reward;s.current=null;s.view='board';log(t+' '+s.qs[s.q]+' '+reward)}
function timeout(){if(s.until&&Date.now()>=s.until){log('시간 초과 · '+speaker());s.current=null;s.manual=0;s.until=0;$('guess').value='';render();notify('시간 초과 · 직접 입력하거나 추첨하세요.');song(190);return true}}
setInterval(()=>{timeout();$('connected').textContent=popup&&!popup.closed?'● 관객 창 연결됨':'미리보기';$('open').textContent=popup&&!popup.closed?'↗ 관객 창 보기':'↗ 관객 창 열기';document.querySelector('aside .clock').textContent=s.until?Math.ceil((s.until-Date.now())/1000)+'초':''},250)
$('guessform').onsubmit=e=>{
 e.preventDefault()
 if(lock||timeout()||s.end)return
 let g=units($('guess').value,s.mode)
 if(g.length!==target().length)return alert(target().length+'칸에 맞춰 입력하세요.')
 let r=judge(target(),g),p=s.current,team=p?.team||s.manual||0,who=speaker(),win=r.every(x=>x===2)
 undo={current:p,manual:s.manual||0,team,timed:!!s.until,index:s.rows.length,bonus:win?award(s.rows.length):0}
 s.rows.push({g,r});s.manual=0;s.until=0;s.current=null;s.view='board';lock=true
 log(who+' · '+g.join('')+' '+r.map(x=>['⬛','🟨','🟩'][x]).join(''))
 $('guess').value='';render(true)
 r.forEach((x,i)=>song([250,440,620][x],.19,.105*i))
 setTimeout(()=>{
 if(win){if(team)s.scores[team-1]+=undo.bonus;finish('정답!',team?who+'  +'+undo.bonus+'점':'');cheer()}
 else if(s.limit&&s.rows.length>=s.limit)finish('기회 소진')
 lock=false;render();if(!s.end)$('guess').focus()
 },500+105*g.length)
}
$('undo').onclick=()=>{
 if(!undo||!confirm('직전 판정과 해당 자동 점수를 취소하고 이전 차례로 돌아갈까요?'))return
 s.rows.length=undo.index;s.manual=undo.manual;s.current=undo.current;if(undo.team)s.scores[undo.team-1]-=undo.bonus;s.end=s.reward='';s.view='board';s.until=undo.timed&&s.seconds?Date.now()+s.seconds*1000:0;undo=null;log('판정 취소');render()
}
$('show').onclick=()=>{if(confirm('관객 화면에 정답을 공개할까요?')){finish('정답 공개');render()}}
function resetRound(){s.manual=0;s.rows=[];s.end=s.reward='';s.current=null;s.until=0;s.view='board';undo=null;$('guess').value=''}
function advance(){if(s.q+1<s.qs.length){s.q++;resetRound();render()}}
$('next').onclick=advance
$('skip').onclick=()=>{if(confirm('현재 문제를 종료하고 넘어갈까요?')){log('건너뛰기');advance()}}
const dlg=document.querySelector('dialog'),ed=$('editor')
function validate(x){
 const int=(v,min=0,max=99999)=>Number.isSafeInteger(v)&&v>=min&&v<=max
 const ok=p=>p&&typeof p.id==='string'&&p.id.length>0&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=24&&int(p.team,1,10)&&typeof p.off==='boolean'
 if(!x||x.version!==1||!Array.isArray(x.people)||!x.people.every(ok)||new Set(x.people.map(p=>p.id)).size!==x.people.length||
 !Array.isArray(x.qs)||!int(x.q,0,x.qs.length-1)||!['음절','자모'].includes(x.mode)||!x.qs.every(q=>typeof q==='string'&&int(units(q,x.mode).length,1,32))||
 !Array.isArray(x.scores)||x.scores.length!==10||!x.scores.every(v=>Number.isSafeInteger(v))||
 !['wheel','scores','board'].includes(x.view)||![x.seconds,x.limit,x.points].every(v=>int(v))||
 ![x.drawn,x.log].every(arr=>Array.isArray(arr)&&arr.every(v=>typeof v==='string'))||![x.sound,x.repeat].every(b=>typeof b==='boolean')||
 !['','정답!','기회 소진','정답 공개'].includes(x.end)||typeof x.reward!=='string'||!int(x.until,0,Number.MAX_SAFE_INTEGER)||
 (x.current!==null&&(!ok(x.current)||!x.people.some(p=>p.id===x.current.id)))||!int(x.manual??0,0,10)||!Array.isArray(x.rows))throw Error('게임 백업 형식이 맞지 않습니다.')
 if(x.awards===undefined)x.awards=defaultAwards.slice()
 if(!Array.isArray(x.awards)||x.awards.length!==6||!x.awards.every(v=>int(v)))throw Error('배점은 각 칸에 0~99999 사이의 정수를 입력하세요.')
 let a=units(x.qs[x.q],x.mode)
 for(let r of x.rows){if(!Array.isArray(r.g)||r.g.some(c=>typeof c!=='string'||[...c].length!==1))throw Error('잘못된 단어');r.r=judge(a,r.g)}
 return x
}
function endEdit(){dlg.close();render()}
function act(id,f){$(id).onclick=async()=>{try{await f()}catch(e){alert(e.message)}}}
function manage(i){
 if(lock)return
 tab=i;$('title').textContent=['명단 관리','문제 관리','점수 조정','진행 기록','저장 및 복원','게임 설정'][i]
 if(!dlg.open)dlg.showModal()
 ed.innerHTML=''
 if(i===0){
 ed.innerHTML='<p>한 줄에 이름,조 번호를 입력하거나 CSV를 선택하세요. 동명이인은 구분되는 별칭을 권장합니다.</p><textarea id="names" rows="3" placeholder="홍길동,1"></textarea><input type="file" id="csv" accept=".csv"><div class="row"><button id="append">추가</button><button id="replace">명단 교체</button><button id="clear">추첨 이력 초기화</button></div><hr><div class="row"><b>'+s.people.length+'명</b><button class="save" id="apply">아래 변경 저장</button></div><div id="people"></div>'
 $('csv').onchange=async e=>{if(e.target.files[0])$('names').value=await e.target.files[0].text()}
 const update=()=>{undo=null;save();render();manage(0)}
 for(let p of s.people){
 let row=document.createElement('div');row.className='row';row.dataset.id=p.id
 row.innerHTML='<input type="text" maxlength="24" value="'+esc(p.name)+'"><input type="number" min="1" max="10" value="'+p.team+'"><label><input type="checkbox" '+(p.off?'checked':'')+'>제외</label><button>삭제</button>'
 row.querySelector('button').onclick=()=>{if(confirm(p.name+' 참가자를 삭제할까요?'))row.remove()}
 $('people').append(row)
 }
 act('apply',()=>{
 let arr=[...$('people').children].map(row=>{
 let [a,b,c]=row.querySelectorAll('input')
 return {id:row.dataset.id,name:a.value.trim(),team:Number(b.value),off:c.checked}})
 let current=arr.find(p=>p.id===s.current?.id&&!p.off)||null
 validate({...s,people:arr,current,until:current?s.until:0})
 s.people=arr;s.current=current;if(!current)s.until=0;update()
 })
 act('append',()=>{s.people.push(...roster($('names').value));update()})
 act('replace',()=>{let a=roster($('names').value);if(confirm('명단 전체와 추첨 대상을 교체할까요?')){s.people=a;s.current=null;s.until=0;s.drawn=[];update()}})
 act('clear',restartWheel)
 }else if(i===1){
 ed.innerHTML='<p>한 줄에 정답 하나씩 원하는 순서로 적으세요. 공백을 무시하며 영문은 대소문자를 구분하지 않습니다. 최대 32칸입니다.</p><textarea id="words" rows="10"></textarea><div class="row"><select id="mode"><option>음절</option><option>자모</option></select><label>시작 번호 <input type="number" min="1" id="start" value="'+(s.q+1)+'"></label><button class="save" id="set">문제 적용</button></div>'
 $('words').value=s.qs.join('\n');$('mode').value=s.mode
 act('set',()=>{
 let qs=$('words').value.split('\n').map(q=>q.trim()).filter(Boolean),q=+$('start').value-1,mode=$('mode').value
 if(!qs[q]||qs.some(t=>units(t,mode).length>32))throw Error('시작 번호와 각 단어 길이(1~32칸)를 확인하세요.')
 if(!confirm('현재 추리판을 비울까요? 점수와 추첨 이력은 유지됩니다.'))return
 Object.assign(s,{qs,q,mode});resetRound();endEdit()
 })
 }else if(i===2){
 ed.innerHTML='<p>점수는 즉시 반영됩니다. 숫자 입력 후 적용하면 해당 총점으로 변경됩니다.</p>'+s.scores.map((v,j)=>'<div class="row"><b>'+(j+1)+'조</b><button id="minus'+j+'">−1</button><input type="number" id="pts'+j+'" value="'+v+'"><button id="plus'+j+'">+1</button><button id="fix'+j+'">적용</button></div>').join('')
 s.scores.forEach((v,j)=>['minus','plus','fix'].forEach((id,k)=>act(id+j,()=>{
 let val=k===2?$('pts'+j).valueAsNumber:s.scores[j]+(k?1:-1)
 if(!Number.isSafeInteger(val))throw Error('정수를 입력하세요.')
 log((j+1)+'조 '+s.scores[j]+'점 → '+val+'점');s.scores[j]=val;$('pts'+j).value=val;render()
 })))
 }else if(i===3){
 ed.innerHTML='<p>최근 기록부터 표시합니다.</p>'+s.log.map(t=>'<p>'+esc(t)+'</p>').join('')
 }else if(i===4){
 ed.innerHTML='<p>백업에는 명단과 정답이 포함됩니다. 개인 기기에만 보관하세요.</p><button id="export">JSON 내보내기</button><hr><input id="json" type="file" accept=".json"><button id="restore">복원</button><hr><button id="reset">점수와 진행 초기화</button> <button id="erase">명단과 정답까지 초기화</button>'
 act('export',()=>{let a=document.createElement('a');a.download='sit-backup.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
 act('restore',async()=>{let f=$('json').files[0];if(!f)return;let x=validate(JSON.parse(await f.text()));if(confirm('현재 데이터를 백업으로 교체할까요?')){s=x;undo=null;$('guess').value='';endEdit()}})
 act('reset',()=>{if(confirm('명단과 문제를 유지하고 점수, 기록, 추첨 내역을 초기화할까요?')){resetRound();s.q=0;s.drawn=[];s.log=[];s.scores.fill(0);endEdit()}})
 act('erase',()=>{if(confirm('명단과 정답을 포함한 모든 내용을 예시로 되돌릴까요?')){s=fresh();resetRound();endEdit()}})
 }else{
 ed.innerHTML='<p>직접 진행은 시간 시작 버튼으로, 추첨은 당첨자 발표 후 자동으로 시간을 잽니다. 시간 초과 시 차례만 종료됩니다. 시간과 횟수는 0이면 무제한입니다.</p><b>시도별 배점</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">'+s.awards.map((v,i)=>'<label>'+(i===5?'6회 이상':(i+1)+'회')+'<input style="display:block;width:100%;margin-top:5px" type="number" min="0" max="99999" step="1" id="award'+i+'" value="'+v+'"></label>').join('')+'</div><button id="defaults">기본 배점 복원</button><p>저장 후 다음 판정부터 적용됩니다. 이미 받은 점수는 유지됩니다.</p>'+['seconds','limit'].map((id,j)=>'<div class="row">'+['개인 제한 시간(초)','문제당 최대 시도'][j]+'<input type="number" min="0" id="'+id+'" value="'+s[id]+'"></div>').join('')+'<label><input type="checkbox" id="repeat" '+(s.repeat?'checked':'')+'> 중복 추첨 허용</label><div class="row"><button id="full">진행자 전체 화면</button><button id="settings" class="save">저장</button></div><p>관객 창은 더블클릭하면 전체 화면으로 전환됩니다.</p>'
 act('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
 act('defaults',()=>defaultAwards.forEach((v,i)=>$('award'+i).value=v))
 act('settings',()=>{
 let x={...s,awards:defaultAwards.map((_,i)=>$('award'+i).valueAsNumber),repeat:$('repeat').checked}
 for(let id of ['seconds','limit'])x[id]=$(id).valueAsNumber
 if(x.limit&&x.limit<=s.rows.length&&!s.end)throw Error('현재 시도 횟수보다 크게 설정하세요.')
 validate(x);if((x.current||x.until)&&x.seconds!==s.seconds)x.until=x.seconds?Date.now()+x.seconds*1000:0;s=x;endEdit()
 })
 }
}
$('close').onclick=()=>dlg.close()
$('config').onclick=()=>manage(5)
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>manage(+b.dataset.tab))
render()
