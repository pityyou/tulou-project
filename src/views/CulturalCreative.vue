<template>
  <div class="culture-page">
    <header class="page-header">
      <h1 class="title">土楼文创 · 匠心传承</h1>
      <p class="subtitle">每一件礼品，都是一段活着的历史</p>
    </header>

    <div class="product-grid">
      <div v-for="item in products" :key="item.id" class="product-card" @click="openDetail(item)">
        <div class="product-img-wrapper">
          <img :alt="item.name" :src="item.variants[0].images[0]">
        </div>
        <div class="product-info">
          <div class="info-top">
            <h3>{{ item.name }}</h3>
            <span class="tag">非遗传承</span>
          </div>
          <p class="card-desc">{{ item.description }}</p>
          <div class="price-row">
            <span class="cny">¥{{ item.variants[0].price }} <small>起</small></span>
            <span class="view-detail">点击了解 →</span>
          </div>
        </div>
      </div>
    </div>

    <transition name="modal-fade">
      <div v-if="showDetailModal" class="modal-overlay" @click.self="closeDetail">
        <div class="modal-window detail-window">
          <button class="close-btn" @click="closeDetail">✕</button>

          <div class="modal-layout">
            <div class="modal-left">
              <div class="gallery-viewport">
                <img :src="currentVariant.images[activeImageIndex]" class="main-slide"/>
                <div class="variant-label-overlay">
                  {{ currentVariant.name }} ({{ activeImageIndex + 1 }}/{{ currentVariant.images.length }})
                </div>
              </div>

              <div v-if="currentVariant.images.length > 1" class="image-thumbnails">
                <div
                    v-for="(img, idx) in currentVariant.images"
                    :key="idx"
                    :class="{ active: activeImageIndex === idx }"
                    class="thumb-item"
                    @click="activeImageIndex = idx"
                >
                  <img :src="img">
                </div>
              </div>

              <div class="culture-story">
                <h4>— 商品简介 —</h4>
                <p>{{ currentVariant.story }}</p>
              </div>
            </div>

            <div class="modal-main">
              <h2 class="item-title">{{ selectedItem.name }}</h2>

              <div class="section-group">
                <p class="section-title">选择款式</p>
                <div class="style-grid">
                  <div
                      v-for="(v, idx) in selectedItem.variants"
                      :key="idx"
                      :class="{ active: activeVariantIndex === idx }"
                      class="style-item"
                      @click="selectVariant(idx)"
                  >
                    <img :src="v.images[0]" class="style-thumb">
                    <span class="style-name">{{ v.name }}</span>
                  </div>
                </div>
              </div>

              <div class="section-group">
                <p class="section-title">支付方式</p>
                <div class="pay-options">
                  <div :class="{ active: payMode === 'cash' }" class="pay-card" @click="payMode = 'cash'">
                    <span class="pay-label">现金支付</span>
                    <span class="pay-val">¥{{ currentVariant.price }}</span>
                  </div>
                  <div :class="{ active: payMode === 'points' }" class="pay-card" @click="payMode = 'points'">
                    <span class="pay-label">积分兑换</span>
                    <span class="pay-val">{{ currentVariant.points }} P</span>
                  </div>
                </div>
              </div>

              <div class="action-bar">
                <button class="btn-add" @click="addToCart">
                  加入清单
                </button>

                <button
                    :style="payMode === 'points' && userState.points < currentVariant.points ? 'background: #ccc; cursor: not-allowed;' : ''"
                    class="btn-buy"
                    @click="handlePurchase"
                >
  <span v-if="payMode === 'points' && userState.points < currentVariant.points">
    积分不足 (需 {{ currentVariant.points }}P)
  </span>
                  <span v-else>立即拥有</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <transition name="pop">
      <div v-if="cart.length > 0" class="floating-cart" @click="showCartModal = true">
        <span class="cart-icon">🛒</span>
        <span class="cart-count">{{ cart.length }}</span>
      </div>
    </transition>

    <transition name="modal-fade">
      <div v-if="showCartModal" class="modal-overlay" @click.self="showCartModal = false">
        <div class="modal-window cart-window">
          <header class="cart-header">
            <h3>选购清单</h3>
            <button class="close-btn" @click="showCartModal = false">✕</button>
          </header>

          <div class="cart-list">
            <div v-for="(cartItem, index) in cart" :key="index" class="cart-item">
              <div class="mini-img-box">
                <img :src="cartItem.styleImage">
              </div>
              <div class="item-info">
                <h4>{{ cartItem.baseName }}</h4>
                <span class="v-tag">{{ cartItem.styleName }}</span>
              </div>
              <div class="item-right">
                <span class="p-val">{{ cartItem.mode === 'cash' ? '¥' + cartItem.price : cartItem.points + 'P' }}</span>
                <button class="del-btn" @click="removeFromCart(index)">✕</button>
              </div>
            </div>
          </div>

          <footer class="cart-footer">
            <div class="total-bar">
              <span>共计 {{ cart.length }} 件文创</span>
              <div v-if="cart.some(i => i.mode === 'points')" style="font-size: 0.9rem; color: #8b4513;">
                需支付总积分：{{ cart.reduce((s, i) => i.mode === 'points' ? s + i.points : s, 0) }} P
              </div>
            </div>

            <button
                class="btn-checkout"
                @click="handleCheckout"
                :disabled="cart.length === 0"
                :style="cart.length === 0 ? 'background: #ccc !important; cursor: not-allowed;' : ''"
            >
              确认结算
            </button>
          </footer>
        </div>
      </div>
    </transition>

  </div>
