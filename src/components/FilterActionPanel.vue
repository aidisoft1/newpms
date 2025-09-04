<template>
  <a-collapse style="margin-bottom: 16px;" :bordered="true">
    <a-collapse-panel :key="panelKey" :header="panelTitle || '查询'" class="filter-panel-bordered">
      <a-form layout="inline">
        <template v-for="item in filterItems" :key="item.field">
          <a-form-item :label="item.label">
            <component
              :is="item.component || 'a-input'"
              :value="model[item.field]"
              @input="(e: any) => {
                if ((item.component || 'a-input') === 'a-input') {
                  model[item.field] = e && e.target ? e.target.value : e;
                }
              }"
              @change="(val: any) => {
                if ((item.component || 'a-input') === 'a-input-number' || (item.component || 'a-input') === 'a-select') {
                  model[item.field] = val;
                }
              }"
              v-bind="item.props"
              :placeholder="item.placeholder || ('请输入' + item.label)"
              allow-clear
            />
          </a-form-item>
        </template>
        <template v-for="action in mergedActions" :key="action.label">
          <a-form-item>
            <a-button
              :type="action.type || 'default'"
              :style="action.style"
              @click.stop="action.onClick"
            >
              <template v-if="action.icon">
                <component :is="action.icon" />
              </template>
              {{ action.label }}
            </a-button>
          </a-form-item>
        </template>
      </a-form>
    </a-collapse-panel>
  </a-collapse>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, computed } from 'vue';
const emit = defineEmits(['search', 'reset']);
const props = defineProps<{
  panelTitle?: string, // 不传时默认为“查询”
  panelKey?: string|number,
  filterItems: Array<{
    field: string,
    label: string,
    component?: any,
    props?: Record<string, any>,
    placeholder?: string
  }>,
  model: Record<string, any>,
  actions?: Array<{
    label: string,
    type?: string,
    style?: string,
    icon?: any,
    onClick?: () => void
  }>
}>();

const defaultActions = [
  {
    label: '查询',
    type: 'primary',
    style: undefined,
    icon: undefined,
    onClick: () => emit('search')
  },
  {
    label: '重置',
    type: undefined,
    style: undefined,
    icon: undefined,
    onClick: () => emit('reset')
  }
];
const mergedActions = computed(() => props.actions && props.actions.length ? props.actions : defaultActions);
</script>

<style scoped>
/* 显示边框 */
.filter-panel-bordered {
  border: 1px solid #d9d9d9 !important;
  border-radius: 6px;
  background: #fff;
  margin-bottom: 0;
}
</style>
