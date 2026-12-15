const initial=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], vowel=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], final=[...' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']
function clean(t){return t.normalize('NFC').replace(/\s/g,'').replace(/[a-z]/g,c=>c.toUpperCase())}
function units(t,mode){
 return [...clean(t)].flatMap(c=>{
 let k=c.charCodeAt(0)-44032
 if(mode!=='자모'||k<0||k>=11172)return [c]
 return [initial[Math.floor(k/588)],vowel[Math.floor(k/28)%21],...(k%28?[final[k%28]]:[])]
 })
}
function judge(a,g){
 if(a.length!==g.length)throw Error('글자 수가 다릅니다.')
 let left=new Map(),r=a.map((c,i)=>{if(c===g[i])return 2;left.set(c,(left.get(c)||0)+1);return 0})
 return g.map((c,i)=>{if(r[i])return 2;if(left.get(c)){left.set(c,left.get(c)-1);return 1}return 0})
}
function randomIndex(n){
 if(!n)throw Error('추첨 가능한 참가자가 없습니다.')
 let x,limit=2**32-2**32%n
 do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=limit)
 return x%n
}
function angle(i,n){return 360*6-(i+.5)*360/n}
function roster(csv){
 let rows=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(s=>s.split(/,|\t/).map(t=>t.trim().replace(/^"|"$/g,'')))
 if(['이름','name'].includes(rows[0][0]))rows.shift()
 if(!rows.length)throw Error('빈 명단입니다.')
 return rows.map(([name,t,...more],i)=>{
 let team=Number(t?.replace(/조$/,''))
 if(!name||name.length>24||!Number.isInteger(team)||team<1||team>10||more.length)throw Error((i+1)+'번째 참가자의 이름, 조(1~10)를 확인하세요.')
 return {id:uniqueId(),name,team,off:false}
 })
}
if(typeof module!=='undefined')module.exports={units,judge,angle,roster,randomIndex}
function uniqueId(){return Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')}
