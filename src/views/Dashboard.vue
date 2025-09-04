<template>
  <div>
    <div class="dash-header">
      <h2>快捷操作</h2>
      <div class="dash-divider"></div>
    </div>
    <div class="dash-actions-bg">
      <a-row :gutter="24" align="middle">
        <a-col :xs="12" :sm="8" :md="6" :lg="4" v-for="item in items" :key="item.key">
          <a-card hoverable class="dash-action-card" @click="onClick(item)" :style="{ background: `linear-gradient(135deg, ${item.color}10, #fff 90%)` }">
            <div class="dash-action-inner">
              <div class="icon-bg" :style="{ background: item.color }">
                <component :is="item.icon" class="dash-icon" />
              </div>
              <div class="dash-label">{{ item.label }}</div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </div>
    <div style="margin-top:24px">
      <TodoPanel />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import TodoPanel from '../components/TodoPanel.vue'

export default defineComponent({
  name: 'DashboardView',
  components: { TodoPanel },
  setup() {
    const router = useRouter()
    const items = [
      { key: 'roomQuery', label: '房间查询', icon: 'ApartmentOutlined', color: '#1e9fff', route: '/resources/room' },
      { key: 'addCustomer', label: '添加客户', icon: 'UserAddOutlined', color: '#722ed1', route: '/customers/info' },
      { key: 'payment', label: '缴费登记', icon: 'PayCircleOutlined', color: '#52c41a', route: '/finance/charging' },
      { key: 'contract', label: '合同登记', icon: 'FileTextOutlined', color: '#2f54eb', route: '/leasing/contract' },
      { key: 'repair', label: '报修登记', icon: 'ToolOutlined', color: '#fa8c16', route: '/service/repair' },
      { key: 'inspection', label: '巡检任务', icon: 'CheckCircleOutlined', color: '#13c2c2', route: '/app.inspection' }
    ]


    function onClick(item: any) {
      if (item.route) {
        // 触发 open-tab 事件，传递 key、label、route
        // @ts-ignore
        window.dispatchEvent(new CustomEvent('dashboard-open-tab', { detail: { key: item.key, label: item.label, route: item.route } }))
      }
    }

    return { items, onClick }
  }
})
</script>

<style scoped>
/* 美化仪表盘 */
.dash-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
.dash-header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 16px 0 0;
  color: #222;
}
.dash-divider {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #1e9fff 30%, #52c41a 70%);
  border-radius: 2px;
}
.dash-actions-bg {
  background: #f7fafd;
  border-radius: 12px;
  padding: 24px 12px 12px 12px;
  margin-bottom: 8px;
}
.dash-action-card {
  border-radius: 14px;
  text-align: center;
  padding: 18px 8px 14px 8px;
  transition: transform .15s, box-shadow .15s;
  box-shadow: 0 2px 8px rgba(30,159,255,0.06);
  border: none;
  cursor: pointer;
  background-clip: padding-box;
}
.dash-action-card:hover {
  transform: translateY(-8px) scale(1.04);
  box-shadow: 0 10px 24px rgba(30,159,255,0.13);
}
.dash-action-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.icon-bg {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(30,159,255,0.10);
}
.dash-icon {
  font-size: 32px;
  color: #fff;
}
.dash-label {
  margin-top: 8px;
  font-size: 15px;
  color: #333;
  font-weight: 500;
  letter-spacing: 1px;
}
@media (max-width: 600px) {
  .icon-bg { width:40px; height:40px }
  .dash-icon { font-size:20px }
}
</style>
