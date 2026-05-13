import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AIInterpretation from '../views/AIInterpretation.vue'
import Fujian_tulou_main from "../views/Fujian_tulou_main.vue";
import Tulou_parameter from '../views/Tulou_parameter.vue'
import Map from '../views/Map.vue'
import End from "../views/End.vue";
import Yuan_3d from "../views/Yuan_3d.vue";
import Fang_3d from "../views/Fang_3d.vue";
import Wu_3d from "../views/Wu_3d.vue";
import Yi_3d from "../views/Yi_3d.vue";
import Login from "../views/Login.vue";
import Home from "../views/Home.vue";
import CulturalCreative from "@/views/CulturalCreative.vue";
import Forum from "@/views/Forum.vue";
import Protection from "@/views/Protection.vue";
import Art from "@/views/Art.vue";
import StructureAndCraft from "@/views/StructureAndCraft.vue";
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/home',
    name:'Home',
    component: Home,
    redirect: '/home/homeview', // 登录后默认进入 homeview
    children:[
      {
        path: 'homeview',
        name: 'HomeView',
        component: HomeView
      },
      {
        path: 'art',
        name: 'Art',
        component: Art
      },
      {
        path:'structure_craft',
        name:'StructureAndCraft',
        component: StructureAndCraft
      },
      {
        path: 'ai',
        name: 'AIInterpretation',
        component: AIInterpretation
      },
      {
        path:'cultural_creative',
        name: 'CulturalCreative',
        component: CulturalCreative
      },
      {
        path:'forum',
        name: 'Forum',
        component: Forum
      },
      {
        path:'protection',
        name:'Protection',
        component: Protection,
      },
      {
        path:'fujian_tulou',
        name:'Fujian_tulou_main',
        component: Fujian_tulou_main
      },
      {
        path: 'map',
        name: 'Map',
        component: Map
      },
      {
        path: 'parameter/:type', // 使用动态路径参数
        name: 'TulouParameter',
        component: Tulou_parameter
      },
      {
        path: 'end',
        name: 'End',
        component: End
      },
      {
        path: 'yuan-3d',
        name: 'Yuan3D',
        component: Yuan_3d
      },
      {
        path: 'fang-3d',
        name: 'Fang3D',
        component: Fang_3d
      },
      {
        path: 'wu-3d',
        name: 'Wu3D',
        component: Wu_3d
      },
      {
        path: 'yi-3d',
        name: 'Yi3D',
        component: Yi_3d
      }
    ]
  },


  {
    path: '/',
    redirect: '/login' // 默认打开项目时跳转到登录页
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router