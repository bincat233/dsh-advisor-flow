import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVISOR_PRESET_ID } from '../lib/subsession.js';

/**
 * NG-1 零工具的结构守卫（DSH >= 0.2.1-rc.2）：`toolFilter` 已离开 subagent
 * API，顾问子会话的工具集完全由 `agentPreset` 指向的 preset 拥有。本测试
 * 直接读 bundle patch，断言该 preset 行只挂白名单内的插件——白名单而非
 * 黑名单：任何新增行（包括将来误加的 tool-*）都会让它红。
 *
 * 不引入 YAML 依赖：按行切出 `preset-<id>` 行的块，收集其中所有 `name:`。
 */
const patchText = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8');

function pluginNamesOfPresetRow(presetRowId) {
    const lines = patchText.split('\n');
    const start = lines.findIndex((line) => line.trim() === `- id: ${presetRowId}`);
    assert.notEqual(start, -1, `bundle patch 缺少 ${presetRowId} 行`);
    const rowIndent = lines[start].search(/\S/);
    const names = [];
    for (const line of lines.slice(start + 1)) {
        const indent = line.search(/\S/);
        if (indent >= 0 && indent <= rowIndent) break; // 下一个顶层条目
        const match = line.match(/^\s*-?\s*name:\s*['"]?([^'"\s#]+)['"]?\s*(?:#.*)?$/);
        if (match) names.push(match[1]);
    }
    return names;
}

test('NG-1 零工具 preset：advisor-flow preset 行只挂白名单插件（无任何 tool-*/terminal/subagent 行）', () => {
    const names = pluginNamesOfPresetRow(`preset-${ADVISOR_PRESET_ID}`);
    // 第一项是声明 preset 的插件本身，其余是该 preset 组合内的插件。
    assert.equal(names[0], '@deepseek-ai/dsh-agent-preset');
    const composition = names.slice(1);
    assert.deepEqual(composition, ['@deepseek-ai/dsh-persona', 'dsh-advisor-flow/tool-mask']);
    for (const name of composition) {
        assert.doesNotMatch(name, /dsh-tool-|terminal|subagent|bash|pwsh|shell|mcp|cordis:group/);
    }
});
