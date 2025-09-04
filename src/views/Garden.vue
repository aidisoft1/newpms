<template>
  <div style="padding: 24px; display: flex;">
    <div style="flex:1;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <a-button type="primary" @click="onAdd"><PlusOutlined /> 新增</a-button>
        <a-button @click="onExport" style="background:#f6ffed;border:1px solid #b7eb8f;color:#389e0d;"><span class="anticon anticon-download" style="margin-right:4px;"></span>导出CSV</a-button>
      </div>
      <FilterActionPanel
        panel-title="查询"
        panel-key="garden-filter"
        :filter-items="filterItems"
        :model="filterModel"
        @search="onQuery"
        @reset="onReset"
      />
  <a-table :columns="columns" :data-source="pagedAreas" row-key="Id" bordered :pagination="false">
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'actions'">
        <a-space size="small">
          <a-tooltip title="查看详情">
            <a-button type="text" size="small" @click="onView(record)"><SearchOutlined /></a-button>
          </a-tooltip>
          <a-tooltip title="编辑信息">
            <a-button type="text" size="small" @click="onEdit(record)"><EditOutlined /></a-button>
          </a-tooltip>
          <a-popconfirm title="确定要删除这条记录吗？" @confirm="() => onDelete(record.Id)">
            <a-tooltip title="删除此项">
              <a-button type="text" size="small" danger style="color:#ff4d4f;"><DeleteOutlined /></a-button>
            </a-tooltip>
          </a-popconfirm>
        </a-space>
      </template>
    </template>
  </a-table>
      <!-- 分页控件 -->
      <div style="display:flex;align-items:center;gap:12px;margin:16px 0 0 0;">
        <a-button @click="goToPage(1)" :disabled="pageIndex===1">首页</a-button>
        <a-button @click="goToPage(pageIndex-1)" :disabled="pageIndex===1">上一页</a-button>
        <span>第 {{pageIndex}} / {{totalPages}} 页</span>
        <a-button @click="goToPage(pageIndex+1)" :disabled="pageIndex===totalPages">下一页</a-button>
        <a-button @click="goToPage(totalPages)" :disabled="pageIndex===totalPages">尾页</a-button>
        <span>跳转到</span>
        <a-input-number v-model:value="jumpPage" :min="1" :max="totalPages" style="width:60px" @change="onJumpPage" />
        <span>每页</span>
        <a-select v-model:value="pageSize" style="width:80px" @change="onPageSizeChange">
          <a-select-option :value="10">10行</a-select-option>
          <a-select-option :value="50">50行</a-select-option>
          <a-select-option :value="100">100行</a-select-option>
        </a-select>
        <span>共 {{areas.length}} 条</span>
      </div>
    </div>
    <!-- 右侧过滤与操作区 -->
  <!-- 右侧区域已移除 -->
    <!-- 新增/编辑/查看 弹窗 -->
    <a-modal v-model:visible="showModal" :title="modalType==='add' ? '新增' : modalType==='edit' ? '编辑' : '查看'" @ok="handleOk" @cancel="handleCancel" :footer="modalType==='view' ? null : undefined">
      <a-form :model="current">
        <template v-for="field in formFields" :key="field">
          <a-form-item
            v-if="field !== 'Id'"
            :label="fieldConfig[field]?.label || field"
            :rules="fieldConfig[field]?.required ? [{ required: true, message: '请输入' + (fieldConfig[field]?.label || field) }] : []"
          >
            <template v-if="fieldConfig[field]?.type === 'boolean'">
              <a-switch v-model:checked="current[field]" :disabled="modalType==='view'" />
            </template>
            <template v-else-if="fieldConfig[field]?.type === 'datetime'">
              <a-date-picker
                v-model:value="current[field]"
                :show-time="true"
                value-format="YYYY-MM-DD HH:mm:ss"
                :disabled="modalType==='view'"
                style="width:100%;"
              />
            </template>
            <template v-else-if="fieldConfig[field]?.type === 'date'">
              <a-date-picker
                v-model:value="current[field]"
                value-format="YYYY-MM-DD"
                :disabled="modalType==='view'"
                style="width:100%;"
              />
            </template>
            <template v-else-if="fieldConfig[field]?.type === 'number'">
              <a-input-number
                v-model:value="current[field]"
                :min="fieldConfig[field]?.min"
                :disabled="modalType==='view'"
                style="width:100%;"
              />
            </template>
            <template v-else-if="fieldConfig[field]?.type === 'integer'">
              <a-input-number
                v-model:value="current[field]"
                :min="fieldConfig[field]?.min"
                :step="1"
                :disabled="modalType==='view'"
                style="width:100%;"
              />
            </template>
            <template v-else>
              <a-input v-model:value="current[field]" :disabled="modalType==='view'" :placeholder="'请输入'+(fieldConfig[field]?.label || field)" />
            </template>
          </a-form-item>
        </template>
      </a-form>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
