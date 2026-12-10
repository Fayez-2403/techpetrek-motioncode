// Render the same Three.js table and fixed-step physics as the live game.
const {chromium}=require('../../../app/node_modules/playwright-core');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'),{spawn}=require('node:child_process');
const cwd=__dirname,base=process.env.ROLLFORM_URL||'http://127.0.0.1:8276';
const exe=process.env.ROLLFORM_CHROME||path.join(os.homedir(),'AppData/Local/ms-playwright/chromium-1208/chrome-win64/chrome.exe');
(async()=>{
const browser=await chromium.launch({executablePath:exe,headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
try{
const page=await browser.newPage({viewport:{width:1340,height:860}});page.on('pageerror',e=>console.error('PAGE ERROR',e));await page.goto(base);await page.waitForSelector('canvas');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);
if(process.argv.includes('check')){
 await page.screenshot({path:path.join(os.tmpdir(),'rollform-desktop.jpg'),type:'jpeg',quality:88});
 await page.locator('#go').click();await page.keyboard.down('ArrowUp');await page.waitForTimeout(680);await page.keyboard.up('ArrowUp');await page.locator('#help').click();if(!await page.locator('#guide').isVisible())throw Error('Guide failed');const before=await page.locator('#time').innerText();await page.waitForTimeout(150);if(await page.locator('#time').innerText()!==before)throw Error('Guide failed to pause');await page.locator('#close').click();
 await page.setViewportSize({width:390,height:844});await page.reload();await page.waitForSelector('canvas');await page.waitForTimeout(500);await page.screenshot({path:path.join(os.tmpdir(),'rollform-mobile.jpg'),type:'jpeg',quality:84});}
await page.setViewportSize({width:720,height:1000});await page.goto(base+'/?film=1');await page.waitForFunction(()=>window.filmTable);
const run=await page.evaluate(()=>{
 const f=window.filmTable;f.begin();const goals=[[-2.85,1.65],[-2.85,.62],[-1.45,.36],[1.14,.45],[2.68,1.02],[2.68,-.12],[2.68,-.96],[1.3,-.90],[-1.61,-.86],[-1.59,-2.38],[-2.68,-2.77],[-2.68,-3.82],[-2.68,-5.60],[-.72,-5.60],[1.24,-5.53],[2.62,-4.97]];
 const inputs=[],events=[];let index=0,oldGate=0;
 for(let i=0;i<120*90&&index<goals.length;i++){
  const s=f.state(),[tx,tz]=goals[index],dx=tx-s.x,dz=tz-s.z;
  if(s.phase==='won')break;
  const clamp=v=>Math.max(-1,Math.min(1,v));
  const x=clamp(3*dx-1.12*s.vx),z=clamp(3*dz-1.12*s.vz);
  inputs.push([x,z]);f.step(x,z);
  if(s.gate!==oldGate){events.push([i/120,s.gate]);oldGate=s.gate}
  if(Math.hypot(dx,dz)<.20)index++;
 }
 return {inputs,events,finish:f.state(),waypoint:index};
});
console.log(JSON.stringify({end:run.finish,events:run.events,waypoint:run.waypoint}));
if(run.finish.phase!=='won')throw Error('Course did not finish');
if(!process.argv.includes('render'))return;
const fps=30,n=450,output=path.join(cwd,'assets','gameplay.mp4');
const enc=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-vcodec','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
const finished=new Promise((ok,no)=>enc.on('close',c=>c===0?ok():no(Error('Encoder exit '+c))));
await page.evaluate(inputs=>{window.recordInputs=inputs;window.filmTable.begin();window.recordIndex=0},run.inputs);
for(let i=0;i<n;i++){
 const jpeg=await page.evaluate(({i,n})=>{
 const f=window.filmTable,inputs=window.recordInputs,t=i/30;
 // Preserve every input and the order of all contacts, with editorial time compression.
 const dest=Math.min(inputs.length,Math.round(inputs.length*Math.min(t/12.5,1)));
 while(window.recordIndex<dest){f.step(...inputs[window.recordIndex++])}
 const s=f.state();let shot;
 if(t<2.35){shot={x:s.x*.88,z:s.z*.88,dx:2.5+t*.21,dy:6.5+t*.35,dz:4.0}}
 else if(t<5.6){shot={x:s.x*.68,z:s.z*.73,dx:-1.2,dy:10.5,dz:6.4}}
 else if(t<9.35){shot={x:s.x*.72,z:s.z*.78,dx:2.8,dy:8.6,dz:5.8}}
 else if(t<12.5){shot={x:s.x*.89,z:s.z*.91,dx:-1.8,dy:7.35,dz:4.9}}
 else{let q=Math.min(1,(t-12.5)/2.5);shot={x:0,z:0,dx:3.2+q*.7,dy:25.4-q*.7,dz:16}}
 f.draw(shot);return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]
 },{i,n});
 if(!enc.stdin.write(Buffer.from(jpeg,'base64')))await new Promise(r=>enc.stdin.once('drain',r));
 if(i%100===0)console.log('Capture '+i+'/'+n);
}
enc.stdin.end();await finished;
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})