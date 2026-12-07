import { beforeEach, describe, expect, it } from 'vitest'
import { getConfiguredBaseServer, resolveBaseServer, setBaseServer } from '../index'

describe('resolveBaseServer', () => {
	beforeEach(() => {
		// 每个用例回到根部署
		setBaseServer('/')
	})

	it('优先取 Vike 注入的 pageContext._baseServer，并去掉尾斜杠', () => {
		expect(resolveBaseServer({ _baseServer: '/vuesri/' })).toBe('/vuesri')
		expect(resolveBaseServer({ _baseServer: '/vuesri' })).toBe('/vuesri')
		expect(resolveBaseServer({ _baseServer: '/' })).toBe('/')
	})

	it('Vike 值缺失时退回宿主 setBaseServer()（Server Routing 的客户端就靠这条）', () => {
		setBaseServer('/vuesri/')
		expect(resolveBaseServer({})).toBe('/vuesri')
		expect(resolveBaseServer()).toBe('/vuesri')
		expect(resolveBaseServer(null)).toBe('/vuesri')
	})

	it('Vike 注入值优先于宿主配置', () => {
		setBaseServer('/vuesri')
		expect(resolveBaseServer({ _baseServer: '/other' })).toBe('/other')
	})

	it('都没有时回到根路径', () => {
		expect(getConfiguredBaseServer()).toBe('/')
		expect(resolveBaseServer(undefined)).toBe('/')
		expect(resolveBaseServer({})).toBe('/')
	})
})
