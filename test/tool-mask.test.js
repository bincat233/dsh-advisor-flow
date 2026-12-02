import test from 'node:test';
import assert from 'node:assert/strict';
import * as plugin from '../lib/tool-mask.js';

const quiet = { info() {}, warn() {}, debug() {} };

test('NG-1 tool-mask：在 preset 作用域上以 allow: [] 遮住全部继承的全局工具；随 dispose 解除', () => {
    const calls = [];
    const dispose = () => {};
    const ctx = {
        tools: { restrict: (filter) => { calls.push(filter); return dispose; } },
        effect: (fn) => fn(),
    };
    plugin.apply(ctx, {}, quiet);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], { allow: [] }); // 空允许表 = 移除全部全局工具；不传 deny（deny 名单会漏）
});
