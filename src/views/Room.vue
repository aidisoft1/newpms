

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
      panel-key="room-filter"
      :filter-items="filterItems"
      :model="filterModel"
      v-model:open="filterPanelOpen"
      @search="onSearch"
      @reset="onReset"
      class="filter-action-panel-title"
    />
    <DataTableView
      ref="dataTableRef"
      api-url="/api/Room"
      :field-config="fieldConfig"
      row-key="Id"
      title="房间列表"
      :initial-fields="initialFields"
      :filter="filterModel"
      class="room-table-wrapper"
    />
    <!-- 新增/编辑弹窗 -->
    <a-modal v-model:visible="showModal" :title="modalType==='add' ? '新增房间' : '编辑房间'" @ok="handleOk" @cancel="handleCancel">
      <a-form :model="current">
        <a-form-item label="房间编号" required>
          <a-input v-model:value="current.RoomID" placeholder="请输入房间编号" :disabled="modalType==='edit'" />
        </a-form-item>
        <a-form-item label="房间名称" required>
          <a-input v-model:value="current.RoomName" placeholder="请输入房间名称" />
        </a-form-item>
        <a-form-item label="楼栋ID" required>
          <a-input-number v-model:value="current.Build_ID" :min="1" style="width:100%" placeholder="请输入楼栋ID" />
        </a-form-item>
        <a-form-item label="业主">
          <a-input v-model:value="current.OwnerName" placeholder="业主(可选)" />
        </a-form-item>
        <a-form-item label="建筑面积">
          <a-input v-model:value="current.RoomArea" placeholder="建筑面积(可选)" />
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
const filterPanelOpen = ref(true);
import CommonActionBar from '../components/CommonActionBar.vue';
import DataTableView from '../components/DataTableView.vue';
import FilterActionPanel from '../components/FilterActionPanel.vue';
import { message } from 'ant-design-vue';
import axios from 'axios';

const actionButtons = [
  { key: 'add', label: '新增', event: 'add', type: 'primary' },
  { key: 'import', label: '导入', event: 'import' },
  { key: 'export', label: '导出', event: 'export' },
  { key: 'print', label: '打印', event: 'print' }
];

// 字段配置和初始字段可根据实际房间数据结构调整
const fieldConfig = {
  Id: { label: 'ID', type: 'integer', required: true },
  RoomID: { label: '房间编号', type: 'string', required: true },
  RoomName: { label: '房间名称', type: 'string', required: true },
  Build_ID: { label: '楼栋ID', type: 'integer', required: true },
  OwnerName: { label: '业主', type: 'string' },
  RoomArea: { label: '建筑面积', type: 'string' },
  Note: { label: '备注', type: 'string' }
};
const initialFields = ['Id', 'RoomID', 'RoomName', 'Build_ID', 'OwnerName', 'RoomArea', 'Note'];

// 房间筛选项配置
const filterItems = [
  { field: 'RoomName', label: '房间名称', component: 'a-input' },
  { field: 'RoomID', label: '房间编号', component: 'a-input' },
  { field: 'OwnerName', label: '业主', component: 'a-input' },
  { field: 'Build_ID', label: '楼栋ID', component: 'a-input' },
  { field: 'Note', label: '备注', component: 'a-input' }
];
const filterModel: { [key: string]: string } = reactive({ RoomName: '', RoomID: '', OwnerName: '', Build_ID: '', Note: '' });

function onSearch() {
  if (dataTableRef.value && typeof dataTableRef.value.reload === 'function') {
    dataTableRef.value.reload();
  }
}
function onReset() {
  Object.keys(filterModel).forEach(key => filterModel[key] = '');
}

const dataTableRef = ref();

function onExport() {
  const table = document.querySelector('.ant-table-wrapper table');
  if (!table) {
    message.warning('无可导出的数据');
    return;
  }
  let csv = '';
  const headers = table.querySelectorAll('thead tr th');
  csv += Array.from(headers).map(th => '"' + (th.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach(tr => {
    const cells = tr.querySelectorAll('td');
    csv += Array.from(cells).map(td => '"' + (td.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  });
  if (!rows.length) {
    message.warning('无可导出的数据');
    return;
  }
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '房间导出数据.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function onImport(file: File) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    const content = e.target?.result as string;
    if (!content) {
      message.error('文件内容为空');
      return;
    }
    const lines = content.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) {
      message.error('文件内容格式不正确');
      return;
    }
    const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
    const requiredFields = ['RoomID', 'RoomName', 'Build_ID'];
    for (const f of requiredFields) {
      if (!headers.includes(f)) {
        message.error(`缺少必填字段：${f}`);
        return;
      }
    }
    const data = lines.slice(1).map(line => {
      const cells = line.split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      const row: any = {};
      headers.forEach((h, i) => row[h] = cells[i] ?? '');
      return row;
    }).filter(row => row.RoomID && row.RoomName && row.Build_ID);
    if (!data.length) {
      message.error('无有效数据可导入');
      return;
    }
    try {
      await axios.post('/api/Room/batch', data);
      message.success(`成功导入${data.length}条房间数据`);
      if (dataTableRef.value && typeof dataTableRef.value.reload === 'function') {
        dataTableRef.value.reload();
      }
    } catch (err: any) {
      message.error('导入失败：' + (err?.response?.data?.error || err.message));
    }
  };
  reader.readAsText(file);
}

const showModal = ref(false);
const current: any = reactive({});
const modalType = ref<'add'|'edit'>('add');

function onAdd() {
  Object.keys(current).forEach(key => delete current[key]);
  modalType.value = 'add';
  showModal.value = true;
}

function onEdit(record: any) {
  Object.keys(current).forEach(key => delete current[key]);
  Object.assign(current, record);
  modalType.value = 'edit';
  showModal.value = true;
}

async function handleOk() {
  if (!current.RoomID) {
    message.error('请填写房间编号');
    return;
  }
  if (!current.RoomName) {
    message.error('请填写房间名称');
    return;
  }
  let buildId = Number(current.Build_ID);
  if (!buildId || buildId <= 0 || isNaN(buildId)) {
    message.error('请填写正确的楼栋ID');
    return;
  }
  current.Build_ID = buildId;
  try {
    if (modalType.value === 'add') {
      await axios.post('/api/Room', current);
      message.success('新增成功');
    } else {
      await axios.put(`/api/Room/${current.Id}`, current);
      message.success('编辑成功');
    }
    showModal.value = false;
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
  const table = document.querySelector('.room-table-wrapper .ant-table-wrapper');
  if (!table) {
    message.warning('未找到表格内容');
    return;
  }
  const printWindow = window.open('', '', 'width=900,height=600');
  if (printWindow) {
    printWindow.document.write('<html><head><title>打印</title>');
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
  // 可扩展其它打印逻辑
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