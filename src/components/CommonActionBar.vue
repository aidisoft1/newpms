<template>
  <div class="common-action-bar" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
  <!-- 已取消集成 FilterActionPanel.vue -->
    <template v-for="btn in actionButtons" :key="btn.key">
        <a-button
          v-if="btn.show !== false && btn.event !== 'import'"
          :type="btn.type || 'default'"
          @click="onAction(btn.event)"
        >
          {{ btn.label }}
        </a-button>
        <span v-else style="position:relative;display:inline-block;">
          <a-button :type="btn.type || 'default'" tabindex="0" role="button">{{ btn.label }}</a-button>
          <input ref="importInputRef" type="file" @change="onImportFile"
            style="position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:2;" />
        </span>
    </template>
  <!-- 打印按钮已移除 -->
    <a-dropdown v-if="sortOptions && sortOptions.length && showSort !== false">
      <a-button @click="onSortDropdown">排序</a-button>
      <template #overlay>
        <a-menu>
          <a-menu-item v-for="item in sortOptions" :key="item.value" @click="onSort(item.value)">
            {{ item.label }}
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref as vueRef } from 'vue';

const importInputRef = vueRef<HTMLInputElement>();
// triggerImportFile 已不再需要，点击 label 区域即可弹出文件选择框

const props = defineProps<{
  sortOptions?: Array<{ label: string, value: string }>,
  actionButtons?: Array<{
    key: string,
    label: string,
    event: string,
    type?: string,
    show?: boolean
  }>,
  showSort?: boolean
}>();

const emit = defineEmits(['add', 'import', 'export', 'print', 'sort']);

function onAction(event: string) {
  // 只处理已声明的事件
    if (["add", "export", "print", "sort"].includes(event)) {
    (emit as any)(event);
  }
}

function onImportFile(e: Event) {
  const files = (e.target as HTMLInputElement).files;
  if (files && files.length > 0) {
    console.log('import file', files[0]);
    emit('import', files[0]);
    // 清空 input 以便连续导入同一文件
    (e.target as HTMLInputElement).value = '';
  }
}



// 排序功能
function onSort(value: string) {
  emit('sort', value);
}

function onSortDropdown() {
  // 可扩展：点击排序按钮时的额外逻辑
}
</script>

<style scoped>
.common-action-bar {
  margin-bottom: 16px;
}
</style>