</template>

<script setup>
import {computed, ref} from 'vue';
import {deductPoints, userState} from '@/store/userStore';

// 商品数据：包含单独的介绍(story)和参数(specs)
const products = ref([
  {
    id: 1,
    name: '福楼雅集・土楼风物冰箱贴套装（5 款 / 套）',
    description: '以非遗珐琅彩工艺复刻土楼形制与客家烟火，一套解锁圆楼、方楼、内景等经典场景，将千年围楼的东方美学凝于方寸磁吸之间。',
    variants: [
      {
        name: '福楼雅集・方楼春韵冰箱贴',
        price: 16.90,
        points: 169,
        story: '以客家方形土楼为原型，采用非遗珐琅彩工艺，还原夯土黄墙与青瓦形制，搭配春日桃花与青绿山水，复刻土楼 “聚族而居” 的建筑美学。金属磁吸设计，色彩鲜亮不易褪色，贴于冰箱之上，既是记录土楼之旅的纪念信物，也是承载客家文化的家居装饰，把方楼的烟火气定格在家中。',
        images: [
          '/pic/CulturalCreative/1a/1.jpg',
        ]
      },
      {
        name: '福楼雅集・围楼内景冰箱贴',
        price: 16.90,
        points: 169,
        story: '以永定土楼内部天井场景为灵感，复刻环形围楼的层叠屋檐与晒谷场景，用珐琅彩工艺还原土楼的生活烟火气。搭配桃花枝与传统纹样，寓意 “围楼藏福，岁岁丰登”，金属磁吸设计稳固耐用，是兼具纪念意义与文化价值的土楼文创。',
        images: [
          '/pic/CulturalCreative/1a/2.jpg',
        ]
      },
      {
        name: '福楼雅集・圆楼晴光冰箱贴',
        price: 16.90,
        points: 169,
        story: '以经典圆形土楼为原型，用清新蓝白配色还原晴日里的围楼景致，搭配桃花枝与浅蓝晴空，复刻土楼 “天圆地方” 的东方美学理念。采用非遗珐琅彩工艺上色，边缘鎏金工艺精致细腻，磁吸设计适配冰箱、白板等多种场景，是自带土楼浪漫气息的家居小物。',
        images: [
          '/pic/CulturalCreative/1a/3.jpg',
        ]
      },
      {
        name: '福楼雅集・楼映灯笼冰箱贴',
        price: 16.90,
        points: 169,
        story: '以永定振成楼为原型，复刻土楼外墙红灯笼的热闹景致，用暖黄夯土墙与红黑配色还原围楼的喜庆氛围。搭配春日桃花枝，寓意 “楼纳千祥，福运常伴”，采用高温珐琅彩工艺，色彩饱满不易掉色，磁吸设计稳固耐用，是兼具纪念意义与文化祝福的伴手礼。',
        images: ['/pic/CulturalCreative/1a/4.jpg',
        ]
      },
      {
        name: '福楼雅集・土楼立面冰箱贴',
        price: 16.90,
        points: 169,
        story: '以土楼正立面为设计核心，还原夯土黄墙、朱红大门与层叠屋檐的经典形制，用非遗珐琅彩工艺复刻客家围楼的建筑细节。搭配桃花枝与传统水纹，将土楼的东方美学凝于方寸之间，磁吸设计适配多种场景，是记录土楼之旅的温暖信物。',
        images: [
          '/pic/CulturalCreative/1a/5.jpg',
        ]
      },
    ]
  },
  {
    id: 2,
    name: '福楼雅集・繁花徽章',
    description: '以非遗珐琅彩工艺复刻怀远楼形制，融合星月繁花元素，将客家围楼的东方浪漫凝于鎏金方寸之间。',
    variants: [
      {
        name: '福楼雅集・怀远楼繁花徽章',
        price: 16.9,
        points: 169,
        story: '以福建土楼怀远楼为原型，采用非遗珐琅彩工艺复刻建筑形制，环形设计融合客家围楼与繁花星月元素，寓意 “围楼藏福，繁花似锦”。金属徽章边缘鎏金，色彩鲜亮不易褪色，可别在衣物、背包或手账本上，既是记录土楼之旅的纪念信物，也是承载客家建筑美学的随身装饰，把怀远楼的东方浪漫带在身边。',
        images: [
          '/pic/CulturalCreative/1b/1.jpg',
        ]
      },
    ]
  },
  {
    id: 3,
    name: '福楼雅集・土楼风物明信片套装（13 张 / 套）',
    description: '以非遗油画肌理技法复刻永定土楼盛景，用浓烈笔触再现客家围楼的烟火与霞光，将千年东方建筑美学凝于方寸之间。',
    variants: [
      {
        name: '福楼雅集・土楼风物明信片套装',
        price: 32.90,
        points: 329,
        story: '收录 13 幅永定土楼标志性建筑实拍，全景式呈现客家围楼的建筑形制与人文风貌，复刻 “聚族而居” 的传统家风与非遗建筑美学。套装采用国风礼盒包装，内含 13 张明信片，涵盖振成楼、承启楼、初溪土楼群等多个场景，附对应建筑解读卡片，可寄赠、收藏、手账装饰，是兼具纪念意义与文化价值的土楼文创伴手礼。',
        images: [
          '/pic/CulturalCreative/1c/1.jpg',
          '/pic/CulturalCreative/1c/2.jpg',
          '/pic/CulturalCreative/1c/3.jpg',
          '/pic/CulturalCreative/1c/4.jpg',
          '/pic/CulturalCreative/1c/5.jpg',
          '/pic/CulturalCreative/1c/6.jpg',
          '/pic/CulturalCreative/1c/7.jpg',
          '/pic/CulturalCreative/1c/8.jpg',
          '/pic/CulturalCreative/1c/9.jpg',
          '/pic/CulturalCreative/1c/10.jpg',
          '/pic/CulturalCreative/1c/11.jpg',
          '/pic/CulturalCreative/1c/12.jpg',
          '/pic/CulturalCreative/1c/13.jpg',
        ]
      },
    ]
  },
  {
    id: 4,
    name: '福楼雅集・土楼映霞团扇三色套装',
    description: '收录原木、胡桃木、白漆三款团扇，一套解锁土楼映霞的三种风格表达，附专属国风礼盒包装，自用收藏两相宜，也是极具心意的旅行伴手礼。',
    variants: [
      {
        name: '福楼雅集・土楼映霞油画团扇（原木款）',
        price: 19.90,
        points: 199,
        story: '以世界文化遗产永定振成楼为原型，采用非遗油画肌理工艺，再现霞光中土楼的璀璨景致，将客家围楼的烟火气与传统团扇形制融为一体。搭配天然原木扇架，纹理温润自然，可手持纳凉，也可作为桌面摆件，把土楼的东方浪漫，藏进日常的方寸之间。',
        images: [
          '/pic/CulturalCreative/1d/1.jpg',
        ]
      },
      {
        name: '福楼雅集・土楼映霞油画团扇（胡桃木款）',
        price: 22.90,
        points: 229,
        story: '以非遗油画重彩技法还原土楼霞光盛景，浓烈笔触复刻客家围楼的温暖质感，扇面延续传统团扇形制，兼具实用与观赏价值。搭配深色胡桃木扇架，纹理细腻沉稳，适配中式、复古家居风格，是兼具非遗美学与实用价值的土楼文创。',
        images: [
          '/pic/CulturalCreative/1d/2.jpg',
        ]
      },
      {
        name: '福楼雅集・土楼映霞油画团扇（白漆款）',
        price: 19.90,
        points: 199,
        story: '以油画肌理工艺定格永定土楼的霞光瞬间，将客家建筑的东方意境与现代审美结合，扇面色彩明快，适配多种场景。搭配清新白漆实木扇架，风格简约百搭，可作为桌面装饰摆件，也可手持纳凉，是自带土楼烟火气的小众非遗文创。',
        images: [
          '/pic/CulturalCreative/1d/3.jpg',
        ]
      },
    ]
  },
  {
    id: 5,
    name: '福楼雅集・振成楼围扇书签',
    description: '以团扇形制，将客家围楼的建筑美学与非遗珐琅、工笔重彩、叶脉压膜工艺相融，把千年土楼的东方浪漫凝于方寸书页之间。',
    variants: [
      {
        name: '福楼雅集・振成楼围扇书签',
        price: 16.9,
        points: 169,
        story: '以世界文化遗产永定振成楼为原型，复刻宋代团扇形制，将客家 “围龙聚福” 的建筑理念，凝于方寸扇面之间。采用非遗高温珐琅彩工艺，还原夯土黄墙与春日桃花的雅致色调，可拆卸吊坠刻有 “永定土楼” 字样，既是标记书页的实用文具，也是承载客家 “圆方和合” 东方美学的随身信物。',
        images: [
          '/pic/CulturalCreative/1e/1.jpg',
        ]
      },
    ]
  },
  {
    id: 6,
    name: '福楼雅集・土楼叶脉雅笺',
    description: '以叶脉形制，将客家围楼的建筑美学与非遗珐琅、工笔重彩、叶脉压膜工艺相融，把千年土楼的东方浪漫凝于方寸书页之间。',
    variants: [
      {
        name: '福楼雅集・土楼叶脉雅笺',
        price: 12.90,
        points: 129,
        story: '以天然叶脉为载体，取 “叶脉藏万象，土楼纳千福” 之意，将永定土楼与客家青绿山水绘于其上，暗合传统水墨山水的留白意境。高透压膜工艺防水防皱，可书写定制寄语，让每一片叶脉都带着自然肌理与土楼烟火气，成为自带诗意的小众非遗文创。',
        images: [
          '/pic/CulturalCreative/1f/1.jpg',
        ]
      },
    ]
  },
  {
    id: 7,
    name: '福楼雅集・千里江山土楼书签',
    description: '以青绿山水形制，将客家围楼的建筑美学与非遗珐琅、工笔重彩、叶脉压膜工艺相融，把千年土楼的东方浪漫凝于方寸书页之间。',
    variants: [
      {
        name: '福楼雅集・千里江山土楼书签',
        price: 16.9,
        points: 169,
        story: '致敬非遗青绿山水画技法，以《千里江山图》配色为灵感，还原永定土楼与山水相融的诗意场景。仿古画边框设计搭配黄铜仿珐琅工艺，复刻传统工笔重彩的细腻质感，夹在书页间，土楼檐角与青绿山水相映，每一次翻页都是一场微型东方美学展。',
        images: [
          '/pic/CulturalCreative/1g/1.jpg',
        ]
      },
    ]
  },
  {
    id: 8,
    name: '福楼雅集·土楼钥匙扣',
    description: '以非遗珐琅彩工艺复刻永定土楼形制，用经典与渐变两种色彩演绎客家围楼的千年烟火与东方浪漫。',
    variants: [
      {
        name: '土楼印象・围龙古韵钥匙扣',
        price: 19.9,
        points: 199,
        story: '以永定土楼振成楼为原型，还原夯土黄墙与红瓦飞檐的经典形制，采用高温珐琅彩工艺复刻建筑细节。金属材质耐磨防刮，搭配可旋转龙虾扣，既是实用钥匙扣，也是随身携带的世遗文化信物，把客家围龙的千年故事带在身边。',
        images: [
          '/pic/CulturalCreative/1h/1.jpg',
        ]
      },
      {
        name: '土楼印象・星河檐影钥匙扣',
        price: 22.9,
        points: 229,
        story: '在经典土楼造型基础上，以蓝金渐变珐琅工艺还原 “檐映星河” 的诗意画面，复刻土楼环形屋檐的层叠光影。金属材质搭配顺滑龙虾扣，兼具实用性与收藏感，把客家建筑的东方浪漫，变成日常里的小惊喜。',
        images: [
          '/pic/CulturalCreative/1h/2.jpg',
        ]
      },
    ]
  },
]);

