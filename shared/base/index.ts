export type BaseServerPageContext = {
	_baseServer?: string
}

let configuredBase: string | undefined

/**
 * 显式告诉本库站点部署 base（`'/'` 或 `'/vuesri'` / `'/vuesri/'`）。
 *
 * 在 `+onCreateApp` 里调用一次即可：
 * ```ts
 * import { setBaseServer } from 'vike-vue-content/shared/base'
 * export const onCreateApp = () => setBaseServer(import.meta.env.BASE_URL)
 * ```
 *
 * 为什么需要这一步：Vike 只在服务端、以及 clientRouting 开启时的客户端 pageContext
 * 上写入 `_baseServer`。用 `clientRouting: false`（Server Routing）时客户端 pageContext
 * 里没有它，于是“打开抽屉/弹层后才挂载”的客户端渲染链接会退回 `'/'`。
 */
export function setBaseServer(base: string): void {
	configuredBase = trimBase(base)
}

/** 当前生效的宿主 base（未设置时为 undefined）。 */
export function getConfiguredBaseServer(): string | undefined {
	return configuredBase
}

/**
 * 解析站内 base（返回值不带尾斜杠，根为 `'/'`）。
 *
 * 优先级：`pageContext._baseServer`（Vike 注入）> `setBaseServer()` > `'/'`。
 *
 * 注意不能用 `import.meta.env.BASE_URL` 兜底：库产物在构建时会把
 * `import.meta.env` 直接替换成构建机上的字面量（`'/'`），到了宿主那里永远是 `'/'`。
 */
export function resolveBaseServer(
	// 入参用 unknown：vike 的 PageContext 是 ShallowReactive 交叉类型，不满足弱类型约束
	pageContext?: unknown,
): string {
	const fromVike = (pageContext as BaseServerPageContext | null | undefined)?._baseServer
	if (fromVike) return trimBase(fromVike)
	return configuredBase ?? '/'
}

function trimBase(base: string): string {
	if (base.length > 1 && base.endsWith('/')) return base.slice(0, -1)
	return base || '/'
}
