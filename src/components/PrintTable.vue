<template>
  <div>
    <slot>
      <a-button @click="print">打印</a-button>
    </slot>
    <div ref="printArea" style="display:none;">
      <div v-if="printTitle" style="font-size:20px;font-weight:bold;text-align:center;margin-bottom:16px;">{{ printTitle }}</div>
      <table border="1" cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <slot name="print-header">
              <th v-for="col in columns" :key="col.key || col.dataIndex">{{ col.title }}</th>
            </slot>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in dataSource" :key="i">
            <slot name="print-row" :row="row" :rowIndex="i">
              <td v-for="col in columns" :key="col.key || col.dataIndex">
                {{ row[col.dataIndex] }}
              </td>
            </slot>
          </tr>
        </tbody>
      </table>
      <div v-if="printFooter" style="margin-top:16px;text-align:right;">{{ printFooter }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';

defineExpose({ print });

const props = defineProps<{
  columns: Array<{ title: string, dataIndex: string, key?: string }>,
  dataSource: Array<Record<string, any>>,
  printTitle?: string,
  printFooter?: string,
  printStyle?: string
}>();

const printArea = ref<HTMLElement | null>(null);

function print() {
  nextTick(() => {
    if (!printArea.value) return;
    const printContent = printArea.value.innerHTML;
    const style = props.printStyle || `
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #333; padding: 8px; }
      th { background: #f5f5f5; }
    `;
    const win = window.open('', '', 'width=900,height=600');
    if (win) {
      win.document.write(`
        <html>
        <head>
          <title>打印</title>
          <style>${style}</style>
        </head>
        <body>${printContent}</body>
        </html>
      `);
      win.document.close();
      win.focus();
      win.print();
      win.close();
    }
  });
}
</script>
