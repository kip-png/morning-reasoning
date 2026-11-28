const test=require('node:test'),assert=require('node:assert/strict');
test('narrative lookup uses stable variant keys without changing a question',()=>{
 const S=require('../src/story.js');const bank={'detective-3-1':'A full case scene.','spatial-3-1':'A block scene.','f01-q1':'A route scene.'};
 const q={id:'detective-3-9',answer:'lid'};const copy=JSON.stringify(q);
 assert.equal(S.get(q,'detective',bank),'A full case scene.');assert.equal(JSON.stringify(q),copy);
 assert.equal(S.get({id:'spatial-3-1'},'spatial',bank),'A block scene.');assert.equal(S.get({id:'f01-q1'},'mission',bank),'A route scene.');
 assert.equal(S.get({id:'m01-q1'},'mission',bank),'');assert.equal(S.get({id:'constructor'},'logic',bank),'');
});
