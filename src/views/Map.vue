<!-- Map.vue -->
<template>
  <div class="map-container">
    <iframe
        ref="mapIframe"
        src="/map/index.html"
        class="map-frame"
        @load="onIframeLoad"
    ></iframe>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const mapIframe = ref(null)

// 图标基础路径
const iconBasePath = '/pic/Fujian_tulou_main_pic/cartoon/'

// 辅助函数：将普通数组转换为地图项目期望的 FeatureCollection
const toFeatureCollection = (valuesArray) => ({
  type: "FeatureCollection",
  features: valuesArray.map(item => ({
    type: "Feature",
    properties: { name: item.name, value: item.value },
    geometry: { type: "Point", coordinates: [0, 0] }
  }))
})

// 不同土楼类型对应的配置（含悬浮提示 info 字段）
const mapConfigByType = {
  round: {
    title: '圆形土楼 · 遗产分布',
    markerIconUrl: `${iconBasePath}round_tulou.png`,
    values: toFeatureCollection([
      { name: '永定区', value: 273 },
      { name: '南靖县', value: 224 },
      { name: '平和县', value: 306 },
      { name: '诏安县', value: 159 },
      { name: '云霄县', value: 60 },
      { name: '华安县', value: 41 },
    ]),
    markers: [
      { lng: 116.99, lat: 26.68, name: '龙岩市', type: 'round' ,
        info: '龙岩市：共 274 座，\n' +
            '核心集中在永定县（273 座），\n' +
            '新罗区仅 1 座，' +'\n'+
            '是福建圆楼的核心发源地，' +'\n'+
            '承启楼等经典圆楼均位于此。\n'},
      { lng: 117.24, lat: 26.63, name: '龙岩市', type: 'round' ,
        info: '龙岩市：共 274 座，\n' +
            '核心集中在永定县（273 座），\n' +
            '新罗区仅 1 座，' +'\n'+
            '是福建圆楼的核心发源地，' +'\n'+
            '承启楼等经典圆楼均位于此。\n'},
      { lng: 117.24, lat: 27.03, name: '龙岩市', type: 'round' ,
        info: '龙岩市：共 274 座，\n' +
            '核心集中在永定县（273 座），\n' +
            '新罗区仅 1 座，' +'\n'+
            '是福建圆楼的核心发源地，' +'\n'+
            '承启楼等经典圆楼均位于此。\n'},
      { lng: 118.14, lat: 27.63, name: '漳州市', type: 'round' ,
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.74, lat: 27.53, name: '漳州市', type: 'round' ,
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 118.2, lat: 27.13, name: '漳州市', type: 'round' ,
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.84, lat: 27.13, name: '漳州市', type: 'round',
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.24, lat: 27.03, name: '漳州市', type: 'round',
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.24, lat: 27.03, name: '漳州市', type: 'round',
        info: '漳州市：共 851 座，为全省圆楼第一大分布区，核心区县：\n' +
            '平和县：306 座（全省单区县圆楼数量第一）\n' +
            '南靖县：224 座（云水谣和贵楼等方楼周边，圆楼同样密集）\n' +
            '诏安县：159 座\n' +
            '云霄县：60 座\n' +
            '漳浦县：60 座\n' +
            '华安县：41 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 118.24, lat: 26.23, name: '泉州市', type:  'round' ,
        info:
            '泉州市：共 3 座，仅安溪县 2 座、永春县 1 座，圆楼数量极少。'  },
    ]
  },
  square: {
    title: '方形土楼 · 遗产分布',
    markerIconUrl: `${iconBasePath}square_tulou.png`,
    values: toFeatureCollection([
      { name: '南靖县', value: 458 },
      { name: '永定区', value: 181 },
      { name: '平和县', value: 96 },
      { name: '新罗区', value: 273 },
      { name: '漳浦县', value: 48 },
    ]),
    markers: [

      { lng: 116.99, lat: 26.68, name: '漳州市', type: 'square' ,
        info: '漳州市：共 677 座，为全省方楼第一大分布区，核心区县：\n' +
            '南靖县：458 座（全省单区县方楼数量第一，和贵楼所在地）\n' +
            '平和县：96 座\n' +
            '漳浦县：48 座\n' +
            '诏安县：32 座\n' +
            '华安县：20 座\n' +
            '云霄县：18 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.24, lat: 26.63, name: '漳州市', type: 'square' ,
        info: '漳州市：共 677 座，为全省方楼第一大分布区，核心区县：\n' +
            '南靖县：458 座（全省单区县方楼数量第一，和贵楼所在地）\n' +
            '平和县：96 座\n' +
            '漳浦县：48 座\n' +
            '诏安县：32 座\n' +
            '华安县：20 座\n' +
            '云霄县：18 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 117.24, lat: 27.03, name: '漳州市', type: 'square' ,
        info: '漳州市：共 677 座，为全省方楼第一大分布区，核心区县：\n' +
            '南靖县：458 座（全省单区县方楼数量第一，和贵楼所在地）\n' +
            '平和县：96 座\n' +
            '漳浦县：48 座\n' +
            '诏安县：32 座\n' +
            '华安县：20 座\n' +
            '云霄县：18 座\n' +
            '其余龙海县、芗城区、龙文区、长泰县仅零星分布。\n'},
      { lng: 118.1, lat: 27.63, name: '龙岩市', type: 'square' ,
        info:
            '龙岩市：共 466 座，核心集中在：\n' +
            '新罗区：273 座\n' +
            '永定县：181 座\n' +
            '连城县 3 座、漳平市 9 座，为方楼传统分布区。\n'},
      { lng: 117.7, lat: 27.53, name: '龙岩市', type: 'square' ,
        info:
            '龙岩市：共 466 座，核心集中在：\n' +
            '新罗区：273 座\n' +
            '永定县：181 座\n' +
            '连城县 3 座、漳平市 9 座，为方楼传统分布区。\n'},
      { lng: 118.1, lat: 27.13, name: '龙岩市', type: 'square' ,
        info:
            '龙岩市：共 466 座，核心集中在：\n' +
            '新罗区：273 座\n' +
            '永定县：181 座\n' +
            '连城县 3 座、漳平市 9 座，为方楼传统分布区。\n'},
      { lng: 117.74, lat: 27.13, name: '龙岩市', type: 'square' ,
        info:
            '龙岩市：共 466 座，核心集中在：\n' +
            '新罗区：273 座\n' +
            '永定县：181 座\n' +
            '连城县 3 座、漳平市 9 座，为方楼传统分布区。\n'},
      { lng: 118.24, lat: 26.03, name: '泉州市', type: 'square' ,
        info:
            '泉州市：共 41 座，核心区县：\n' +
            '南安市：14 座\n' +
            '永春县：12 座\n' +
            '德化县：6 座\n' +
            '安溪县：5 座\n' +
            '石狮市：3 座\n'},
    ]
  },
  wufeng: {
    title: '五凤楼 · 遗产分布',
    markerIconUrl: `${iconBasePath}wufeng_tulou.png`,
    values: toFeatureCollection([
      { name: '永定区', value: 220 },
      { name: '新罗区', value: 10 },
      { name: '南靖县', value: 10 },
    ]),
    markers: [

      { lng: 116.99, lat: 26.68, name: '龙岩市', type: 'wufeng' ,
        info: '龙岩市：共约 230 座（五凤楼绝对核心区，占福建总量超 90%）\n' +
            '永定区（原永定县）：约 220 座（全省单区县五凤楼数量第一）\n' +
            '核心乡镇：高陂镇、坎市镇、湖雷镇、湖坑镇（洪坑村福裕楼、高陂镇裕隆楼为代表）\n' +
            '其余乡镇：下洋镇、高头镇、岐岭镇、古竹乡等均有分布\n' +
            '新罗区：约 10 座，零星分布于适中镇、红坊镇一带\n' +
            '连城县、漳平市：无五凤楼分布\n'},
      { lng: 117.24, lat: 26.63, name: '龙岩市', type: 'wufeng' ,
        info: '龙岩市：共约 230 座（五凤楼绝对核心区，占福建总量超 90%）\n' +
            '永定区（原永定县）：约 220 座（全省单区县五凤楼数量第一）\n' +
            '核心乡镇：高陂镇、坎市镇、湖雷镇、湖坑镇（洪坑村福裕楼、高陂镇裕隆楼为代表）\n' +
            '其余乡镇：下洋镇、高头镇、岐岭镇、古竹乡等均有分布\n' +
            '新罗区：约 10 座，零星分布于适中镇、红坊镇一带\n' +
            '连城县、漳平市：无五凤楼分布\n'},
      { lng: 117.24, lat: 27.03, name: '龙岩市', type: 'wufeng' ,
        info: '龙岩市：共约 230 座（五凤楼绝对核心区，占福建总量超 90%）\n' +
            '永定区（原永定县）：约 220 座（全省单区县五凤楼数量第一）\n' +
            '核心乡镇：高陂镇、坎市镇、湖雷镇、湖坑镇（洪坑村福裕楼、高陂镇裕隆楼为代表）\n' +
            '其余乡镇：下洋镇、高头镇、岐岭镇、古竹乡等均有分布\n' +
            '新罗区：约 10 座，零星分布于适中镇、红坊镇一带\n' +
            '连城县、漳平市：无五凤楼分布\n'},
      { lng: 118.1, lat: 27.63, name: '漳州市', type: 'wufeng' ,
        info: '漳州市：共约 20 座（少量分布）\n' +
            '南靖县：约 10 座，集中在书洋镇、梅林镇、塔下村（与方楼、圆楼混合分布）\n' +
            '平和县：约 5 座，主要在西部芦溪、霞寨等乡镇\n' +
            '诏安县：约 3 座，分布于秀篆、官陂等客家乡镇\n' +
            '华安县、云霄县、漳浦县：各约 1–2 座，极为零星\n'},
    ]
  },
  alien: {
    title: '异形土楼 · 遗产分布',
    markerIconUrl: `${iconBasePath}alien_tulou.png`,
    values: toFeatureCollection([
      { name: '平和县', value: 147 },
      { name: '诏安县', value: 59 },
      { name: '云霄县', value: 18 },
      { name: '漳浦县', value: 17 },
    ]),
    markers: [

      { lng: 117.7, lat: 27.53, name: '漳州市', type: 'alien' ,
        info: '漳州市：共 255 座，为全省变异形土楼绝对核心区，占福建总量超 95%，核心区县：\n' +
            '平和县：147 座（全省单区县变异形土楼数量第一）\n' +
            '诏安县：59 座\n' +
            '云霄县：18 座\n' +
            '漳浦县：17 座\n' +
            '华安县：8 座\n' +
            '南靖县：6 座\n'},
      { lng: 118.1, lat: 27.13, name: '漳州市', type:  'alien'  ,
        info: '漳州市：共 255 座，为全省变异形土楼绝对核心区，占福建总量超 95%，核心区县：\n' +
            '平和县：147 座（全省单区县变异形土楼数量第一）\n' +
            '诏安县：59 座\n' +
            '云霄县：18 座\n' +
            '漳浦县：17 座\n' +
            '华安县：8 座\n' +
            '南靖县：6 座\n'},
      { lng: 117.74, lat: 27.13, name: '漳州市', type: 'alien' ,
        info: '漳州市：共 255 座，为全省变异形土楼绝对核心区，占福建总量超 95%，核心区县：\n' +
            '平和县：147 座（全省单区县变异形土楼数量第一）\n' +
            '诏安县：59 座\n' +
            '云霄县：18 座\n' +
            '漳浦县：17 座\n' +
            '华安县：8 座\n' +
            '南靖县：6 座\n'},
      { lng: 117.24, lat: 27.03, name: '龙岩市', type: 'alien'  ,
        info:
            '龙岩市：共 8 座，仅永定县 8 座，新罗区、连城县、漳平市无分布。\n'},
      { lng: 118.24, lat: 26.23, name: '泉州市', type:  'alien' ,
        info:
            '泉州市：共 4 座，德化县 1 座、石狮市 1 座、泉港区 1 座、洛江区 1 座，仅零星分布。'  },
    ]
  }
}

const sendConfigToMap = () => {
  if (!mapIframe.value || !mapIframe.value.contentWindow) return
  const type = route.query.type || 'round'
  const config = mapConfigByType[type] || mapConfigByType.round
  console.log('发送配置到地图:', config)
  mapIframe.value.contentWindow.postMessage({
    type: 'UPDATE_MAP_CONFIG',
    data: config
  }, '*')
}

const onIframeLoad = () => {
  sendConfigToMap()
}

watch(() => route.query.type, () => {
  sendConfigToMap()
})

const handleMessage = (event) => {
  const { type, tulouType } = event.data
  if (type === 'NAVIGATE_TO_PARAMETER') {
    router.push(`/home/parameter/${tulouType}`)
  } else if (type === 'GO_BACK') {
    router.back()
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
})

onUnmounted(() => {
  window.removeEventListener('message', handleMessage)
})
</script>

<style>
.map-frame {
  width: 100%;
  height: 95vh;
  border: none;
}
</style>