// 状态管理
const showDetailModal = ref(false);
const showCartModal = ref(false);
const selectedItem = ref(null);
const activeVariantIndex = ref(0);
const activeImageIndex = ref(0);
const payMode = ref('cash');
const cart = ref([]);

const currentVariant = computed(() => {
  return selectedItem.value ? selectedItem.value.variants[activeVariantIndex.value] : null;
});

// 逻辑方法
const openDetail = (item) => {
  selectedItem.value = item;
  activeVariantIndex.value = 0;
  activeImageIndex.value = 0; // 重置图片索引
  showDetailModal.value = true;
};

const closeDetail = () => {
  showDetailModal.value = false;
};

// 切换款式时，重置图片索引到第一张
const selectVariant = (idx) => {
  activeVariantIndex.value = idx;
  activeImageIndex.value = 0;
};

const addToCart = () => {
  // 游客校验
  if (userState.userRole === 'guest') {
    alert('请先登录后再加入选购清单');
    return;
  }

  cart.value.push({
    baseName: selectedItem.value.name,
    styleName: currentVariant.value.name,
    styleImage: currentVariant.value.images[0],
    price: currentVariant.value.price,
    points: currentVariant.value.points,
    mode: payMode.value // 记录当时选择的是“现金”还是“积分”
  });

  closeDetail();
  // 提示添加成功
  console.log('已加入清单:', currentVariant.value.name);
  showCartModal.value = true;
};

