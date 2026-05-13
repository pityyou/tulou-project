<template>
  <div class="parameter-page">
    <div class="bg-overlay"></div>

    <button class="back-btn" @click="$router.back()">
      <span class="arrow">←</span> 返回
    </button>

    <header class="page-header">
      <h1 class="main-title">{{ currentData.title }}</h1>
      <p class="sub-title">{{ currentData.subTitle }}</p>
    </header>

    <div class="parameter-content">
      <section class="image-section">
        <div class="img-wrapper" @click="handleImageClick" style="cursor: pointer;">
          <img :src="currentData.image" :alt="currentData.name" class="main-img" />

          <div class="hover-overlay">
            <div class="overlay-content">
              <p>{{ currentData.hoverIntro }}</p>
              <span class="more-btn">查看实景详情 →</span>
            </div>
          </div>

        </div>
      </section>

      <div class="info-panels">
        <section class="card">
          <div class="card-header"><h3>📋 建筑构造参数</h3></div>
          <div class="card-content scroll-container">
            <div class="param-grid">
              <div class="param-item" v-for="(val, key) in currentData.params1" :key="key">
                <span class="label">{{ key }}:</span>
                <span class="value">{{ val }}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-header"><h3>📜 历史演变与归属</h3></div>
          <div class="card-content scroll-container">
            <div class="param-grid">
              <div class="param-item" v-for="(val, key) in currentData.params2" :key="key">
                <span class="label">{{ key }}:</span>
                <span class="value">{{ val }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {useRoute, useRouter} from 'vue-router';


// 模拟从不同组件/文件关联的数据源
// 实际开发中，你可以将这些数据放在一个单独的 JSON 或 JS 文件中
const tulouDataSource = {
  round: {
    name: '承启楼',
    title: '承启楼 —— 土楼王 · 圆楼之最', // 正标题
    subTitle: 'Chengqi Tower: The King of Tulou, the Greatest Round Tulou', // 副标题
    hoverIntro: '承前启后，四环筑就客家聚居传奇；土楼传世，一砖一瓦镌刻耕读家风。', // 悬停简介
    image: '/pic/Fujian_tulou_main_pic/round_tulou/承启楼（圆形.jpg',
    params1: {
      '建筑形制': '内通廊式圆楼，四环同心相套。',
      '核心结构': '多环。',
      '中心': '单层圆屋（含祖堂、回廊、天井）。',
      '内环': '1层，21个开间，曾作女子私塾。',
      '中环': '分四段，局部 2 层，共 36 个开间，用作客房；外侧墙根设一圈浴室、杂物间；设两眼水井（阴阳井）。',
      '外环': '4 层，总高 12.4 米，直径 62.6 米，每层 67 个开间，设 4 部楼梯；底层为厨房，二层为谷仓，三、四层为卧房。',
      '防御构造': '外环楼一、二层对外不开窗，三、四层仅开小窗。底层外墙厚 1.9 米，屋顶出檐巨大，保护土墙。',
      '门窗布局': '全楼设 1 个大门、2 个边门，大门坐北朝南；门楣书 “承启楼”，对联为 “承前祖德勤和俭，启后孙谋读与耕”。',
      '房间规模': '全楼共 300 多间房。',
      '居住单元': '外环按四兄弟等分居住。',
      '住房特点': '住房大小一律均等。'
    },
    // 第二个卡片：人文历史参数
    params2: {
      '建造者': '江氏十五代祖 江集成。',
      '建造年代': '清康熙四十八年（1709 年），历时 3 年建成。',
      '工程耗时': '历时 3 年建成。',
      '别名': '因建造时天气晴好，又名 “天助楼”。',
      '损毁与重修': '20 世纪 20 年代战乱中被烧毁，1929 年得以重修。',
      '居住规模': '最盛时：80 多户、600 余人居住。\n' +
          '现状：居住江姓 57 户、300 余人，传至第 30 代。\n',
      '荣誉与保护': '1986 年：作为福建民居代表登上中国民居邮票。\n' +
          '2001 年 1 月：公布为福建省重点文物保护单位。\n' +
          '2001 年 6 月：公布为全国重点文物保护单位。\n' +
          '2008 年：作为高北土楼群核心建筑列入世界文化遗产名录。\n'
    }
  },
  square: {
    name: '和贵楼',
    title: '和贵楼 —— 沼泽上的最高方楼', // 正标题
    subTitle: 'Hegui Tower: The Tallest Square Tower on Marshes', // 副标题
    hoverIntro: '坐落于漳州南靖云水谣古镇的和贵楼，是福建土楼中海拔最高、单体最高的方形土楼。它跳出圆形土楼的经典形制，以方正之姿，在沼泽地基上矗立近三百年，完美诠释了客家先民“因地制宜、天人合一”的营造智慧，是闽南秘境中不可复制的建筑奇迹。', // 悬停简介
    image: '/pic/Fujian_tulou_main_pic/square_tulou/方形2.jpg',
    params1: {
      '建筑形制': '内通廊式方形土楼，作为福建方形土楼的巅峰代表，传承中原四合院礼制，是客家建筑与中原文化融合的鲜明体现。',
      '楼层高度': '5层，总高21.5米，是福建土楼中最高的单体建筑，凭借挺拔身姿成为云水谣景区的标志性景观。',
      '平面与占地': '宽36.6米，深28.6米，占地约1055㎡，外围单层“厝”合围前院，形成“厝包楼”的独特布局。',
      '房间数量': '每层24间，共120间，四角设4部楼梯，内侧通走马廊，既能满足大家族聚居需求，又保证了居住的便利性与私密性',
      '墙体结构': '底层夯土墙厚1.3米，往上每层递收10厘米，搭配1米多高的卵石墙脚，以夯土墙承重，楼内采用木穿斗构架，兼具稳固性与极强的防御性能。\n' +
          '屋顶形制：九脊顶出檐设计，13米高土墙搭配巨大出檐，不仅气势恢宏，更能有效实现排水、遮阳，适配闽南地区的气候特点。\n',
      '特殊构造': '内院中心设天井与回廊祖堂，是家族祭祀、议事的核心场所；大门处专门设置水槽，用于抵御火攻，细节之处尽显客家先民的防御智慧。'
    },
    // 第二个卡片：人文历史参数
    params2: {
      '形制溯源与历史地位': '和贵楼属于福建内通廊式方形土楼，是方形土楼形制的集大成者。相较于圆形土楼，方形土楼更早传承了中原四合院的中轴线礼制，是客家先民从中原南迁后，将传统居住文化与闽南山地环境结合的产物。',
      '始建时间': '清雍正十年（公元1732年），距今近300年历史，历经风雨侵蚀仍屹立不倒。',
      '文化归属': '2008年，作为“福建土楼”核心遗产点，被列入《世界文化遗产名录》，成为全人类共同的文化财富。',
      '历史价值': '它不仅是客家家族聚居的载体，更是明清时期闽南地区社会结构、防御需求、营造技术的活化石，见证了客家文化在闽南的扎根与传承。'
    }
  },
  wufeng: {
    name: '福裕楼',
    title: '福裕楼 —— 三堂四落的五凤楼典范', // 正标题
    subTitle: 'Fuyu Tower: The Model of Five Phoenix Tower with Three Halls and Four Wings', // 副标题
    hoverIntro: '坐落于龙岩永定湖坑镇洪坑村的福裕楼，是永定府第式五凤楼的巅峰代表。它以三堂四落、前低后高的经典形制，将中原四合院的礼制文化与客家土楼的营造技术完美融合，在闽西南群山间矗立百余年，是客家五凤楼形制的传世标杆，更是世界文化遗产洪坑土楼群的核心瑰宝。', // 悬停简介
    image: '/pic/Fujian_tulou_main_pic/wufeng_tulou/五凤楼2.png',
    params1: {
      '建筑形制': '府第式五凤楼，永定五凤楼形制的典型代表，传承中原府第礼制，是客家建筑与中原文化融合的巅峰之作。',
      '楼层高度': '主体前低后高，前楼2层、横楼3层、后楼（主楼）5层，总高约16米；屋脊层层叠落，飞檐翘角，如凤凰展翅。',
      '平面与占地': '主体占地约4000平方米（含门前广场、外围院落共7000余平方米），采用三堂四落式布局，中轴线对称，楼前设三个大门，外观连成一体，内部分为三大单元。',
      '房间数量': '全楼包含166个房间、22个厅堂及6个天井，空间层次丰富，满足大家族聚居与礼制活动的双重需求。',
      '墙体结构': '夯土墙与砖木结构结合，穿斗、抬梁混合式木构架，楼门坪与围墙用河卵石铺砌，做工精细，与自然环境浑然一体。',
      '屋顶形制': '前堂、中堂为断檐悬山顶，后堂为断檐歇山顶，飞檐翘角，前、中、后堂屋顶作三段迭落，由前往后层层升高，彰显五凤楼“凤凰展翅”的意象。',
      '特殊构造': '中厅（祖堂）高大宽敞，比其他房间高1米多，雕梁画栋，是家族祭祀、议事的核心；后楼为族长居所，彰显尊卑秩序；两侧横楼对称布局，外侧设平房用作附属用房，功能分区完备。'
    },
    // 第二个卡片：人文历史参数
    params2: {
      '形制溯源与历史地位': '福裕楼属于福建府第式五凤楼，是五凤楼形制的集大成者。五凤楼是客家土楼中最接近中原四合院的形制，由客家先民南迁后，将中原府第文化与闽南山地环境结合发展而来，是客家文化传承中原文明的鲜明载体。',
      '始建时间': '清光绪六年（公元1880年）始建，主流记载历时3年建成，部分文献记前后耗时约10年，耗资十多万光洋，由汀州知府张星炳设计并题写楼名。',
      '文化归属': '2008年，作为“福建土楼・洪坑土楼群”核心遗产点，被列入《世界文化遗产名录》，是福建五凤楼的代表之作。',
      '历史价值': '它是客家府第文化的活化石，既保留了中原礼制的尊卑秩序，又适配客家大家族聚居的需求，见证了客家文化与中原文化的深度融合，以及近代客家的对外交流与发展。'
    }
  },
  alien: {
    name: '顺源楼',
    title: '顺源楼 —— 顺溪而建的五角异形土楼', // 正标题
    subTitle: 'Shunyuan Tower: The Special-shaped Pentagon Tulou Built Along the Stream', // 副标题
    hoverIntro: '坐落于龙岩永定高头乡高东村溪边的顺源楼，是福建土楼中罕见的五角形内通廊式土楼。它跳出圆、方的经典形制，以不规则五角之姿顺溪而建，在三角形坡地上因地制宜、顺势而为，完美诠释了客家先民 “天人合一、灵活营造” 的建筑智慧，是福建异形土楼中难得的匠心佳作。', // 悬停简介
    image: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼3.png',
    params1: {
      '建筑形制': '五角形内通廊式土楼，福建异形土楼代表，以地形为蓝本自由布局。',
      '楼层高度': '主体三层，随坡高下，前半部三层、后半部两层，顺应地势。',
      '平面与占地': '不规则五边形，沿溪一侧为弧形，顺溪而建，选址溪边三角形地段。',
      '空间布局': '内院呈三角形，分上下两庭院，下院矮墙分隔，上院与二层敞厅连通。',
      '结构特点': '祖堂居中对称，兼顾宗族祭祀与地形适配，彰显“因地制宜”理念。',
      '墙体结构': '夯土墙承重，搭配木穿斗构架，结构稳固，历经近200年风雨（2016年翻盖瓦顶，2018年火灾后主体完好）。',
      '特殊构造': '沿溪弧形墙身，减少水流冲击，最大化利用地形。'
    },
    // 第二个卡片：人文历史参数
    params2: {
      '形制溯源与历史地位': '顺源楼属于福建内通廊式异形土楼，是方形、圆形土楼之外，客家先民为适应特殊地形发展出的创新形制。它传承了客家土楼的核心营造技术，同时打破形制束缚，是客家建筑灵活性与适应性的鲜明体现。',
      '始建时间': '清道光十九年（公元 1839 年），由客家江姓建造，距今近 200 年历史。',
      '文化归属': '作为福建土楼的重要组成部分，是客家土楼多样性的实物见证，丰富了福建土楼的形制体系（非世界文化遗产、非文物保护单位）。',
      '历史价值': '它是客家先民适应闽西南复杂地形的活化石，见证了客家营造技术的灵活性与创新性，为研究中国传统民居的因地制宜营造提供了珍贵实例。'
    }
  }
};



const route = useRoute();
const router = useRouter(); // 初始化跳转工具
// 通过路由参数 (例如 /parameter/round) 来决定显示哪份资料
const type = computed(() => route.params.type || 'round');

const currentData = computed(() => {
  return tulouDataSource[type.value] || tulouDataSource.round;
});

// 假设你通过路由参数获取当前类型，例如 /parameter/round
const currentType = computed(() => route.params.type)

const handleImageClick = () => {
  // 定义类型与路径的映射关系
  const routeMap = {
    'round': '/home/yuan-3d',   // 圆形土楼 -> Yuan_3d.vue
    'square': '/home/fang-3d',  // 方形土楼 -> Fang_3d.vue
    'wufeng': '/home/wu-3d',    // 五凤楼   -> Wu_3d.vue
    'alien': '/home/yi-3d'      // 异形土楼 -> Yi_3d.vue
  }

  // 获取目标路径
  const targetPath = routeMap[currentType.value]

  if (targetPath) {
    router.push(targetPath)
  } else {
    console.error('未找到对应的3D页面路径，当前类型为:', currentType.value)
  }
}

</script>

<style scoped>
/* 3. 返回按钮：提高 z-index 确保永远在最上方 */
.back-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  background: #8b4513;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 5px;
  cursor: pointer;
  font-family: "Kaiti", serif;
  font-size: 1.1rem;
  z-index: 99; /* 极高层级 */
  transition: background 0.3s;
}

