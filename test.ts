import assert from 'node:assert';import {wpm,correct,consistency} from './src/stats.ts';
assert.equal(wpm(250,60),50);assert.equal(wpm(10,0),0);assert.equal(correct('cat','cut'),2);
assert.equal(consistency([60,60]),100);assert.equal(consistency([0,100]),0);console.log('calculations ok');
