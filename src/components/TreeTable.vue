<script setup lang="ts">
import { ClientSideRowModelModule, ModuleRegistry } from 'ag-grid-community'
import { TreeDataModule } from 'ag-grid-enterprise'
import { AgGridVue } from 'ag-grid-vue3'
import { ref } from 'vue'
import { items } from '../data/tree.data'
import { TreeStore } from '../domain/tree/TreeStore'

ModuleRegistry.registerModules([ClientSideRowModelModule, TreeDataModule])

const tree = new TreeStore(items)

const rowData = ref(
	items.map(item => ({
		...item,
		isGroup: tree.getChildren(item.id).length > 0
	}))
)

const autoGroupColumnDef = {
	headerName: 'Категория',
	width: 300,
	cellRendererParams: {
		suppressCount: true,
		innerRenderer: (params: any) => {
			const hasChildren = tree.getChildren(params.data.id).length > 0
			return hasChildren ? 'Группа' : 'Элемент'
		}
	}
}

const columnDefs = ref([
	{
		headerName: '№ п/п',
		width: 80,
		pinned: 'left',
		lockPinned: true,
		suppressMovable: true,
		valueGetter: params => params.node.rowIndex + 1
	},
	{
		headerName: 'Наименование',
		field: 'label',
		flex: 1
	}
])

const getDataPath = (data: any): string[] => {
	const path: string[] = []
	let currentId: string | number | null = data.id

	while (currentId) {
		const item = tree.getItem(currentId)
		if (!item) {
			break
		}

		path.unshift(item.label)
		currentId = item.parent
	}

	return path
}
</script>

<template>
	<ag-grid-vue
		class="ag-theme-quartz"
		style="height: 500px"
		:rowData="rowData"
		:columnDefs="columnDefs"
		:autoGroupColumnDef="autoGroupColumnDef"
		:treeData="true"
		:getDataPath="getDataPath"
		:groupDefaultExpanded="1"
	/>
</template>
