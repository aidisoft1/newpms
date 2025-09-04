<template>
  <div class="user-menu">
    <a-dropdown v-if="isLoggedIn" trigger="click">
      <template #overlay>
        <a-menu @click="onMenuClick" style="min-width:150px;">
          <a-menu-item key="profile"><IdcardOutlined /> <span style="margin-left:8px">个人中心</span></a-menu-item>
          <a-menu-divider />
          <a-menu-item key="logout"><LogoutOutlined /> <span style="margin-left:8px">退出登录</span></a-menu-item>
        </a-menu>
      </template>
      <div class="user-trigger" @click.stop="showInfo = true">
        <a-avatar :style="{ backgroundColor: '#2f54eb', color: '#fff', marginRight: '8px', boxShadow: '0 2px 8px #d6e4ff' }">{{ userInitial }}</a-avatar>
        <span class="welcome">欢迎，</span>
        <span class="username">{{ user.name }}</span>
        <DownOutlined class="chev" />
      </div>
      <a-modal v-model:visible="showInfo" title="用户信息" :footer="null" width="320">
        <div style="text-align:center;">
          <a-avatar :size="64" :style="{ backgroundColor: '#2f54eb', color: '#fff', marginBottom: '12px' }">{{ userInitial }}</a-avatar>
          <div style="font-size:18px; font-weight:600; margin-bottom:8px;">{{ user.name }}</div>
          <div style="color:#888;">账号：{{ user.name }}</div>
        </div>
      </a-modal>
    </a-dropdown>
    <a-button v-else type="link" @click="goLogin">登录</a-button>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { IdcardOutlined, LoginOutlined, LogoutOutlined, DownOutlined } from '@ant-design/icons-vue'

interface User { name: string }

export default defineComponent({
  name: 'UserMenu',
  components: { IdcardOutlined, LoginOutlined, LogoutOutlined, DownOutlined },
  setup() {
    const router = useRouter()

    // 优化：登录后显示真实用户名，退出清理所有本地信息
  const user = reactive<User>({ name: '' })
  const showInfo = ref(false)
    const isLoggedIn = computed(() => {
      const token = localStorage.getItem('token')
      const username = localStorage.getItem('username')
      return !!token && !!username
    })
    const userInitial = computed(() => (user.name ? user.name[0] : 'U'))

    // 登录后读取本地用户名
    function syncUser() {
      const username = localStorage.getItem('username')
      user.name = username || ''
    }
    syncUser()

    function goLogin() {
      // 跳转到登录页
      router.push('/login')
    }

    function onMenuClick({ key }: { key: string }) {
      if (key === 'logout') {
        user.name = ''
        localStorage.removeItem('token')
        localStorage.removeItem('username')
        // 可根据需要清理更多本地信息
        message.success('已退出')
        router.push('/login')
      } else if (key === 'profile') {
        router.push('/profile').catch(() => {})
      }
    }

  return { isLoggedIn, user, userInitial, goLogin, onMenuClick, showInfo }
  }
})
</script>

<style scoped>
.user-trigger { display:flex; align-items:center; gap:4px; cursor:pointer; font-size:15px; }
.user-trigger .welcome { color: #888; font-size:14px; margin-right:2px; }
.user-trigger .username { color: #2f54eb; font-weight:600; font-size:15px; margin-right:2px; }
.user-trigger .chev { color: #666; font-size:13px; margin-left:2px; }
</style>