.parameter-page {
  width: 100%;
  height: 95vh;
  padding: 20px 40px;
  box-sizing: border-box;
  overflow: hidden;
  position: relative; /* 必须设置为 relative，作为伪元素的定位参考 */
  background: #fdfaf2; /* 基础底色，确保背景图变淡后有底色衬托 */
}

/* 2. 背景图层 */
.parameter-page::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('/pic/tulou_parameter/background.jpeg');
  background-size: cover;
  background-position: center;
  opacity: 0.3;
  z-index: 0;
  pointer-events: none;
}

.back-btn:hover {
  background: #a0522d;
}

/* 3. 确保页面内容在背景之上 */
.page-header, .parameter-content, .back-btn {
  position: relative;
  z-index: 1; /* 提高层级，使其显示在透明背景图上方 */
}

/* 4. 标题区：固定高度 */
.page-header {
  text-align: center;
  height: 80px; /* 固定高度方便下方计算 */
  margin-top: 10px;
  margin-bottom: 10px;
  position: relative;
  z-index: 10;
}
.main-title {
  font-family: "Kaiti", serif;
  font-size: 2.2rem;
  color: #8b4513;
  margin: 0;
}
.sub-title {
  font-size: 0.9rem;
  color: #666;
  margin: 5px 0 0 0;
  letter-spacing: 1px;
}

