// src/store/userStore.js
import { reactive } from 'vue'

//  初始化时直接从 localStorage 读取，防止刷新页面归零
const savedPoints = parseInt(localStorage.getItem('user_points') || 0);
const savedWallet = localStorage.getItem('user_wallet') || '0.00';

export const userState = reactive({
    points: parseInt(localStorage.getItem('user_points') || 0),
    wallet: savedWallet,
    userRole: localStorage.getItem('user_role') || 'guest'
})

// 增加积分的方法
export const addPoints = (amount) => {
    userState.points += amount;
    // 同步写回硬盘
    localStorage.setItem('user_points', userState.points);
    console.log('全局积分已更新为:', userState.points);
}
// 扣除积分函数
export const deductPoints = (amount) => {
    if (userState.userRole === 'guest') {
        alert('请先登录后再进行购买');
        return false;
    }

    if (userState.points >= amount) {
        userState.points -= amount;
        localStorage.setItem('user_points', userState.points);
        return true; // 返回 true 表示购买成功
    } else {
        alert('积分不足，快去答题赚取积分吧！');
        return false; // 返回 false 表示购买失败
    }
}