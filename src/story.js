/* Editorial narration is separate from the saved question's facts, answer and identity. */
(function(root){
'use strict';
function get(question,track,bank=root.STORIES||{}){
 let key=question?.id;
 if(typeof key!=='string')return '';
 if(track==='detective'){
  const match=/^detective-([1-4])-(\d+)$/.exec(key);
  if(match)key=`detective-${match[1]}-${Number(match[2])%4}`;
 }
 return Object.hasOwn(bank,key)&&typeof bank[key]==='string'?bank[key]:'';
}
const api={get};if(typeof module!=='undefined')module.exports=api;root.MRStory=api;
})(typeof window!=='undefined'?window:globalThis);
