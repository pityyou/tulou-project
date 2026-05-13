<template>
  <div class="login-page">
    <div class="login-card">
      <header class="login-header">
        <h1 class="title">{{ isRegister ? '加入我们' : '欢迎回来' }}</h1>
        <p class="subtitle">{{ isRegister ? '创建您的账号以探索更多' : '请登录以继续您的土楼文化之旅' }}</p>
      </header>

      <main class="login-form">
        <div class="form-group" v-if="isRegister">
          <label>用户名</label>
          <input type="text" v-model="formData.username" placeholder="请输入用户名" />
        </div>

        <div class="form-group">
          <label>电子邮箱 / 账号</label>
          <input type="email" v-model="formData.email" placeholder="example@mail.com" />
        </div>

        <div class="form-group">
          <label>密码</label>
          <input type="password" v-model="formData.password" placeholder="请输入密码" />
        </div>

        <button class="btn primary-btn" @click="handleSubmit">
          {{ isRegister ? '立即注册' : '登 录' }}
        </button>

        <div class="divider">
          <span>或</span>
        </div>

        <button class="btn guest-btn" @click="handleGuestLogin">
          <span class="icon">🍃</span> 游客身份进入
        </button>
      </main>

      <footer class="login-footer">
        <p v-if="!isRegister">
          还没有账号？<span class="link" @click="isRegister = true">立即注册</span>
        </p>
        <p v-else>
          已有账号？<span class="link" @click="isRegister = false">返回登录</span>
        </p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const isRegister = ref(false);

const formData = reactive({
  username: '',
  email: '',
  password: ''
});

// 处理登录/注册提交
const handleSubmit = () => {
  if (isRegister.value) {
    console.log("执行注册逻辑:", formData);
    alert("注册成功！请登录");
    isRegister.value = false;
  } else {
    console.log("执行登录逻辑:", formData);

    // 登录成功必须存入角色标识
    localStorage.setItem('user_role', 'member');

    // 跳转到首页
    router.push('/home/homeview');
  }
};

// 游客登录逻辑
const handleGuestLogin = () => {
  console.log("游客模式登录");
  // 可以给游客设置一个默认权限或标识
  localStorage.setItem('user_role', 'guest');
  router.push('/home');
};
</script>

<style scoped>
.login-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fdfaf2;
  position: relative;
  overflow: hidden;
}

/* 背景装饰（复用背景图） */
.login-page::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('/pic/art/b.jpg');
  background-size: cover;
  background-position: center;
  opacity: 0.5;
  z-index: 0;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.9);
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(139, 69, 19, 0.1);
  border: 1px solid rgba(139, 69, 19, 0.1);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.title {
  font-family: "Kaiti", serif;
  color: #8b4513;
  font-size: 2rem;
  margin: 0;
}

.subtitle {
  color: #888;
  font-size: 0.9rem;
  margin-top: 10px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 0.85rem;
  color: #5d3a1a;
  margin-bottom: 8px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fdfdfd;
  box-sizing: border-box;
  transition: all 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #8b4513;
  box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.1);
}

.btn {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-family: "Kaiti", serif;
  transition: all 0.3s;
  margin-top: 10px;
}

.primary-btn {
  background: #8b4513;
  color: white;
  font-weight: bold;
}

.primary-btn:hover {
  background: #a0522d;
  transform: translateY(-2px);
}

.guest-btn {
  background: white;
  color: #5d3a1a;
  border: 1px solid #8b4513;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.guest-btn:hover {
  background: #fdfaf2;
}

.divider {
  text-align: center;
  margin: 20px 0;
  position: relative;
}

.divider::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: #eee;
  z-index: 1;
}

.divider span {
  background: white;
  padding: 0 15px;
  color: #bbb;
  font-size: 0.8rem;
  position: relative;
  z-index: 2;
}

.login-footer {
  text-align: center;
  margin-top: 25px;
  font-size: 0.9rem;
  color: #666;
}

.link {
  color: #8b4513;
  cursor: pointer;
  font-weight: bold;
  text-decoration: underline;
}

.link:hover {
  color: #a0522d;
}
</style>