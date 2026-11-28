const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');
test('offline entrypoint loads all lab dependencies before the player',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const name of ['spatial.js','detective.js','practice.js','story.js','spatial-mouse.js']){assert.ok(html.includes('src/'+name),name+' is missing');assert.ok(html.indexOf('src/'+name)<html.indexOf('src/app.js'));}
 assert.ok(html.includes('src/lab.css'));
});
test('builder declares and packages the complete 1.2 lab',()=>{
 const build=fs.readFileSync(path.join(root,'scripts/build_mac.py'),'utf8');
 for(const name of ['src/spatial.js','src/detective.js','src/practice.js','src/lab.css','src/story.js','src/spatial-mouse.js','src/spatial-mouse.css'])assert.ok(build.split(name).length>=3,name+' must be required and copied');
 assert.ok(build.includes("CFBundleShortVersionString='1.4.1'"));
});
