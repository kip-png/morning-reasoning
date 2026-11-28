const test=require('node:test');const assert=require('node:assert/strict');const terms=require('../content/glossary.json');
test('spatial and detective language has plain-English glossary support',()=>{
 for(const term of ['spatial reasoning','mental rotation','cross-section','axis','deduction','abduction','contradiction','hypothesis','disconfirming evidence']){
  const t=terms.find(t=>t.term.toLowerCase()===term);assert.ok(t,term);assert.ok(t.definition&&t.example&&t.related.length);
 }
});
