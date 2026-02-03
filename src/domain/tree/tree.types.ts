export type TreeItem = {
	id: Id
	parent: Id | null
	label: string
}

export type Id = number | string