const removeFromCart = (i) => {
  cart.value.splice(i, 1);
  if (cart.value.length === 0) showCartModal.value = false;
};


const handlePurchase = () => {
  // 游客校验
  if (userState.userRole === 'guest') {
    alert('请先登录后再加入选购清单');
    return;
  }
  // 如果选择的是积分支付
  if (payMode.value === 'points') {
    const success = deductPoints(currentVariant.value.points);
    if (success) {
      alert(`购买成功！扣除 ${currentVariant.value.points} 积分，剩余 ${userState.points} 积分。`);
      closeDetail(); // 购买成功后关闭弹窗
    }
    // 如果 deductPoints 返回 false，函数内部已经 alert 过余额不足或游客身份了
  } else {
    // 现金支付逻辑（目前暂作提示）
    alert(`现金支付 ¥${currentVariant.value.price} 订单已提交`);
    closeDetail();
  }
};
const handleCheckout = () => {
  if (cart.value.length === 0) return;

  // 1. 分类统计
  let totalPoints = 0;
  let totalCash = 0;

  cart.value.forEach(item => {
    if (item.mode === 'points') {
      totalPoints += item.points;
    } else {
      totalCash += item.price;
    }
  });

  // 2. 积分结算逻辑
  if (totalPoints > 0) {
    // 调用之前在 扣分函数
    const success = deductPoints(totalPoints);

    if (!success) {
      // 如果扣分失败（积分不足），终止结算
      return;
    }
  }

  // 3. 现金结算逻辑（此处通常是对接支付接口，目前模拟成功）
  if (totalCash > 0) {
    console.log(`正在发起现金支付：¥${totalCash.toFixed(2)}`);
  }

  // 4. 结算成功后的处理
  alert(`结算成功！${totalPoints > 0 ? '扣除 ' + totalPoints + ' 积分' : ''}`);

  cart.value = []; // 清空购物车
  showCartModal.value = false; // 关闭购物车窗口
};
</script>

