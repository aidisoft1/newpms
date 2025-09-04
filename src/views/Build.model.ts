import { ref } from 'vue';
import { message } from 'ant-design-vue';
import axios from 'axios';

// Model: 数据模型
export const filterModel = ref<Record<string, any>>({ BuildName: '', BuildID: '', Note: '' });
export const fieldConfig = {
  Id: { label: 'ID', type: 'integer', required: true },
  BuildID: { label: '楼栋编号', type: 'string', required: true },
  BuildName: { label: '楼栋名称', type: 'string', required: true },
  Garden_ID: { label: '园区ID', type: 'integer', required: true },
  Note: { label: '备注', type: 'string' }
};
export const initialFields = ['Id', 'BuildID', 'BuildName', 'Garden_ID', 'Note'];
export const actionButtons = [
  { key: 'add', label: '新增', event: 'add', type: 'primary' },
  { key: 'import', label: '导入', event: 'import' },
  { key: 'export', label: '导出', event: 'export' },
  { key: 'print', label: '打印', event: 'print' }
];
export const filterItems = [
  { field: 'BuildName', label: '楼栋名称', component: 'a-input' },
  { field: 'BuildID', label: '楼栋编号', component: 'a-input' },
  { field: 'Note', label: '备注', component: 'a-input' }
];
export const showModal = ref(false);
export const current = ref<any>({});
export const modalType = ref<'add'|'edit'>('add');
export const dataTableRef = ref();

// ViewModel: 业务逻辑
export function onSearch() {
  dataTableRef.value?.reload?.();
}
export function onReset() {
  Object.keys(filterModel.value).forEach(key => filterModel.value[key] = '');
}
export function onAdd() {
  current.value = {};
  modalType.value = 'add';
  showModal.value = true;
}
export function onEdit(record: any) {
  current.value = { ...record };
  modalType.value = 'edit';
  showModal.value = true;
}
export async function handleOk() {
  if (!current.value.BuildID) return message.error('请填写楼栋编号');
  if (!current.value.BuildName) return message.error('请填写楼栋名称');
  let gardenId = Number(current.value.Garden_ID);
  if (!gardenId || gardenId <= 0 || isNaN(gardenId)) return message.error('请填写正确的园区ID');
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
    dataTableRef.value?.reload?.();
  } catch (e: any) {
    message.error((modalType.value==='add'?'新增':'编辑')+'失败: ' + (e?.response?.data?.error || e.message));
  }
}
export function handleCancel() {
  showModal.value = false;
}
export function handlePrint() {
  const table = document.querySelector('.ant-table-wrapper');
  if (!table) return message.warning('未找到表格内容');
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
export function onExport() {
  const table = document.querySelector('.ant-table-wrapper table');
  if (!table) return message.warning('无可导出的数据');
  let csv = '';
  const headers = table.querySelectorAll('thead tr th');
  csv += Array.from(headers).map(th => '"' + (th.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach(tr => {
    const cells = tr.querySelectorAll('td');
    csv += Array.from(cells).map(td => '"' + (td.textContent?.trim().replace(/"/g,'""') || '') + '"').join(',') + '\r\n';
  });
  if (!rows.length) return message.warning('无可导出的数据');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '楼栋导出数据.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