/* 2. 图片包装器与悬停特效 */
.img-wrapper {
  position: relative; /* 必须为相对定位 */
  overflow: hidden;   /* 必须裁剪超出的悬停层 */
  border-radius: 8px;
  cursor: pointer;
}

.main-img {
  width: 100%;
  display: block;
  transition: transform 0.5s ease;
}

/* 悬停层初始状态：位于图片底部之外 */
.hover-overlay {
  position: absolute;
  left: 0;
  bottom: -100%; /* 初始隐藏在下方 */
  width: 100%;
  height: 25%;    /* 遮盖高度 */
  background: rgba(139, 69, 19, 0.8); /* 半透明棕色 */
  color: white;
  transition: bottom 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  display: flex;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
}
.img-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  cursor: pointer;
  background: white;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

/* 鼠标悬停时的状态 */
.img-wrapper:hover .hover-overlay {
  bottom: 0; /* 弹起 */
}

.img-wrapper:hover .main-img {
  transform: scale(1.05); /* 图片轻微放大 */
}

.overlay-content h4 {
  font-family: "Kaiti", serif;
  font-size: 1.2rem;
  margin: 0 0 10px 0;
  border-bottom: 1px solid rgba(255,255,255,0.3);
  display: inline-block;
}

.overlay-content p {
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 10px;
}

