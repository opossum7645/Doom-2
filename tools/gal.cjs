const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1400}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
for(const v of process.argv.slice(2)){await p.goto('http://127.0.0.1:5199/tools/gallery.html?v='+v);await p.waitForFunction(()=>document.title==='ok',{timeout:20000}).catch(e=>console.log(v,'timeout'));await p.screenshot({path:`.shots/g-${v}.png`,fullPage:true});}await b.close();})();
