<template>
  <a-layout style="height:100vh">
    <a-layout-sider :collapsed="collapsed" collapsible :collapsedWidth="64" width="240" :class="{collapsed: collapsed}" style="background:#001529">
      <div style="height:64px; display:flex; align-items:center; justify-content:center">
        <div class="brand" :class="{collapsed: collapsed}">
          <div v-if="!collapsed" class="brand-lines">
            <span class="brand-title">Aidisoft</span>
            <span class="brand-sub">艾迪物业软件</span>
          </div>
          <div v-else class="brand-collapsed">Aid</div>
        </div>
      </div>
      <a-menu
        mode="inline"
        theme="dark"
        :selected-keys="[activeKey]"
        style="height:calc(100% - 64px); overflow:auto"
      >
        <template v-for="item in menuItems">
          <a-sub-menu v-if="item.children" :key="`submenu-${item.key}`">
            <template #title>
              <component :is="getIcon(item).comp" class="menu-icon" :style="{ color: getIcon(item).color }" />
              <span class="menu-label">{{ item.label }}</span>
            </template>
            <template v-for="child in item.children">
              <a-sub-menu v-if="child.children" :key="`submenu-${child.key}`">
                <template #title>
                  <component :is="getIcon(child).comp" class="menu-icon" :style="{ color: getIcon(child).color }" />
                  <span class="menu-label">{{ child.label }}</span>
                </template>
                <a-menu-item v-for="sub in child.children" :key="`sub-${sub.key}`" @click="onMenuClick(sub)">
                  <component :is="getIcon(sub).comp" class="menu-icon" :style="{ color: getIcon(sub).color }" />
                  <span class="menu-label">{{ sub.label }}</span>
                </a-menu-item>
              </a-sub-menu>

              <a-menu-item v-else :key="`item-${child.key}`" @click="onMenuClick(child)">
                <component :is="getIcon(child).comp" class="menu-icon" :style="{ color: getIcon(child).color }" />
                <span class="menu-label">{{ child.label }}</span>
              </a-menu-item>
            </template>
          </a-sub-menu>

          <a-menu-item v-else :key="`item-${item.key}`" @click="onMenuClick(item)">
            <component :is="getIcon(item).comp" class="menu-icon" :style="{ color: getIcon(item).color }" />
            <span class="menu-label">{{ item.label }}</span>
          </a-menu-item>
        </template>
      </a-menu>
    </a-layout-sider>

    <a-layout>
        <a-layout-header style="background:#fff; padding:0 16px">
          <div style="height:64px; display:flex; align-items:center; justify-content:space-between">
              <div style="display:flex; align-items:center">
                <div class="collapse-btn" @click="toggleCollapse" role="button" tabindex="0">
                  <span class="collapse-line" aria-hidden="true"></span>
                  <span class="collapse-caption">{{ collapsed ? '展开' : '收起' }}</span>
                </div>
                <span style="font-weight:600; margin-left:8px">欢迎</span>
              </div>
              <div style="display:flex; align-items:center; gap:12px">
                <UrgentRemindersPopover />
                <UserMenu />
              </div>
          </div>
        </a-layout-header>

        

      <a-layout-content style="margin:16px">
        <div style="background:#fff; padding:12px; min-height:calc(100vh - 128px)">
          <a-tabs
            v-model:activeKey="activeKey"
            type="editable-card"
            hideAdd
            @edit="onTabEdit"
          >
            <a-tab-pane
              v-for="tab in tabs"
              :key="tab.key"
              :tab="tab.title"
              :closable="tab.key !== 'dashboard'"
            >
              <component :is="tab.component" />
            </a-tab-pane>
          </a-tabs>
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script lang="ts">
import { defineComponent, ref, defineAsyncComponent, type Component } from 'vue'
import { useRouter } from 'vue-router'
import { HomeOutlined, AppstoreOutlined, UserOutlined, MoneyCollectOutlined, SettingOutlined, ToolOutlined, TeamOutlined, BarChartOutlined, WechatOutlined, DatabaseOutlined } from '@ant-design/icons-vue'
import DashboardView from '../views/Dashboard.vue'
import PlaceholderView from '../views/Placeholder.vue'
import UserMenu from './UserMenu.vue'
import UrgentReminders from './UrgentReminders.vue'
import UrgentRemindersPopover from './UrgentRemindersPopover.vue'
import TodoPanel from './TodoPanel.vue'