.more-btn {
  font-size: 0.8rem;
  background: rgba(255,255,255,0.2);
  padding: 4px 12px;
  border-radius: 20px;
}

/* 3. 调整主容器高度以适配标题 */
.parameter-content {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 30px;
  height: calc(100% - 40px); /* 动态减去标题和按钮的高度 */
}


/* 图片下方的文字容器 */
.img-caption {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: center; /* 文字居中 */
  font-family: "Kaiti", "STKaiti", serif; /* 优先使用楷体 */
  font-size: 1.4rem;
  color: #333;
  letter-spacing: 2px; /* 增加字间距，更有质感 */
  position: relative;
}

/* 名字部分的加粗强调 */
.img-caption strong {
  color: #8b4513; /* 使用主题棕色 */
  margin-right: 8px;
}


/* 交互效果：当鼠标悬停在大图区域时，提示文字变色 */
.img-wrapper:hover {
  background: #8b4513;
  color: white;
}


/* 5. 主内容区：动态计算剩余高度 */
.parameter-content {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 30px;
  /* 100vh - 标题高度(80) - 边距和按钮空间 */
  height: calc(100vh - 240px);
  position: relative;
  z-index: 10;
}

/* 左侧图片区域 */
.image-section {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.info-panels {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%; /* 锁定高度，不让内容撑开 */
  min-height: 0; /* 允许内部元素收缩 */
}

.card {
  flex: 1; /* 两个卡片平分 50% */
  min-height: 0; /* 极其重要：防止卡片被内容撑长 */
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 15px;
  padding: 20px;
  border-left: 5px solid #8b4513;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.card-header {
  flex-shrink: 0; /* 标题保持固定高度 */
  border-bottom: 1px solid #eee;
  margin-bottom: 15px;
  padding-bottom: 10px;
}

.card-header h3 {
  margin: 0;
  font-family: "Kaiti", serif;
  color: #8b4513;
}

.scroll-container {
  flex: 1;
  overflow-y: auto; /* 内容超出时，这里会变出滚动条 */
  padding-right: 10px;
}

/* 参数排版 */
.param-grid {
  display: grid;
  grid-template-columns: 85px 1fr; /* 固定左边标签宽度 */
  gap: 15px;
}

.param-item {
  display: contents; /* 保持 grid 布局 */
}

.label {
  font-weight: bold;
  color: #8b4513;
  font-size: 0.95rem;
}

.value {
  color: #333;
  font-size: 0.95rem;
  line-height: 1.6;
  white-space: pre-wrap; /* 关键：让数据里的换行符生效 */
  word-break: break-all;
}

/* 滚动条美化 */
.scroll-container::-webkit-scrollbar {
  width: 6px;
}
.scroll-container::-webkit-scrollbar-thumb {
  background: #d2b48c;
  border-radius: 10px;
}

/* 图片样式保持原有 */
.main-img {
  max-width: 100%;
  max-height: 75vh;
  object-fit: cover;
  border-radius: 8px;
  border: 5px solid #fff;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}
</style>