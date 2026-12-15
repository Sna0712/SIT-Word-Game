const {test}=require('node:test'), assert=require('node:assert/strict')
const {units,judge,angle,roster,randomIndex}=require('../js/engine.js')
test('한글과 영문',()=>{
 assert.deepEqual(units('값 왜 aB','자모'),[...'ㄱㅏㅄㅇㅙAB'])
 assert.deepEqual(units('학 과','음절'),['학','과'])
})
test('중복 글자 우선순위',()=>{
 assert.deepEqual(judge([...'APPLE'],[...'PAPAL']),[1,1,2,0,1])
 assert.deepEqual(judge([...'가방'],[...'방방']),[0,2])
 assert.throws(()=>judge(['A'],[]))
})
test('모든 후보의 중심과 위쪽 포인터 일치',()=>{
 for(let n=1;n<=69;n++)for(let i=0;i<n;i++)assert.ok(Math.abs((angle(i,n)+(i+.5)*360/n)-2160)<1e-8)
 for(let i=0;i<1000;i++)assert.ok(randomIndex(69)<69)
 assert.throws(()=>randomIndex(0))
})
test('명단 검증',()=>{
 assert.equal(roster(require('fs').readFileSync('examples/participants_sample.csv','utf8')).length,69)
 assert.throws(()=>roster('안녕,11'))
 let [a,b]=roster('A,1\nA,1');assert.notEqual(a.id,b.id)
})