interface MenuItem {
  key: string
  label: string
  children?: MenuItem[]
  route?: string
}

interface Tab {
  key: string
  title: string
  component: Component | any
}

export default defineComponent({
  components: { UserMenu, UrgentRemindersPopover, TodoPanel },
  setup() {
    function onTabEdit(targetKey: string, action: 'add' | 'remove') {
      if (action === 'remove') {
        const idx = tabs.value.findIndex(t => t.key === targetKey)
        if (idx !== -1) {
          tabs.value.splice(idx, 1)
          // 切换到前一个 tab 或 dashboard
          if (activeKey.value === targetKey) {
            const next = tabs.value[idx - 1] || tabs.value[0]
            activeKey.value = next.key
          }
        }
      }
    }
  // hmr touch
    const router = useRouter()
    const collapsed = ref<boolean>(false)

    const menuItems: MenuItem[] = [
      { key: 'dashboard', label: '主控台' },
      {
        key: 'resources',
        label: '物业资源',
        children: [
          { key: 'Garden', label: '管理区' },
          { key: 'Build', label: '楼宇' },
          { key: 'Room', label: '房间信息' }
        ]
      },
      {
        key: 'customers',
        label: '客户管理',
        children: [
          { key: 'Customer', label: '客户信息' },
          { key: 'customers.cert', label: '住户认证' },
          { key: 'customers.analytics', label: '客户数据分析' }
        ]
      },
      {
        key: 'finance',
        label: '财务管理',
        children: [
          {
            key: 'finance.charging',
            label: '收费管理',
            children: [
              { key: 'finance.charging.meterSettings', label: '房间仪表设置' },
              { key: 'finance.charging.periodFeeSettings', label: '周期费用设置' },
              { key: 'finance.charging.readingsEntry', label: '抄表数据录入' },
              { key: 'finance.charging.periodFeeEntry', label: '周期费用录入' },
              { key: 'finance.charging.temporaryFeeEntry', label: '临时费用录入' },
              { key: 'finance.charging.prepaidDeduction', label: '预收抵扣' },
              { key: 'finance.charging.feeAdjust', label: '费用调整' },
              { key: 'finance.charging.notice', label: '收费通知单' },
              { key: 'finance.charging.collectFee', label: '费用收取' },
              { key: 'finance.charging.temporaryCollection', label: '临时收款' }
            ]
          },
          {
            key: 'finance.budget',
            label: '预算管理',
            children: [
              { key: 'finance.budget.income', label: '收入预算' },
              { key: 'finance.budget.expense', label: '支出预算' }
            ]
          },
          {
            key: 'finance.bankCollection',
            label: '银行托收',
            children: [
              { key: 'finance.bankCollection.plan', label: '生成托收方案' },
              { key: 'finance.bankCollection.report', label: '报盘' },
              { key: 'finance.bankCollection.return', label: '回盘' },
              { key: 'finance.bankCollection.list', label: '托收清单' }
            ]
          },
          {
            key: 'finance.cashier',
            label: '出纳管理',
            children: [
              { key: 'finance.cashier.journal', label: '收支日记账' },
              { key: 'finance.cashier.reports', label: '出纳报表' },
              { key: 'finance.cashier.bankAccounts', label: '银行账号' }
            ]
          },
          {
            key: 'finance.reports',
            label: '财务报表',
            children: [
              { key: 'finance.reports.feeReport', label: '费用报表' },
              { key: 'finance.reports.collectionReport', label: '收款报表' },
              { key: 'finance.reports.feeStats', label: '费用统计表' },
              { key: 'finance.reports.collectionStats', label: '收款统计表' },
              { key: 'finance.reports.feeCollection', label: '费用收款报表' }
            ]
          }
        ]
      },
      {
        key: 'service',
        label: '客户服务',
        children: [
          { key: 'service.repair', label: '日常报修处理' },
          { key: 'service.public', label: '公共服务咨询' },
          { key: 'service.emergency', label: '紧急事件响应' }
        ]
      },
      {
        key: 'wechat',
        label: '微信管理',
        children: [
          { key: 'wechat.main', label: '微信绑定' },
          { key: 'wechat.bind', label: '微信推送' }
        ]
      },
      {
        key: 'leasing',
        label: '招商租赁',
        children: [
          { key: 'leasing.contract', label: '合同录入' },
          { key: 'leasing.fee', label: '合同费用生成' },
          { key: 'leasing.terminate', label: '合同终止' }
        ]
      },
      {
        key: 'property',
        label: '物业管理',
        children: [
          { key: 'property.meter', label: '房间仪表' },
          { key: 'property.settings', label: '设置' },
          { key: 'property.meterFee', label: '仪表费用设置' },
          { key: 'property.readings', label: '抄表数据录入' }
        ]
      },
      {
        key: 'hr',
        label: '人力资源',
        children: [
          { key: 'hr.staff', label: '员工信息' },
          { key: 'hr.attendance', label: '员工考勤' },
          { key: 'hr.performance', label: '绩效考核' }
        ]
      },
      { key: 'datahub', label: '数据中枢', children: [
        { key: 'datahub.roomStatus', label: '房态数据' },
        { key: 'datahub.feeStatus', label: '缴费数据' },
        { key: 'datahub.analytics', label: '数据分析' }
      ] },
      {
        key: 'system',
        label: '系统管理',
        children: [
          { key: 'system.settings', label: '系统设置' },
          { key: 'system.permissions', label: '权限设置' },
          { key: 'system.sms', label: '短信平台' }
        ]
      },
      {
        key: 'app',
        label: 'App管理',
        children: [
          { key: 'app.service', label: '客户服务' },
          { key: 'app.finance', label: '财务管理' },
          { key: 'app.iot', label: '智能设备' },
          { key: 'app.leasing', label: '招商租赁' },
          { key: 'app.operation', label: '设备运营' },
          { key: 'app.inspection', label: '巡检管管理' },
          { key: 'app.staff', label: '员工管理系统设置' }
        ]
      }
    ]

    const tabs = ref<Tab[]>([
      { key: 'dashboard', title: '主控台', component: DashboardView as any }
    ])
    const activeKey = ref<string>('dashboard')

    function openTab(key: string, title: string, routePath?: string): void {
      //999网页打不开-2025-08-20
      console.log('openTab', { key, title, routePath });
      console.log('tabs before', tabs.value.map(t => t.key));
      if (!tabs.value.find((t: Tab) => t.key === key)) {
        let comp: Component | any = PlaceholderView
        let fileName = routePath
        // 修正 Garden 和 Build 路由的文件名
        if (routePath === 'Garden') fileName = 'Garden'
        else if (routePath === 'Build') fileName = 'Build'
        comp = defineAsyncComponent(() => import(/* @vite-ignore */ `../views/${fileName}.vue`))
        tabs.value.push({ key, title, component: comp })
        //999      
        console.log('tabs after', tabs.value.map(t => t.key));
      }
      activeKey.value = key
      //999
      console.log('activeKey', activeKey.value);
    }

    function onMenuClick(item: MenuItem): void {
      const routePath = item.route || item.key.replace(/\./g, '/')
      openTab(item.key, item.label, routePath)
    }

    function toggleCollapse(): void {
      collapsed.value = !collapsed.value
    }

    function getIcon(item: MenuItem): { comp: any; color: string } {
      const map: Record<string, any> = {
        // top-level
        dashboard: { comp: 'HomeOutlined', color: '#2f54eb' },
        resources: { comp: 'DatabaseOutlined', color: '#13c2c2' },
        customers: { comp: 'UserOutlined', color: '#722ed1' },
  finance: { comp: 'MoneyCollectOutlined', color: '#52c41a' },
  'finance.budget': { comp: 'PieChartOutlined', color: '#fa8c16' },
  'finance.bankCollection': { comp: 'BankOutlined', color: '#096dd9' },
  'finance.cashier': { comp: 'WalletOutlined', color: '#52c41a' },
  'finance.reports': { comp: 'BarChartOutlined', color: '#722ed1' },
        service: { comp: 'ToolOutlined', color: '#fa8c16' },
        wechat: { comp: 'WechatOutlined', color: '#09bb07' },
        leasing: { comp: 'AppstoreOutlined', color: '#ff7a00' },
        property: { comp: 'SettingOutlined', color: '#1890ff' },
        hr: { comp: 'TeamOutlined', color: '#722ed1' },
        datahub: { comp: 'BarChartOutlined', color: '#13c2c2' },
        system: { comp: 'SettingOutlined', color: '#fa541c' },
        app: { comp: 'AppstoreOutlined', color: '#9254de' },

        // resources children
        'manage': { comp: 'ApartmentOutlined', color: '#1e9fff' },
        'Garden': { comp: 'ApartmentOutlined', color: '#1e9fff' },
        'Building': { comp: 'ApartmentOutlined', color: '#1e9fff' },
        'Room': { comp: 'ShopOutlined', color: '#00a87e' },

        // customers
        'customers.info': { comp: 'UserOutlined', color: '#722ed1' },
        'customers.cert': { comp: 'ReadOutlined', color: '#f56a79' },
        'customers.analytics': { comp: 'BarChartOutlined', color: '#13c2c2' },

        // finance deeper
        'finance.charging': { comp: 'WalletOutlined', color: '#52c41a' },
        'finance.charging.meterSettings': { comp: 'DashboardOutlined', color: '#fa8c16' },
        'finance.charging.periodFeeSettings': { comp: 'CalendarOutlined', color: '#9254de' },
        'finance.charging.readingsEntry': { comp: 'ReadOutlined', color: '#ff7a00' },
        'finance.charging.periodFeeEntry': { comp: 'FileTextOutlined', color: '#2f54eb' },
        'finance.charging.temporaryFeeEntry': { comp: 'FileTextOutlined', color: '#1890ff' },
        'finance.charging.prepaidDeduction': { comp: 'PayCircleOutlined', color: '#13c2c2' },
        'finance.charging.feeAdjust': { comp: 'WalletOutlined', color: '#52c41a' },
        'finance.charging.notice': { comp: 'FileTextOutlined', color: '#fa541c' },
        'finance.charging.collectFee': { comp: 'BankOutlined', color: '#096dd9' },
        'finance.charging.temporaryCollection': { comp: 'PayCircleOutlined', color: '#fa8c16' },

        'finance.budget.income': { comp: 'WalletOutlined', color: '#52c41a' },
        'finance.budget.expense': { comp: 'FileTextOutlined', color: '#f56a79' },

        'finance.bankCollection.plan': { comp: 'FileTextOutlined', color: '#1890ff' },
        'finance.bankCollection.report': { comp: 'FileTextOutlined', color: '#2f54eb' },
        'finance.bankCollection.return': { comp: 'FileTextOutlined', color: '#9254de' },
        'finance.bankCollection.list': { comp: 'BankOutlined', color: '#096dd9' },

        'finance.cashier.journal': { comp: 'FileTextOutlined', color: '#fa541c' },
        'finance.cashier.reports': { comp: 'BarChartOutlined', color: '#13c2c2' },
        'finance.cashier.bankAccounts': { comp: 'BankOutlined', color: '#096dd9' },

  'finance.reports.feeReport': { comp: 'BarChartOutlined', color: '#13c2c2' },
  'finance.reports.collectionReport': { comp: 'PieChartOutlined', color: '#2f54eb' },
  'finance.reports.feeStats': { comp: 'FileTextOutlined', color: '#9254de' },
  'finance.reports.collectionStats': { comp: 'WalletOutlined', color: '#52c41a' },
  'finance.reports.feeCollection': { comp: 'PayCircleOutlined', color: '#fa8c16' },

        // service
        'service.repair': { comp: 'ToolOutlined', color: '#fa8c16' },
        'service.public': { comp: 'CustomerServiceOutlined', color: '#08979c' },
        'service.emergency': { comp: 'ExclamationCircleOutlined', color: '#ff4d4f' },

        // wechat
        'leasing.contract': { comp: 'FileTextOutlined', color: '#2f54eb' },
        'leasing.fee': { comp: 'WalletOutlined', color: '#52c41a' },
        'leasing.terminate': { comp: 'LockOutlined', color: '#ff7a00' },

        // property
        'property.meter': { comp: 'DashboardOutlined', color: '#fa8c16' },
        'property.settings': { comp: 'SettingOutlined', color: '#1890ff' },
  'property.meterFee': { comp: 'WalletOutlined', color: '#52c41a' },
  // 'property.readings' 已在下方出现，去重

        // hr
  // 'property.meterFee' 和 'property.readings' 已在上方出现，去重

        // hr
        'hr.staff': { comp: 'TeamOutlined', color: '#722ed1' },
        'hr.attendance': { comp: 'CalendarOutlined', color: '#1890ff' },
        'hr.performance': { comp: 'BarChartOutlined', color: '#13c2c2' },

        // datahub
        'datahub.analytics': { comp: 'BarChartOutlined', color: '#13c2c2' },

        // system
        'system.settings': { comp: 'SettingOutlined', color: '#fa541c' },
        'system.permissions': { comp: 'LockOutlined', color: '#ff4d4f' },
        'system.sms': { comp: 'FileTextOutlined', color: '#2f54eb' },

        // app
        'app.service': { comp: 'CustomerServiceOutlined', color: '#08979c' },
        'app.finance': { comp: 'WalletOutlined', color: '#52c41a' },
        'app.iot': { comp: 'DashboardOutlined', color: '#fa8c16' },
        'app.leasing': { comp: 'FileTextOutlined', color: '#2f54eb' },
        'app.operation': { comp: 'ToolOutlined', color: '#fa8c16' },
        'app.inspection': { comp: 'ReadOutlined', color: '#ff7a00' },
        'app.staff': { comp: 'TeamOutlined', color: '#722ed1' }
      }
      const fullKey = item.key || ''
      if (map[fullKey]) return map[fullKey]
      const key = fullKey.split('.')[0]
      return map[key] || { comp: 'AppstoreOutlined', color: '#999' }
    }

    function onEdit(targetKey: string, action: string): void {
      if (action === 'remove') {
        const idx = tabs.value.findIndex((t: Tab) => t.key === targetKey)
        if (idx >= 0) tabs.value.splice(idx, 1)
        if (activeKey.value === targetKey) activeKey.value = tabs.value[0]?.key || ''
      }
    }

  return { collapsed, menuItems, tabs, activeKey, onMenuClick, onEdit, toggleCollapse, getIcon, UserMenu, onTabEdit }
  }
})
</script>

