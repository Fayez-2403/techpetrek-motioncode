// Verify all ten courses through the same fixed-step physics used by the browser.
import assert from 'node:assert/strict';
import {courses} from './site/dist/courses.js';
import {newRun,advance} from './site/dist/physics.js';

const inputs = [
  [5.1,.84,0], [4.2,.84,0], [4.2,.84,0], [4.2,.84,0], [4.2,.84,0],
  [4.2,1.4,.65], [4.2,.84,0], [4.2,1.12,1.4], [3,.84,0], [4.2,.84,1.4]
];
assert.equal(courses.length,inputs.length);
const clamp=v=>Math.max(-1,Math.min(1,v));
for(const [index,c] of courses.entries()){
  const [gain,damping,wait]=inputs[index],s=newRun(c);
  s.phase='running';
  let point=1;
  for(let frame=0;frame<9000&&point<c.path.length&&s.phase==='running';frame++){
    const [x,z]=c.path[point],dx=x-s.x,dz=z-s.z;
    const tiltX=frame<120*wait?0:clamp(gain*dx-damping*s.vx);
    const tiltZ=frame<120*wait?0:clamp(gain*dz-damping*s.vz);
    advance(s,c,1/120,tiltX,tiltZ);
    if(Math.hypot(dx,dz)<.18)point++;
  }
  assert.equal(s.phase,'won',c.name);
  assert.equal(s.gate,c.gates.length);
  assert.equal(s.falls,0);
  assert.ok(s.time<=c.gold,c.name+' gold time is reachable');
  console.log(c.number,c.name,s.time.toFixed(2)+'s');

  const fall=newRun(c);
  fall.phase='running';fall.gate=1;
  [fall.x,fall.z]=c.wells[0];
  assert.equal(advance(fall,c,1/120,0,0),'fall');
  assert.ok(fall.time>=c.penalty);
  for(let frame=0;frame<74;frame++)advance(fall,c,1/120,0,0);
  assert.ok(Math.hypot(fall.x-c.gates[0][0],fall.z-c.gates[0][1])<.01);
  if(Number.isFinite(c.dropLimit)){
    fall.falls=c.dropLimit;[fall.x,fall.z]=c.wells[0];
    assert.equal(advance(fall,c,1/120,0,0),'lost');
    assert.equal(fall.phase,'lost');
  }
}
