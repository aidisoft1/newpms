

<template>
	<div class="customer-page">
		<CommonActionBar :action-buttons="actionButtons" @print2="handlePrint2" />
		<FilterActionPanel
			panel-title="筛选与查询"
			panel-key="customer-filter"
			:filter-items="filterItems"
			:model="filterModel"
			@search="onSearch"
			@reset="onReset"
			class="filter-action-panel-title"
		/>
		<DataTableView
			ref="dataTableRef"
			api-url="/api/customer"
			:field-config="fieldConfig"
			row-key="Id"
			title="客户信息"
			:initial-fields="initialFields"
			:filter="filterModel"
		/>
		<PrintTable
			ref="printTableRef"
			:columns="printColumns"
			:dataSource="printData"
			print-title="客户信息打印"
		/>
	</div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import CommonActionBar from '../components/CommonActionBar.vue';
import FilterActionPanel from '../components/FilterActionPanel.vue';
import DataTableView from '../components/DataTableView.vue';
import PrintTable from '../components/PrintTable.vue';

const actionButtons = [
	{ key: 'add', label: '新增', event: 'add', type: 'primary' },
	{ key: 'import', label: '导入', event: 'import' },
	{ key: 'export', label: '导出', event: 'export' },
	{ key: 'print', label: '打印', event: 'print' }
];

const filterItems = [
	{ field: 'Name', label: '客户名称', component: 'a-input', props: { style: 'width:140px' } },
	{ field: 'Phone', label: '联系电话', component: 'a-input', props: { style: 'width:140px' } },
	{ field: 'CertNo', label: '证件号', component: 'a-input', props: { style: 'width:180px' } }
];
const filterModel = ref({ Name: '', Phone: '', CertNo: '' });

const fieldConfig = {
	Name: { type: 'string', required: true, label: '客户名称' },
	Phone: { type: 'string', required: true, label: '联系电话' },
	CertNo: { type: 'string', required: false, label: '证件号' },
	Gender: { type: 'string', required: false, label: '性别' },
	CreatedAt: { type: 'string', required: false, label: '创建时间' }
};
const initialFields = ['Name', 'Phone', 'CertNo', 'Gender', 'CreatedAt'];

const dataTableRef = ref();
const printTableRef = ref();
const printColumns = ref<any[]>([]);
const printData = ref<any[]>([]);

function onSearch() {
	// DataTableView 通过 filterModel 响应式自动刷新，无需额外处理
}
function onReset() {
	Object.keys(filterModel.value).forEach(key => {
		filterModel.value[key as keyof typeof filterModel.value] = '';
	});
}

function handlePrint2() {
	// 同步表格数据到 PrintTable 并打印
	if (dataTableRef.value) {
		if (typeof dataTableRef.value.getPrintColumns === 'function') {
			const cols = dataTableRef.value.getPrintColumns();
			printColumns.value = Array.isArray(cols) ? cols.slice() : [];
		} else if (Array.isArray(dataTableRef.value.columns)) {
			printColumns.value = dataTableRef.value.columns.slice();
		}
		if (typeof dataTableRef.value.getPrintData === 'function') {
			const rows = dataTableRef.value.getPrintData();
			printData.value = Array.isArray(rows) ? rows.slice() : [];
		} else if (Array.isArray(dataTableRef.value.pagedAreas)) {
			printData.value = dataTableRef.value.pagedAreas.slice();
		}
	}
	nextTick(() => {
		printTableRef.value?.print();
	});
}
</script>
<style scoped>
.customer-page {
	padding: 18px 18px 0 18px;
	background: #f7f8fa;
}
.filter-action-panel-title :deep(.ant-collapse-header) {
	font-size: 9pt !important;
}
:deep(.ant-table),
:deep(.ant-btn),
:deep(.ant-input),
:deep(.ant-select),
:deep(.ant-form),
:deep(.ant-modal),
:deep(.ant-collapse) {
	font-size: 9pt !important;
}
</style>