<style scoped>
.menu-icon { width: 24px; display:inline-block; text-align:center; margin-right:8px }
.menu-label { display:inline-block }
.ant-layout-sider.collapsed .menu-label { display:none }

.collapse-btn { display:inline-flex; align-items:center; cursor:pointer; padding:4px 8px; border-radius:12px }
.collapse-line { display:inline-block; width:36px; height:6px; border-radius:6px; background: linear-gradient(90deg,#f56a79,#ffc857); margin-right:8px }
.collapse-caption { font-size:12px; color:#333 }
.menu-icon svg { width:16px; height:16px }

@font-face {
  font-family: 'Product Sans';
  src: url('/src/assets/fonts/ProductSans-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
}

.brand { color: #fff; text-align: center; }
.brand-lines { display:flex; flex-direction:column; align-items:center; transform: translateY(-4px); }
.brand-title { font-family: 'Product Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-size:16px; font-weight:600; color:#fff; line-height:1 }
.brand-sub { font-family: 'Product Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-size:11px; color:#c9d6df; margin-top:2px }
.brand-collapsed { font-family: 'Product Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; font-size:14px; color:#fff }

/* Brand font: Product Sans (local file required). If you don't have Product Sans,
   put the font file at src/assets/fonts/ProductSans-Regular.ttf or change the src URL
   to your licensed font. Fallbacks are provided. */
@font-face {
  font-family: 'Product Sans';
  src: url('../assets/fonts/ProductSans-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
.brand {
  font-family: 'Product Sans', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-weight: 600;
}
</style>
