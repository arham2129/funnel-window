const {analyze,sample}=require('./model.js');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
async function run(){
 for(const [n,x,l,total,wins] of [[7,false,false,4,2],[7,false,true,4,2],[14,false,false,4,3],[14,false,true,4,3],[7,true,false,5,3],[7,true,true,4,3],[14,true,false,5,4],[14,true,true,4,4]]){
  const r=analyze(sample,n,x,l);assert.deepEqual([r.total,r.wins],[total,wins]);
 }
 const last=[['A','2026-05-31','2026-06-07']];
 assert.equal(analyze(last,7,true,true).wins,1);
 assert.equal(analyze(last).clipped,1);
 assert.equal(analyze([['A','2026-06-01',null]]).rate,'—');
 for(const value of [[],[sample[0],sample[0]],[['A','2026-02-30',null]],[['A','2026-05-01','2026-04-30']]])assert.throws(()=>analyze(value));
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:810}});
  await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href);
  for(const [i,[action,rate]] of [['reset','50%'],['fourteen','75%'],['seven','50%'],['extend','60%'],['lock','75%']].entries()){
   const button=p.locator('#'+action);
   await button.click();
   const {x,y,width,height}=await button.boundingBox();
   console.log(action,x+width/2,y+height/2);
   assert.equal(await p.textContent('#rate'),rate);
   if(i===1)assert.match(await p.textContent('#rows'),/Cut off by report/);
   await p.mouse.move(0,0);
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+i+'.png'});
  }
  for(const data of [last,[]])await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await p.waitForSelector('#error:visible');assert.equal(await p.textContent('#rate'),'100%');
  await p.setViewportSize({width:390,height:844});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=390));
  console.log('All checks passed');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