function onAdd() {
  current.value = {};
  modalType.value = 'add';
  showModal.value = true;
}
import FilterActionPanel from '../components/FilterActionPanel.vue';
// 筛选项配置
const filterItems = [
  { field: 'Name', label: '名称', component: 'a-input' },
  { field: 'Number', label: '编号', component: 'a-input' }
];
import { reactive } from 'vue';
const filterModel = reactive({ Name: '', Number: '' });
function onReset() {
  filterModel.Name = '';
  filterModel.Number = '';
}
// 右侧操作区功能：对当前筛选结果的第一个数据进行操作
const getFirstFiltered = () => {
  let filtered = areas.value;
  if (filterName.value) {
    filtered = filtered.filter(a => a.Name && a.Name.includes(filterName.value));
  }
  if (filterNumber.value) {
    filtered = filtered.filter(a => a.Number && a.Number.includes(filterNumber.value));
  }
  return filtered[0];
};

const onViewFirst = () => {
  const first = getFirstFiltered();
  if (!first) return message.warning('无可查看数据');
  onView(first);
};
const onEditFirst = () => {
  const first = getFirstFiltered();
  if (!first) return message.warning('无可修改数据');
  onEdit(first);
};
const onDeleteFirst = () => {
  const first = getFirstFiltered();
  if (!first) return message.warning('无可删除数据');
  onDelete(first.Id);
};
// 导出功能
function onExport() {
  // 获取当前筛选后的数据
  let filtered = areas.value;
  if (filterName.value) {
    filtered = filtered.filter(a => a.Name && a.Name.includes(filterName.value));
  }
  if (filterNumber.value) {
    filtered = filtered.filter(a => a.Number && a.Number.includes(filterNumber.value));
  }
  if (!filtered.length) {
    return message.warning('无可导出数据');
  }
  // 生成CSV
  const keys = Object.keys(filtered[0]);
  const csv = [keys.join(',')].concat(filtered.map(row => keys.map(k => `"${(row[k]??'').toString().replace(/"/g,'""')}"`).join(','))).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '数据导出.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
// 过滤相关
const filterName = ref('');
const filterNumber = ref('');


// 保证 getChineseLabel 在所有用到它的代码之前
function getChineseLabel(key: string) {
  const map: Record<string, string> = {
    Name: '管理区名称',
    Number: '管理区编号',
    GardenID: '园区编号',
    Area: '面积(㎡)',
    Note: '备注',
    IsActive: '是否启用',
    CreatedAt: '创建时间',
    Count: '数量',
    ExpireDate: '到期日'
  };
  return map[key] || key;
}

import { ref, onMounted, computed } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue';
import axios from 'axios';
import { DatePicker, InputNumber, Input, Switch } from 'ant-design-vue';
import dayjs from 'dayjs';

// 字段类型配置（可根据实际API字段名扩展）
const fieldConfig: Record<string, any> = {
  IsActive: { type: 'boolean', required: false, label: '是否启用' },
  CreatedAt: { type: 'datetime', required: false, label: '创建时间' },
  Area: { type: 'number', required: true, label: '面积(㎡)', min: 0 },
  Count: { type: 'integer', required: false, label: '数量', min: 0 },
  Name: { type: 'string', required: true, label: '管理区名称' },
  Number: { type: 'string', required: true, label: '管理区编号' },
  Note: { type: 'string', required: false, label: '备注' },
  ExpireDate: { type: 'date', required: false, label: '到期日' },
  GardenID: { type: 'string', required: true, label: '园区编号' },
};

 


// 只显示指定字段
const displayFields = ['Id', 'Number', 'GardenID', 'Name', 'Note'];
const formFields = ref<string[]>([...displayFields]);
const columns = ref<any[]>(displayFields.map(key => ({
  title: fieldConfig[key]?.label || getChineseLabel(key),
  dataIndex: key,
  key
})));
columns.value.push({
  title: '操作',
  key: 'actions',
  width: 180
});
const areas = ref<any[]>([]);
const current = ref<any>({});
const showModal = ref(false);
const modalType = ref<'add'|'edit'|'view'>('add');

// 分页相关
const pageIndex = ref(1);
const pageSize = ref(10);
const jumpPage = ref(1);
const filteredAreas = ref<any[]>([]);
const pagedAreas = computed(() => {
  const start = (pageIndex.value-1)*pageSize.value;
  return filteredAreas.value.slice(start, start+pageSize.value);
});

async function onQuery() {
  try {
    // 构建查询参数
  const params: Record<string, any> = {};
  if (filterName.value) params.name = filterName.value;
  if (filterNumber.value) params.number = filterNumber.value;
    const { data } = await axios.get('/api/Garden', { params });
    areas.value = data;
    let filtered = data;
    filteredAreas.value = filtered;
    pageIndex.value = 1;
    jumpPage.value = 1;
    // 只显示指定字段
    if (data && data.length > 0) {
      formFields.value = [...displayFields];
      columns.value = displayFields.map(key => ({
        title: fieldConfig[key]?.label || getChineseLabel(key),
        dataIndex: key,
        key
      }));
      columns.value.push({
        title: '操作',
        key: 'actions',
        width: 180
      });
    } else {
      columns.value = [];
      formFields.value = [];
    }
  } catch (e) {
    message.error('查询失败');
  }
}
const totalPages = computed(() => Math.max(1, Math.ceil(areas.value.length/pageSize.value)));

function goToPage(page: number) {
  if (page<1) page = 1;
  if (page>totalPages.value) page = totalPages.value;
  pageIndex.value = page;
  jumpPage.value = page;
}
function onJumpPage(val: number) {
  if (!val) return;
  goToPage(val);
}
function onPageSizeChange() {
  pageIndex.value = 1;
  jumpPage.value = 1;
}

// 获取数据和动态列
async function fetchAreas() {
  try {
    const { data } = await axios.get('/api/Garden');
  areas.value = data;
  pageIndex.value = 1;
  jumpPage.value = 1;
    // 只显示指定字段
    if (data && data.length > 0) {
      formFields.value = [...displayFields];
      columns.value = displayFields.map(key => ({
        title: fieldConfig[key]?.label || getChineseLabel(key),
        dataIndex: key,
        key
      }));
      columns.value.push({
        title: '操作',
        key: 'actions',
        width: 180
      });
    } else {
      columns.value = [];
      formFields.value = [];
    }
  } catch (e) {
    message.error('获取数据失败');
  }
}



function onEdit(record: any) {
  modalType.value = 'edit';
  current.value = { ...record };
  showModal.value = true;
}

function onView(record: any) {
  modalType.value = 'view';
  current.value = { ...record };
  showModal.value = true;
}

async function onDelete(id: number) {
  try {
    await axios.delete(`/api/Garden/${id}`);
    message.success('删除成功');
    await onQuery();
  } catch (e) {
    message.error('删除失败');
  }
}

async function handleOk() {
  if (modalType.value === 'add') {
    try {
      await axios.post('/api/Garden', current.value);
      message.success('新增成功');
      showModal.value = false;
  fetchAreas();
    } catch (e) {
      message.error('新增失败');
    }
  } else if (modalType.value === 'edit') {
    try {
      await axios.put(`/api/Garden/${current.value.Id}`, current.value);
      message.success('编辑成功');
      showModal.value = false;
      await onQuery();
    } catch (e) {
      message.error('编辑失败');
    }
  } else {
    showModal.value = false;
  }
}

function handleCancel() {
  showModal.value = false;
}


</script>

<style scoped>
</style>
////