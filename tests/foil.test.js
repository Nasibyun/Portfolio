import { test } from 'node:test';
import assert from 'node:assert/strict';
import { folds, paths } from '../src/components/Hero/foil.js';

test('ribbons stay joined and the portrait clip follows the foreground during a burst', () => {
  for (let frame=0; frame<=100; frame++) {
    const t=frame/5, pulse=Math.sin(t)**2;
    const layers=folds(t,Math.sin(t),Math.cos(t),pulse);
    layers.forEach((fold,i) => {
      if (i) assert.deepEqual(layers[i-1].slice(-2),fold.slice(0,2));
      const front=i===2;
      const data=paths(fold,front,pulse);
      assert.equal(data.length,front?16:15);
      for (const d of data) {
        assert.ok(d.startsWith('M'+fold[0]+' '+fold[1]+'C'));
        assert.doesNotMatch(d,/NaN|Infinity|undefined/);
      }
      if (front) assert.ok(data.at(-1).includes(fold.slice(-2).join(' ')+'L'));
    });
  }
});
