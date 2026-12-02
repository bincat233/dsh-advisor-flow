/**
 * Tool mask for the advisor preset (NG-1 零工具).
 *
 * DSH 的 preset 只决定自己作用域内注册哪些工具；profile 根上注册的全局
 * 工具（ask_advisor、session_*、create_worktree…）对所有 Agent 可见，preset
 * 管不到。`ctx.tools.restrict` 对继承来的全局工具按 Agent 施加掩码，掩码在
 * 作用域链上取交集（`ToolsService.view()`：`layers.every(l => l.admits(name))`），
 * 所以挂在 preset 作用域上的 `allow: []` 会遮住该 preset 下每个 Agent（含
 * 顾问子会话）继承的全部全局工具，且在第一次模型请求前就已生效。
 *
 * 必须在 scoped ctx 上调用（preset 作用域满足；根 ctx 上会抛错）。掩码随
 * 本插件 dispose 解除。本模块不依赖本包其他文件。
 *
 * @module dsh-advisor-flow/tool-mask
 */

export const name = 'dsh-advisor-flow/tool-mask';

export const inject = ['tools'];

export function apply(ctx) {
    ctx.tools.restrict({ allow: [] });
}