<style scoped>

.culture-page {
  padding: 40px 5%;
  min-height: 100vh;
  font-family: "Kaiti", "STKaiti", serif;
  color: #5d3a1a;

  background-image:
      linear-gradient(rgba(253, 250, 242, 0.7), rgba(253, 250, 242, 0.7)), /* 70% 不透明度的米色蒙版 */
      url('/pic/background/a.jpeg');

  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.title {
  font-size: 2.8rem;
  margin: 0;
  color: #8b4513;
}

.subtitle {
  letter-spacing: 4px;
  opacity: 0.8;
}

/* 商品卡片列表 */
.product-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1100px;
  margin: 0 auto;
}

.product-card {
  display: flex;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(139, 69, 19, 0.05);
  cursor: pointer;
  transition: 0.3s;
  height: 200px;
  border: 1px solid rgba(139, 69, 19, 0.1);
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(139, 69, 19, 0.1);
}

.product-img-wrapper {
  width: 300px;
  flex-shrink: 0;
}

.product-img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.info-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag {
  font-size: 1rem;
  background: #8b4513;
  color: white;
  padding: 3px 10px;
  border-radius: 20px;
}

.card-desc {
  color: #888;
  font-size: 0.95rem;
  margin: 10px 0;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cny {
  color: #8b4513;
  font-weight: bold;
  font-size: 1.5rem;
}

/* 弹窗遮罩层 (已修复背景) */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7); /* 深色遮罩 */
  backdrop-filter: blur(10px); /* 毛玻璃模糊 */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

