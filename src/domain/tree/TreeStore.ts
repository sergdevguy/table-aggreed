import type { Id, TreeItem } from './tree.types'

export class TreeStore<T extends TreeItem> {
	private items: T[]
	private itemsMap: Map<Id, T>
	private childrenMap: Map<Id | null, T[]>

	constructor(items: T[]) {
		this.items = [...items]
		this.itemsMap = new Map()
		this.childrenMap = new Map()

		for (const item of items) {
			this.itemsMap.set(item.id, item)

			const parentId = item.parent
			if (!this.childrenMap.has(parentId)) {
				this.childrenMap.set(parentId, [])
			}
			this.childrenMap.get(parentId)!.push(item)
		}
	}

	/** return initial array */
	getAll(): T[] {
		return this.items
	}

	/** return object by id */
	getItem(id: Id): T | undefined {
		return this.itemsMap.get(id)
	}

	/** return array of ONLY children elements or [] */
	getChildren(id: Id): T[] {
		return this.childrenMap.get(id) ?? []
	}

	/** return array of ALL children elements or [] */
	getAllChildren(id: Id): T[] {
		const result: T[] = []
		const stack = [...this.getChildren(id)]

		while (stack.length) {
			const item = stack.pop()!
			result.push(item)

			const children = this.getChildren(item.id)
			if (children.length) {
				stack.push(...children)
			}
		}

		return result
	}

	/** return array of all parents from itself to root in order or []  */
	getAllParents(id: Id): T[] {
		const result: T[] = []
		let current = this.getItem(id)

		while (current) {
			result.push(current)
			if (current.parent !== null) {
				current = this.getItem(current.parent)
			} else {
				current = undefined
			}
		}

		return result
	}

	addItem(item: T) {
		if (this.itemsMap.has(item.id)) {
			throw new Error('Item already exist')
		}

		this.items.push(item)
		this.itemsMap.set(item.id, item)

		const parentId = item.parent
		if (!this.childrenMap.has(parentId)) {
			this.childrenMap.set(parentId, [])
		}
		this.childrenMap.get(parentId)!.push(item)
	}

	/** delete item and all its children */
	removeItem(id: Id) {
		const toRemove = [id, ...this.getAllChildren(id).map(i => i.id)]

		for (const removeId of toRemove) {
			const item = this.itemsMap.get(removeId)
			if (!item) {
				continue
			}

			this.itemsMap.delete(removeId)

			const parentChilren = this.childrenMap.get(item.parent)
			if (parentChilren) {
				this.childrenMap.set(
					item.parent,
					parentChilren.filter(i => i.id !== removeId)
				)
			}

			this.childrenMap.delete(removeId)
		}

		this.items = this.items.filter(i => !toRemove.includes(i.id))
	}

	updateItem(updated: T) {
		const existing = this.itemsMap.get(updated.id)
		if (!existing) {
			return
		}

		if (existing.parent !== updated.parent) {
			const oldParentChildren = this.childrenMap.get(existing.parent)
			if (oldParentChildren) {
				this.childrenMap.set(
					existing.parent,
					oldParentChildren.filter(i => i.id !== existing.id)
				)
			}

			if (!this.childrenMap.has(updated.parent)) {
				this.childrenMap.set(updated.parent, [])
			}
			this.childrenMap.get(updated.parent)!.push(updated)
		}

		Object.assign(existing, updated)
	}
}
