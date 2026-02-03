import { beforeEach, describe, expect, it } from 'vitest'
import { TreeStore } from './TreeStore'
import type { TreeItem } from './tree.types'

// храним отдельный мок здесь
const items: TreeItem[] = [
	{ id: 1, parent: null, label: 'Айтем 1' },

	{ id: '91064cee', parent: 1, label: 'Айтем 2' },
	{ id: 3, parent: 1, label: 'Айтем 3' },

	{ id: 4, parent: '91064cee', label: 'Айтем 4' },
	{ id: 5, parent: '91064cee', label: 'Айтем 5' },
	{ id: 6, parent: '91064cee', label: 'Айтем 6' },

	{ id: 7, parent: 4, label: 'Айтем 7' },
	{ id: 8, parent: 4, label: 'Айтем 8' }
]

let store: TreeStore<TreeItem>

beforeEach(() => {
	store = new TreeStore(items)
})

describe('TreeStore', () => {
	it('getAll возвращает исходный массив', () => {
		expect(store.getAll()).toHaveLength(items.length)
		expect(store.getAll()).toEqual(items)
	})

	it('getItem возвращает элемент по id', () => {
		expect(store.getItem(4)?.label).toBe('Айтем 4')
		expect(store.getItem('91064cee')?.label).toBe('Айтем 2')
	})

	it('getItem возвращает undefined для несуществующего id', () => {
		expect(store.getItem('')).toBeUndefined()
	})

	it('getChildren возвращает прямых детей', () => {
		const children = store.getChildren('91064cee')
		const ids = children.map(i => i.id)

		expect(ids).toEqual([4, 5, 6])
	})

	it('getChildren возвращает пустой массив, если детей нет', () => {
		expect(store.getChildren('')).toEqual([])
	})

	it('getAllChildren возвращает всех потомков', () => {
		const allChildren = store.getAllChildren('91064cee')
		const ids = allChildren.map(i => i.id).sort()

		expect(ids).toEqual([4, 5, 6, 7, 8])
	})

	it('getAllParents возвращает всех родителей в правильном порядке', () => {
		const parents = store.getAllParents(8)
		const ids = parents.map(i => i.id)

		expect(ids).toEqual([8, 4, '91064cee', 1])
	})

	it('addItem добавляет элемент в items', () => {
		store.addItem({ id: 9, parent: 4, label: 'Айтем 9' })

		expect(store.getItem(9)).toBeDefined()
		expect(store.getChildren(4).map(i => i.id)).toContain(9)
	})

	it('addItem выбрасывает ошибку при дублирующемся id', () => {
		expect(() =>
			store.addItem({ id: 1, parent: null, label: 'Ещё один Айтем' })
		).toThrow()
	})

	it('removeItem удаляет элемент и всех его потомков', () => {
		store.removeItem('91064cee')

		expect(store.getItem('91064cee')).toBeUndefined()
		expect(store.getItem(4)).toBeUndefined()
		expect(store.getItem(7)).toBeUndefined()
		expect(store.getItem(8)).toBeUndefined()

		expect(store.getChildren(1).map(i => i.id)).toEqual([3])
	})

	it('updateItem обновляет данные элемента', () => {
		store.updateItem({ id: 5, parent: '91064cee', label: 'Обновлённый Айтем' })

		expect(store.getItem(5)?.label).toBe('Обновлённый Айтем')
	})

	it('updateItem корректно меняет parent', () => {
		store.updateItem({ id: 5, parent: 4, label: 'Айтем 5' })

		expect(store.getChildren('91064cee').map(i => i.id)).not.toContain(5)
		expect(store.getChildren(4).map(i => i.id)).toContain(5)
	})
})
