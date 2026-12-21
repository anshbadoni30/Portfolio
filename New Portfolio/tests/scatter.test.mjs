import test from 'node:test';
import assert from 'node:assert/strict';
import { scatter } from '../public/scatter.js';

// Two adjacent samples, a point on a long stroke and an untouched corner.
const field=Float32Array.of(.2,.5,1,1,1, .205,.5,1,1,1, .5,.5,1,1,1, .96,.96,1,1,1);
const start={x:.2,y:.5,speed:0,seq:1,stroke:1,down:true};
const magnitude=(motion,index)=>Math.hypot(...motion.offset.slice(index*3,index*3+3));

test('hover is local, settles while held and restores every particle on exit',()=>{
  const motion=scatter(field);
  assert.equal(motion.advance(start,1/60),true);
  assert.ok(magnitude(motion,0)>0);
  assert.ok(magnitude(motion,1)>0);
  assert.notDeepEqual(motion.offset.slice(0,3),motion.offset.slice(3,6));
  assert.equal(magnitude(motion,2),0);
  for (let i=0;i<100;i++) motion.advance(start,1/60);
  assert.equal(motion.advance(start,1/60),false);
  assert.ok(magnitude(motion,0)>0);
  for (let i=0;i<100;i++) motion.advance({down:false},1/60);
  assert.equal(motion.advance({down:false},1/60),false);
  assert.deepEqual(motion.offset,new Float32Array(12));
});

test('fast strokes reach intermediate points, separate touches never join',()=>{
  function sweep(speed,stroke=1){
    const motion=scatter(field);
    motion.advance(start,1/60);
    motion.advance({...start,x:.85,speed,stroke,seq:2},1/60);
    assert.equal(magnitude(motion,3),0);
    return magnitude(motion,2);
  }
  assert.ok(sweep(3)>sweep(.1));
  assert.ok(sweep(.1)>0);
  assert.equal(sweep(3,2),0);
});
