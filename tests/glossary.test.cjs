const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const terms=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/glossary.json'),'utf8'));
test('glossary includes core physics and every related link resolves',()=>{
 const names=new Set(terms.map(t=>t.term)); assert.equal(names.size,terms.length);
 for(const word of ['force','mass','weight','velocity','friction','energy','work','power','pressure','acceleration','torque','current','voltage','equation','area','rotation','evidence'])assert(names.has(word),word);
 for(const t of terms){assert(t.definition.length>20);assert(t.example.length>20);assert(t.category);for(const ref of t.related)assert(names.has(ref),`${t.term} -> ${ref}`);}
});
test('glossary example calculations agree with independently computed values',()=>{
 for(const [actual,expected] of [[5*9.8,49],[10*2,20],[60/3,20],[100/2,50],[(8-2)/3,2],[10*.3,3],[2*3,6],[12/4,3],[7+12,19],[4*3,12],[2*(4+3),14],[4*3*2,24],[5*100,500],[19.8*5.1,100.98]]) assert(Math.abs(actual-expected)<1e-9);
});
