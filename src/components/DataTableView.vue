import { defineExpose } from 'vue';
// 供父组件调用刷新
function reload() {
  fetchAreas();
}
defineExpose({ reload });
<template>
  <div style="padding: 24px; display: flex;">
    <div style="flex:1;">
      <div style="margin-bottom:12px;">
        <PrintTable
          ref="printTableRef"
          :columns="printColumns"
          :dataSource="pagedAreas"
        />
      </div>
      <a-table :columns="columns" :data-source="pagedAreas" :row-key="rowKey" bordered :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'actions'">
            <a-space size="small">
              <a-tooltip title="查看详情">
                <a-button type="text" size="small" @click="onView(record)"><SearchOutlined /></a-button>
              </a-tooltip>
              <a-tooltip title="编辑信息">
                <a-button type="text" size="small" @click="onEdit(record)"><EditOutlined /></a-button>
              </a-tooltip>
              <a-popconfirm title="确定要删除这条记录吗？" @confirm="() => onDelete(record[rowKey])">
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
    <!-- 新增/编辑/查看 弹窗 -->
    <a-modal v-model:visible="showModal" :title="modalType==='add' ? '新增' : modalType==='edit' ? '编辑' : '查看'" @ok="handleOk" @cancel="handleCancel" :footer="modalType==='view' ? null : undefined">
      <a-form :model="current">
        <template v-for="field in formFields" :key="field">
          <a-form-item
            v-if="field !== rowKey"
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
import { ref, computed } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue';
import axios from 'axios';
import PrintTable from './PrintTable.vue';

const props = defineProps<{
  apiUrl: string,
  fieldConfig: Record<string, any>,
  rowKey?: string,
  title?: string,
  initialFields?: string[],
  filter?: Record<string, any>
}>();

const rowKey = props.rowKey || 'Id';
const columns = ref<any[]>([]);
const areas = ref<any[]>([]);
const current = ref<any>({});
const showModal = ref(false);
const modalType = ref<'add'|'edit'|'view'>('add');
const formFields = ref<string[]>([]);

if (props.initialFields && props.initialFields.length > 0) {
  formFields.value = props.initialFields;
  columns.value = props.initialFields.map(key => ({
    title: props.fieldConfig[key]?.label || key,
    dataIndex: key,
    key
  }));
  columns.value.push({
    title: '操作',
    key: 'actions',
    width: 180
  });
}

const pageIndex = ref(1);
const pageSize = ref(10);
const jumpPage = ref(1);
const pagedAreas = computed(() => {
  const start = (pageIndex.value-1)*pageSize.value;
  return areas.value.slice(start, start+pageSize.value);
});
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

async function fetchAreas() {
  try {
    // 支持 filter 查询参数
    let params: Record<string, any> = {};
    if (props.filter && typeof props.filter === 'object') {
      Object.keys(props.filter).forEach((k) => {
        const val = (props.filter as Record<string, any>)[k];
        if (val !== '' && val !== undefined && val !== null) {
          params[k] = val;
        }
      });
    }
    const { data } = await axios.get(props.apiUrl, { params });
    areas.value = data;
    pageIndex.value = 1;
    jumpPage.value = 1;
    if (data && data.length > 0) {
      const keys = Object.keys(data[0]);
      // 自动推断类型和顺序
      formFields.value = keys;
      columns.value = keys.filter(key => key.toLowerCase() !== 'id').map(key => {
        // 自动推断类型
        let type = typeof data[0][key];
        let width = 120;
        if (type === 'number') width = 100;
        // 简单判断日期类型
        if (data[0][key] && typeof data[0][key] === 'string' && /\d{4}-\d{2}-\d{2}/.test(data[0][key])) width = 160;
        if (String(key).length > 10) width = 160;
        return {
          title: key,
          dataIndex: key,
          key,
          width
        };
      });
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

function onAdd() {
  modalType.value = 'add';
  current.value = {};
  showModal.value = true;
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
async function onDelete(id: number|string) {
  try {
    await axios.delete(`${props.apiUrl}/${id}`);
    message.success('删除成功');
    fetchAreas();
  } catch (e) {
    message.error('删除失败');
  }
}
async function handleOk() {
  if (modalType.value === 'add') {
    try {
      await axios.post(props.apiUrl, current.value);
      message.success('新增成功');
      showModal.value = false;
      fetchAreas();
    } catch (e) {
      message.error('新增失败');
    }
  } else if (modalType.value === 'edit') {
    try {
      await axios.put(`${props.apiUrl}/${current.value[rowKey]}`, current.value);
      message.success('编辑成功');
      showModal.value = false;
      fetchAreas();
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
// 监听 filter 变化自动刷新
import { onMounted } from 'vue';
onMounted(fetchAreas);
</script>

<style scoped>
</style>
