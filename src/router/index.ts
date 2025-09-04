import { createRouter, createWebHistory } from 'vue-router'
import Customer from '@/views/Customer.vue';
import Build from '@/views/Build.vue';


const routes = [
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
  {
    path: '/',
    component: () => import('../components/MainLayout.vue'),
    children: [
      { path: '', name: 'Dashboard', component: () => import('../views/Dashboard.vue') },
      { path: 'finance', name: 'Finance', component: () => import('../views/finance.vue') },
      { path: 'manage', name: 'Manage', component: () => import('../views/manage.vue') },
      { path: 'Garden', name: 'Garden', component: () => import('../views/Garden.vue') },
      { path: 'Build', name: 'Build', component: () => import('../views/Build.vue') },
      { path: 'Room', name: 'Room', component: () => import('../views/Room.vue') },
      { path: 'Customer', name: 'Customer', component: () => import('../views/Customer.vue') },
      { path: 'customers/cert', name: 'CustomersCert', component: () => import('../views/customers.cert.vue') },
      { path: 'customers/analytics', name: 'CustomersAnalytics', component: () => import('../views/customers.analytics.vue') },
      { path: 'service/repair', name: 'ServiceRepair', component: () => import('../views/service.repair.vue') },
      { path: 'service/public', name: 'ServicePublic', component: () => import('../views/service.public.vue') },
      { path: 'service/emergency', name: 'ServiceEmergency', component: () => import('../views/service.emergency.vue') },
      // 微信管理
      { path: 'wechat/main', name: 'WechatMain', component: () => import('../views/Placeholder.vue') },
      { path: 'wechat/bind', name: 'WechatBind', component: () => import('../views/Placeholder.vue') },
      // 招商租赁
      { path: 'leasing/contract', name: 'LeasingContract', component: () => import('../views/Placeholder.vue') },
      { path: 'leasing/fee', name: 'LeasingFee', component: () => import('../views/Placeholder.vue') },
      { path: 'leasing/terminate', name: 'LeasingTerminate', component: () => import('../views/Placeholder.vue') },
      // 物业管理
      { path: 'property/meter', name: 'PropertyMeter', component: () => import('../views/Placeholder.vue') },
      { path: 'property/settings', name: 'PropertySettings', component: () => import('../views/Placeholder.vue') },
      { path: 'property/meterFee', name: 'PropertyMeterFee', component: () => import('../views/Placeholder.vue') },
      { path: 'property/readings', name: 'PropertyReadings', component: () => import('../views/Placeholder.vue') },
      // 人力资源
      { path: 'hr/staff', name: 'HRStaff', component: () => import('../views/Placeholder.vue') },
      { path: 'hr/attendance', name: 'HRAttendance', component: () => import('../views/Placeholder.vue') },
      { path: 'hr/performance', name: 'HRPerformance', component: () => import('../views/Placeholder.vue') },
      // 数据中枢
      { path: 'datahub/roomStatus', name: 'DatahubRoomStatus', component: () => import('../views/datahub.roomStatus.vue') },
      { path: 'datahub/feeStatus', name: 'DatahubFeeStatus', component: () => import('../views/datahub.feeStatus.vue') },
      { path: 'datahub/analytics', name: 'DatahubAnalytics', component: () => import('../views/Placeholder.vue') },
      // 系统管理
      { path: 'system/settings', name: 'SystemSettings', component: () => import('../views/Placeholder.vue') },
      { path: 'system/permissions', name: 'SystemPermissions', component: () => import('../views/Placeholder.vue') },
      { path: 'system/sms', name: 'SystemSMS', component: () => import('../views/Placeholder.vue') },
      // App 管理
      { path: 'app/service', name: 'AppService', component: () => import('../views/Placeholder.vue') },
      { path: 'app/finance', name: 'AppFinance', component: () => import('../views/Placeholder.vue') },
      { path: 'app/iot', name: 'AppIoT', component: () => import('../views/Placeholder.vue') },
      { path: 'app/leasing', name: 'AppLeasing', component: () => import('../views/Placeholder.vue') },
      { path: 'app/operation', name: 'AppOperation', component: () => import('../views/Placeholder.vue') },
      { path: 'app/inspection', name: 'AppInspection', component: () => import('../views/Placeholder.vue') },
      { path: 'app/staff', name: 'AppStaff', component: () => import('../views/Placeholder.vue') },
      // 财务管理 - 收费管理
      { path: 'finance/charging/meterSettings', name: 'FinanceChargingMeterSettings', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/periodFeeSettings', name: 'FinanceChargingPeriodFeeSettings', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/readingsEntry', name: 'FinanceChargingReadingsEntry', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/periodFeeEntry', name: 'FinanceChargingPeriodFeeEntry', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/temporaryFeeEntry', name: 'FinanceChargingTemporaryFeeEntry', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/prepaidDeduction', name: 'FinanceChargingPrepaidDeduction', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/feeAdjust', name: 'FinanceChargingFeeAdjust', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/notice', name: 'FinanceChargingNotice', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/collectFee', name: 'FinanceChargingCollectFee', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/charging/temporaryCollection', name: 'FinanceChargingTemporaryCollection', component: () => import('../views/Placeholder.vue') },
      // 财务管理 - 预算管理
      { path: 'finance/budget/income', name: 'FinanceBudgetIncome', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/budget/expense', name: 'FinanceBudgetExpense', component: () => import('../views/Placeholder.vue') },
      // 财务管理 - 银行托收
      { path: 'finance/bankCollection/plan', name: 'FinanceBankPlan', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/bankCollection/report', name: 'FinanceBankReport', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/bankCollection/return', name: 'FinanceBankReturn', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/bankCollection/list', name: 'FinanceBankList', component: () => import('../views/Placeholder.vue') },
      // 财务管理 - 出纳管理
      { path: 'finance/cashier/journal', name: 'FinanceCashierJournal', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/cashier/reports', name: 'FinanceCashierReports', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/cashier/bankAccounts', name: 'FinanceCashierBankAccounts', component: () => import('../views/Placeholder.vue') },
      // 财务管理 - 财务报表
      { path: 'finance/reports/feeReport', name: 'FinanceReportsFeeReport', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/reports/collectionReport', name: 'FinanceReportsCollectionReport', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/reports/feeStats', name: 'FinanceReportsFeeStats', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/reports/collectionStats', name: 'FinanceReportsCollectionStats', component: () => import('../views/Placeholder.vue') },
      { path: 'finance/reports/feeCollection', name: 'FinanceReportsFeeCollection', component: () => import('../views/Placeholder.vue') },
      // TODO 面板单独页面
      { path: 'todo', name: 'TodoPanelPage', component: () => import('../views/TodoPanelPage.vue') },
      // 测试页面
      { path: 'test', name: 'TestPage', component: () => import('../views/TestPage.vue') },
      {
        path: '/customer',
        name: 'Customer',
        component: Customer
      }
    ]
  }
]


const router = createRouter({
  history: createWebHistory(),
  routes
})

// 全局前置守卫：未登录先跳转到登录页，登录后才能访问主页面
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router