/* 详情弹窗主体 */
.detail-window {
  width: 95%;
  max-width: 1100px;
  background: white;
  border-radius: 30px;
  overflow: hidden;
  position: relative;
}

.modal-layout {
  display: flex;
  flex-wrap: wrap;
  height: 85vh;
  overflow-y: auto;
}

/* 左侧内容 */
.modal-left {
  flex: 1.2;
  min-width: 450px;
  background: #f9f6f2;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #eee;
}

.gallery-viewport {
  height: 450px;
  position: relative;
}

.main-slide {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.variant-label-overlay {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.9);
  padding: 5px 15px;
  border-radius: 20px;
  color: #8b4513;
  font-weight: bold;
}

.culture-story {
  padding: 40px;
}

.culture-story h4 {
  text-align: center;
  color: #8b4513;
  margin-bottom: 20px;
  font-size: 1.2rem;
  border-bottom: 1px solid #e5d5c5;
  padding-bottom: 10px;
}

.culture-story p {
  line-height: 1.8;
  color: #5d3a1a;
  font-size: 1rem;
  text-indent: 2em;
}

/* 右侧内容 */
.modal-main {
  flex: 0.8;
  padding: 40px;
  min-width: 350px;
}

.item-title {
  font-size: 2rem;
  color: #5d3a1a;
  margin-bottom: 30px;
}

.section-group {
  margin-bottom: 35px;
}

.section-title {
  font-weight: bold;
  margin-bottom: 15px;
  color: #8b4513;
}

.style-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 15px;
}

.style-item {
  border: 2px solid #eee;
  border-radius: 12px;
  padding: 10px;
  cursor: pointer;
  text-align: center;
  transition: 0.2s;
}

