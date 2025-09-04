<template>
  <div>
  <CommonActionBar
    :action-buttons="actionButtons"
    @add="onAdd"
    @print="handlePrint"
    @export="onExport"
    @import="onImport"
  />

    <FilterActionPanel
      panel-title="筛选与查询"
      panel-key="build-filter"
      :filter-items="filterItems"
      :model="filterModel"
      v-model:open="filterPanelOpen"
      @search="onSearch"
      @reset="onReset"
      class="filter-action-panel-title"
    />
    <DataTableView
      ref="dataTableRef"
      api-url="/api/Build"
      :field-config="{}"
      row-key="Id"
      title="楼栋列表"
      :filter="filterModel"
      class="build-table-wrapper"
    />
    <!-- 新增/编辑弹窗 -->
    <a-modal v-model:visible="showModal" :title="modalType==='add' ? '新增楼栋' : '编辑楼栋'" @ok="handleOk" @cancel="handleCancel">
      <a-form :model="current">
        <a-form-item label="楼栋编号" required>
          <a-input v-model:value="current.BuildID" placeholder="请输入楼栋编号" :disabled="modalType==='edit'" />
        </a-form-item>
        <a-form-item label="楼栋名称" required>
          <a-input v-model:value="current.BuildName" placeholder="请输入楼栋名称" />
        </a-form-item>
        <a-form-item label="园区ID" required>
          <a-input-number v-model:value="current.Garden_ID" :min="1" style="width:100%" placeholder="请输入园区ID" />
        </a-form-item>
        <a-form-item label="备注">
          <a-input v-model:value="current.Note" placeholder="备注(可选)" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">


import { ref, nextTick, reactive } from 'vue';
import CommonActionBar from '../components/CommonActionBar.vue';
import DataTableView from '../components/DataTableView.vue';
import FilterActionPanel from '../components/FilterActionPanel.vue';
import { message } from 'ant-design-vue';
import axios from 'axios';

const filterPanelOpen = ref(true);
const actionButtons = [
  { key: 'add', label: '新增', event: 'add', type: 'primary' },
  { key: 'import', label: '导入', event: 'import' },
  { key: 'export', label: '导出', event: 'export' },
  { key: 'print', label: '打印', event: 'print' }
];

// 字段配置和 initialFields 已移除，表格字段自动生成

// 楼栋筛选项配置
const filterItems = [
  { field: 'BuildName', label: '楼栋名称', component: 'a-input' },
  { field: 'BuildID', label: '楼栋编号', component: 'a-input' },
  { field: 'Note', label: '备注', component: 'a-input' }
];
const filterModel: { [key: string]: string } = reactive({ BuildName: '', BuildID: '', Note: '' });

function onSearch() {
  // 主动刷新表格
  if (dataTableRef.value && typeof dataTableRef.value.reload === 'function') {
    dataTableRef.value.reload();
  }
}
function onReset() {
  Object.keys(filterModel).forEach(key => filterModel[key] = '');
  // 仅清空筛选条件，不自动刷新表格，需手动点查询
}

// 打印/导出相关（已移除 PrintTable 组件，仅保留 dataTableRef 以便后续扩展）
const dataTableRef = ref();