.style-item.active {
  border-color: #8b4513;
  background: #fdfaf2;
}

.style-thumb {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 8px;
}

.pay-options {
  display: flex;
  gap: 15px;
}

.pay-card {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
}

.pay-card.active {
  background: #8b4513;
  color: white;
  border-color: #8b4513;
}

.action-bar {
  display: flex;
  gap: 15px;
  margin-top: 40px;
}

.btn-add, .btn-buy {
  flex: 1;
  padding: 20px;
  border: none;
  border-radius: 15px;
  font-weight: bold;
  cursor: pointer;
  font-family: "Kaiti";
  font-size: 1.1rem;
}

.btn-add {
  background: #f0e6dc;
  color: #8b4513;
}

.btn-buy {
  background: #8b4513;
  color: white;
}

.culture-page {
  padding: 40px 5%;
  min-height: 100vh;
  font-family: "Kaiti", serif;
}

/*  多图缩略图导航样式 */
.image-thumbnails {
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 15px;
  background: #fff;
}

.thumb-item {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: 0.2s;
  opacity: 0.6;
}

.thumb-item.active {
  border-color: #8b4513;
  opacity: 1;
  transform: scale(1.1);
}

.thumb-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 弹窗基础布局保持一致 */
.detail-window {
  width: 95%;
  max-width: 1100px;
  background: white;
  border-radius: 30px;
  overflow: hidden;
  position: relative;
}

.modal-layout {
  display: flex;
  flex-wrap: wrap;
  height: 85vh;
  overflow-y: auto;
}

.modal-left {
  flex: 1.2;
  min-width: 450px;
  background: #f9f6f2;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #eee;
}

.gallery-viewport {
  height: 450px;
  position: relative;
  background: #000;
}

.main-slide {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 购物车窗口  */
.cart-window {
  width: 90%;
  max-width: 600px;
  background-color: #fdfaf2; /* 恢复米色纸质感 */
  padding: 35px;
  border-radius: 24px;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4);
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.cart-list {
  max-height: 380px;
  overflow-y: auto;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 0;
  border-bottom: 1px dashed #e5d5c5;
}

.mini-img-box {
  width: 65px;
  height: 65px;
  border-radius: 10px;
  overflow: hidden;
}

.mini-img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info h4 {
  margin: 0;
  font-size: 1.5rem;
}

.v-tag {
  font-size: 1rem;
  color: #8b4513;
  opacity: 0.7;
}

.item-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.del-btn {
  background: none;
  border: none;
  color: #bbb;
  cursor: pointer;
  font-size: 1.4rem;
}

/* 结算按钮样式 */
.cart-footer {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 2px dashed #e5d5c5;
}

.total-bar {
  text-align: right;
  margin-bottom: 15px;
  color: #8b4513;
  font-weight: bold;
}

.btn-checkout {
  width: 100%;
  padding: 18px;
  background: #8b4513 !important; /* 强制土楼棕色 */
  color: white !important;
  border: none;
  border-radius: 12px;
  font-size: 1.2rem;
  font-weight: bold;
  font-family: "Kaiti";
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(139, 69, 19, 0.3);
  transition: 0.3s;
}

.btn-checkout:hover {
  transform: translateY(-3px);
  background: #a0522d !important;
}

/* 其他 UI */
.floating-cart {
  position: fixed;
  bottom: 40px;
  right: 40px;
  width: 75px;
  height: 75px;
  background: #8b4513;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  cursor: pointer;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  z-index: 2000;
}

.cart-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #ff4d4f;
  color: white;
  font-size: 0.9rem;
  padding: 4px 10px;
  border-radius: 20px;
  border: 2px solid white;
}

.close-btn {
  border: none;
  background: none;
  font-size: 1.8rem;
  color: #ccc;
  cursor: pointer;
}

/* 动画效果 */
.modal-fade-enter-active, .modal-fade-leave-active {
  transition: opacity 0.4s ease;
}

.modal-fade-enter-from, .modal-fade-leave-to {
  opacity: 0;
}
</style>