// 导出功能：收集表格数据并暴露给 CommonActionBar
function onExport() {
  // 直接从 DOM 获取表格内容导出
  const table = document.querySelector('.ant-table-wrapper table');
  if (!table) {
    message.warning('无可导出的数据');
    return;
  }
  let csv = '';
  // 导出表头
  const headers = table.querySelectorAll('thead tr th');
  csv += Array.from(headers).map(th => '"' + (th.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  // 导出表体
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach(tr => {
    const cells = tr.querySelectorAll('td');
    csv += Array.from(cells).map(td => '"' + (td.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  });
  if (!rows.length) {
    message.warning('无可导出的数据');
    return;
  }
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '楼栋导出数据.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 导入功能：父组件接收文件对象
async function onImport(file: File) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    const content = e.target?.result as string;
    if (!content) {
      message.error('文件内容为空');
      return;
    }
    // 简单CSV解析（假设无逗号嵌套/转义）
    const lines = content.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) {
      message.error('文件内容格式不正确');
      return;
    }
    // 解析表头
    const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
    // 检查表头字段
    const requiredFields = ['BuildID', 'BuildName', 'Garden_ID'];
    for (const f of requiredFields) {
      if (!headers.includes(f)) {
        message.error(`缺少必填字段：${f}`);
        return;
      }
    }
    // 解析数据行
    const data = lines.slice(1).map(line => {
      const cells = line.split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      const row: any = {};
      headers.forEach((h, i) => row[h] = cells[i] ?? '');
      return row;
    }).filter(row => row.BuildID && row.BuildName && row.Garden_ID);
    if (!data.length) {
      message.error('无有效数据可导入');
      return;
    }
    // 批量导入
    try {
      await axios.post('/api/Build/batch', data);
      message.success(`成功导入${data.length}条楼栋数据`);
      // 刷新表格
      if (dataTableRef.value && typeof dataTableRef.value.reload === 'function') {
        dataTableRef.value.reload();
      }
    } catch (err: any) {
      message.error('导入失败：' + (err?.response?.data?.error || err.message));
    }
  };
  reader.readAsText(file);
}

// 新增/编辑弹窗相关
const showModal = ref(false);
const current = ref<any>({});
const modalType = ref<'add'|'edit'>('add');

function onAdd() {
  current.value = {};
  modalType.value = 'add';
  showModal.value = true;
}

// 编辑入口，供 DataTableView 触发
function onEdit(record: any) {
  current.value = { ...record };
  modalType.value = 'edit';
  showModal.value = true;
}

async function handleOk() {
  // 前端必填校验
  if (!current.value.BuildID) {
    message.error('请填写楼栋编号');
    return;
  }
  if (!current.value.BuildName) {
    message.error('请填写楼栋名称');
    return;
  }
  // 保证园区ID为正整数
  let gardenId = Number(current.value.Garden_ID);
  if (!gardenId || gardenId <= 0 || isNaN(gardenId)) {
    message.error('请填写正确的园区ID');
    return;
  }
  current.value.Garden_ID = gardenId;
  try {
    if (modalType.value === 'add') {
      await axios.post('/api/Build', current.value);
      message.success('新增成功');
    } else {
      await axios.put(`/api/Build/${current.value.Id}`, current.value);
      message.success('编辑成功');
    }
    showModal.value = false;
    // 刷新表格
    if (dataTableRef.value && typeof dataTableRef.value.reload === 'function') {
      dataTableRef.value.reload();
    }
  } catch (e: any) {
    message.error((modalType.value==='add'?'新增':'编辑')+'失败: ' + (e?.response?.data?.error || e.message));
  }
}

function handleCancel() {
  showModal.value = false;
}

function handlePrint() {
  // 只打印本页面表格区域
  const table = document.querySelector('.build-table-wrapper .ant-table-wrapper');
  if (!table) {
    message.warning('未找到表格内容');
    return;
  }
  const printWindow = window.open('', '', 'width=900,height=600');
  if (printWindow) {
    printWindow.document.write('<html><head><title>打印</title>');
    // 可引入样式
    const styleTags = Array.from(document.querySelectorAll('style,link[rel=stylesheet]'));
    styleTags.forEach(tag => printWindow.document.write(tag.outerHTML));
    printWindow.document.write('</head><body>');
    printWindow.document.write(table.outerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  }
}

function handlePrint2() {
  // 此处可扩展为直接导出表格或其它打印逻辑
}
</script>

<style scoped>
div {
  color: #42b983;
  font-size: 9pt;
}
.filter-action-panel-title :deep(.ant-collapse-header) {
  font-size: 9pt !important;
}

/* 统一 DataTableView、按钮等字体 */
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
