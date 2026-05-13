<template>
  <div class="background-app">
    <div class="structure-craft-app">
      <!-- 顶部导航 -->
      <div class="tab-nav">
        <button
            :class="{ active: activeTab === 'structure' }"
            class="tab-btn"
            @click="switchTab('structure')"
        >
          <span class="tab-icon"></span> 建筑结构
        </button>
        <button
            :class="{ active: activeTab === 'craft' }"
            class="tab-btn"
            @click="switchTab('craft')"
        >
          <span class="tab-icon"></span> 建造工艺
        </button>
      </div>

      <!-- 结构内容区 -->
      <div v-if="activeTab === 'structure'" :key="'structure-grid'" class="structures-grid">
        <div
            v-for="(item, index) in structures"
            :key="item.id"
            class="structure-card"
            @click="openModal(index)"
        >
          <span class="card-number">{{ String(index + 1).padStart(2, '0') }}</span>
          <h3 class="card-title">{{ item.title }}</h3>
          <p class="card-excerpt">{{ item.brief }}</p>
          <div class="card-tags">
          <span
              v-for="tag in item.wordcloud.slice(0, 3)"
              :key="tag.text"
              class="card-tag"
          >{{ tag.text }}</span>
          </div>
        </div>
      </div>

      <!-- 工艺内容区 -->
      <div v-if="activeTab === 'craft'" :key="'craft-scroll'" class="craft-scroll">
        <!-- 首页开篇 -->
        <section class="craft-hero">

          <div class="craft-hero-content">
            <h1>福建土楼建造工艺：客家匠人的千年智慧结晶</h1>
            <p class="hero-subtitle">就地取材、匠心筑造，藏在生土中的建筑传奇</p>
            <p>
              最新考古发现表明，我国四五千年前已用夯土方法修筑城墙。福建土楼民居的夯土技术源于中原地区，却在客家人、闽南人手中被推向了巅峰。土楼的建造，从选址到落成，每一道工序都凝聚着古人的生存智慧与建造经验，历经数百年风雨依然屹立，成为中国生土建筑的杰出代表，更是被列入世界文化遗产名录的宝贵财富。接下来，我们将详细介绍土楼建造的完整工艺，感受传统匠艺的魅力。</p>
          </div>
        </section>

        <!-- 建造工序 -->
        <section class="craft-section">
          <h2><span class="section-icon"></span> 土楼完整建造工序</h2>
          <p class="section-subtitle">从选址定位到内外装修，七大核心步骤</p>

          <h3><span class="step-num">1</span>选址定位</h3>
          <p>土楼建造的第一步，必先请专业的风水先生前来选址，选址核心兼顾<strong>居住舒适与家族兴衰</strong>，实则蕴含着古人朴素的环境观与生存智慧。选址完成后，需用罗盘确定正门门槛的中点，再以中点为基准，确定整座土楼的中轴线，随后立<strong>"杨公先师"木桩</strong>，明确土楼的整体方位，确保建筑布局规整、朝向合理，为后续施工奠定基础。这一步不仅是简单的方位确定，更是古人对自然环境的敬畏与适应，力求土楼与周边山水、气候相契合，保障居住的宜居性与安全性。
          </p>

          <h3><span class="step-num">2</span>开地基</h3>
          <p>选址定位完成后，便进入开地基环节。施工人员会根据圆楼的规模大小、家族财力情况，确定土楼的半径，随后从门槛位置沿中轴线找到土楼的圆心，用绳索放线，划定地基的范围后开挖基槽。基槽的开挖深度有明确要求，一般需挖至<strong>老土层</strong>，深度在<strong>0.6~2米</strong>之间，确保地基的稳固性；若遇到软土地基，需用坚韧的松木打桩，利用松木泡水不腐的特性，搭建稳固的桩基，有效防止地基沉降，永定县的树德楼便采用了这种松木垫基的方法，历经数百年依然完好。
          </p>
          <div class="craft-image-placeholder">
            <img alt="开地基示意图" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片1.png"/>
          </div>

          <h3><span class="step-num">3</span>打石脚</h3>
          <p>基槽开挖完成后，需先在基槽底部铺垫墙基，再砌墙脚，这一步被称为<strong>"打石脚"</strong>。墙脚选用当地出产的大块卵石，采用<strong>"干砌"</strong>的方式垒砌，垒砌时遵循<strong>"卵石大面朝下、小头朝外"</strong>的"勾石"原则，无需使用灰浆，仅依靠卵石自身的重量和形状相互咬合，达到防水防潮的效果。明代早期的土楼大多不砌石墙脚，到了清代以后，由于环境变化，雨水增多、地下水位上升，人们便将墙脚砌至当地最高洪水位以上，高度一般在<strong>0.6~1米</strong>之间，有效避免地下水和雨水对土墙的侵蚀，延长土楼的使用寿命。
          </p>
          <div class="craft-image-placeholder">
            <img alt="打石脚示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片2.png"/>
          </div>

          <h3><span class="step-num">4</span>行墙</h3>
          <p>打石脚完成后，便进入土楼建造最核心的<strong>"行墙"</strong>环节，也就是夯筑土墙。行墙前，需先支设模板，客家人称之为<strong>"墙枋"</strong>，闽南人称之为<strong>"墙筛"</strong>，模板采用木质结构，每一块模板对应一段土墙，称为一"版"。为了增强土墙的整体性和抗拉能力，会在模板内铺设竹片作为<strong>"拖骨"</strong>或<strong>"长筋"</strong>，起到拉结作用；同时，模板上会悬挂铅垂，确保夯筑的土墙垂直。夯筑时，将准备好的熟土填入模板，分<strong>4-5层</strong>进行夯筑，称为"四伏土"或"五伏土"，上下层夯筑方向交错，不留通缝，确保土墙密实。若需预留门窗位置，会在夯筑时预埋木梁，待土墙干燥后再开凿洞口。
          </p>
          <div class="craft-image-placeholder">
            <img alt="行墙夯筑示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片3.png"/>
          </div>

          <h3><span class="step-num">5</span>献架</h3>
          <p>
            每夯好一层土墙，就需要在墙顶开挖凹槽，搁置楼层的龙骨，同时竖立木柱、架设横梁，这一环节被称为<strong>"献架"</strong>。龙骨的作用是支撑楼板，为了应对土墙干燥后的收缩沉降，龙骨支撑土墙的一端会特意抬高，确保后续铺设的楼板保持水平，避免出现倾斜、开裂的情况。献架环节是连接土墙与楼层的关键，直接影响土楼的整体结构稳定性，施工时需严格把控木柱、横梁的尺寸和安装精度，选用坚韧的杉木、松木等材料，确保承载能力。
          </p>
          <div class="craft-image-placeholder">
            <img alt="献架示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片4.png"/>
          </div>

          <h3><span class="step-num">6</span>出水</h3>
          <p>当土楼的顶层墙体夯筑完成后，便进入<strong>"出水"</strong>环节，也就是盖瓦顶，这标志着土楼的主体结构基本完成。盖瓦顶前，会举行隆重的上梁<strong>"上红仪式"</strong>，人们会在梁上悬挂红布、燃放鞭炮，祈求五谷丰登、人丁兴旺、阖家平安。土楼的屋面坡度有严格要求，大多在<strong>45%~50%</strong>之间，外侧出檐可达<strong>3米</strong>，这样的设计既能让雨水快速流淌，避免积水侵蚀土墙，又能为墙体遮挡阳光，减少雨水冲刷和日晒对土墙的损坏。
          </p>
          <div class="craft-image-placeholder">
            <img alt="出水盖瓦示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片5.png"/>
          </div>

          <h3><span class="step-num">7</span>内外装修</h3>
          <p>
            "出水"完成后，土楼进入最后的内外装修环节，这一环节耗时较长，也是提升土楼居住舒适度的关键。内装修主要包括铺设楼板、安装门窗、架设楼梯、粉刷内墙等，楼板选用厚实的木板，门窗采用木质结构，雕刻简单的花纹；外装修则包括开凿窗洞、粉刷窗框、安装门楼、修饰外墙等，部分大型土楼还会在门楼、窗沿处雕刻吉祥图案，彰显家族气派。一座大型土楼的建造，从选址到完成内外装修，往往需要<strong>四五年甚至十余年</strong>，每一个细节都凝聚着工匠的匠心。
          </p>
          <div class="craft-image-placeholder">
            <img alt="内外装修示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片6.png"/>
          </div>
        </section>

        <!-- 夯土技术 -->
        <section class="craft-section">
          <h2><span class="section-icon"></span> 夯土墙施工技术细节</h2>
          <p class="section-subtitle">就地取材、科学构造、匠心夯筑</p>

          <h3><span class="step-num">1</span>夯土墙用料</h3>
          <p>土楼的夯土墙坚持<strong>"就地取材"</strong>的原则，选用当地富含砂质的黄土，这种土壤粘性适中、透气性好，适合夯筑。为了增强土墙的粘性和强度，减少开裂风险，会在黄土中掺入<strong>"田底泥""老墙泥"</strong>，经过反复翻锄、晾晒，让土壤充分"熟化"。对于沿海地区的土楼，由于气候潮湿、盐分较高，会采用<strong>三合土（黄土+石灰+砂子）</strong>作为原料，部分富裕家族还会在原料中掺入红糖水、糯米浆，经过特殊处理后的土墙坚硬无比，堪比砖石。用料的关键是控制土壤的含水量，最佳标准是<strong>"熟土捏紧能成团，抛下即散开"</strong>，含水量过高易导致土墙开裂，过低则无法夯筑密实。
          </p>

          <h3><span class="step-num">2</span>墙身构造处理</h3>
          <p>土楼的土墙采用<strong>"下宽上薄"</strong>的构造设计，墙底厚度较大，往上逐层减薄，同时外墙外皮微收分，这种设计既能增强墙体的结构稳定性，又能减轻建筑自重，符合力学原理。为了进一步提升土墙的整体性和抗裂能力，会在土墙中铺设毛竹片或杉木作为<strong>"墙骨"</strong>，水平间距控制在<strong>20~24厘米</strong>，在墙体转角处，会采用<strong>"勾股"交叉</strong>的方式加固，防止转角处开裂。此外，墙脚的干砌卵石设计，有效阻挡地下水沿墙脚渗透，保护土墙不受侵蚀。
          </p>

          <h3><span class="step-num">3</span>夯筑方法</h3>
          <p>土楼夯土墙采用科学的<strong>"春法"</strong>夯筑，分为"重杵""层杵"三步，先用重杵夯实底层土壤，再分层用轻杵细化，确保每一层土壤都密实均匀。夯筑时采用分段夯筑的方式，每版土墙高度控制在<strong>40厘米</strong>左右，每夯完<strong>8版</strong>后，会停止施工<strong>1-2个月</strong>，等待已夯筑的土墙自然干燥、定型，再继续后续夯筑，这样可以有效避免土墙因干燥过快而开裂。同时，为了应对<strong>"太阳推墙"</strong>的问题（即阳光照射导致土墙一侧受热膨胀、一侧收缩），夯筑时会故意让土墙微向向阳面倾斜，利用土墙干燥后的自然收缩，使其恢复垂直。
          </p>

          <h3><span class="step-num">4</span>地基处理技术</h3>
          <p>
            地基的稳固是土楼屹立百年的基础。除了常规的开挖基槽至老土层外，针对软土地基，古人采用了<strong>"松木打桩"</strong>的处理方法。选用百年老松，切割成合适的长度，交叉摆成<strong>木筏式墙基</strong>，打入软土地层，利用松木泡水不腐、强度高的特性，增强地基的承载力和抗沉降能力。永定县的树德楼就是采用这种地基处理技术，历经数百年风雨，依然完好无损。
          </p>
          <div class="craft-image-placeholder">
            <img alt="夯土墙截面示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';"
                 src="/pic/StructureAndCraft/图片7.png"/>
          </div>
        </section>

        <!-- 剪瓦做法 -->
        <section class="craft-section">
          <h2><span class="section-icon"></span> 圆楼瓦顶剪瓦做法</h2>
          <p class="section-subtitle">弧形屋面的独特解决方案</p>
          <div class="craft-split">
            <div class="split-image">
              <img alt="圆楼屋面剪瓦做法示意" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#f0e6d6';this.parentElement.style.minHeight='200px';"
                   src="/pic/StructureAndCraft/图片8.png"/>
            </div>
            <div class="split-text">
              <p>圆楼与方楼的瓦顶施工最大的区别，在于圆楼屋面为弧形，外坡周长<strong>外大内小</strong>，常规的瓦垄间距无法适配弧形屋面，若采用常规做法，会导致瓦垄排列不均、流水不畅，甚至出现漏水问题。为了解决这一难题，古代工匠创造了独特的<strong>"剪瓦做法"</strong>，既保证了防水效果，又简化了施工流程。
              </p>
              <p>具体做法为：外坡每开间做<strong>"开岔"</strong>处理，将一条瓦垄开岔成两条，对瓦片稍作砍碴，调整瓦垄间距，使其适配圆楼外坡的弧形，确保雨水能够顺畅流淌；内坡则每开间<strong>剪1-2槽</strong>，仅让部分瓦垄斜插排水，减少瓦片砍碴的数量，既节省材料，又能有效解决圆弧形屋面的漏水问题。这种剪瓦做法，是古代工匠根据圆楼形制，结合实际需求创造的智慧结晶，充分体现了土楼工艺的实用性与科学性。
              </p>
            </div>
          </div>
        </section>

        <!-- 结尾总结 -->
        <section class="craft-ending">
          <h2> 工艺价值与总结</h2>
          <p>
            福建土楼的建造工艺，是中原传统夯土技术在南方山区的巅峰应用，更是古人顺应自然、利用自然的智慧体现。从选址定位的严谨，到地基处理的科学；从夯土墙的匠心筑造，到瓦顶的巧妙设计，每一道工序都凝聚着客家人的生存智慧与建造经验，每一种工艺都彰显着传统匠人的匠心与坚守。</p>
          <p>
            这些古老的建造工艺，不仅让土楼历经数百年风雨依然屹立不倒，成为中国生土建筑的杰出代表，更承载着客家人的文化记忆与家族情怀，被列入世界文化遗产名录，成为全人类的宝贵财富。如今，这些古老的施工经验依然具有现实的借鉴意义，为现代生土建筑的发展提供了宝贵的参考，让传统匠艺在新时代焕发新的生机。</p>
        </section>
      </div>

      <!-- 弹窗 -->
      <Teleport to="body">
        <div
            v-if="modalVisible"
            :class="{ closing: modalClosing }"
            class="modal-overlay"
            @click.self="closeModal"
        >
          <div :class="{ closing: modalClosing }" class="modal-dialog">
            <button class="modal-close" title="关闭" @click="closeModal">✕</button>

            <!-- 左栏：图片区 -->
            <div
                ref="imagePanelRef"
                class="modal-left-images"
                @wheel.prevent="handleWheel"
            >
              <div class="image-stage">
                <img
                    :key="'img-' + currentStructureIndex + '-' + currentImageIndex"
                    :alt="currentStructure ? currentStructure.title + ' - 图片 ' + (currentImageIndex + 1) : ''"
                    :class="imageAnimClass"
                    :src="currentStructure ? currentStructure.images[currentImageIndex] : ''"
                    loading="eager"
                    onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22450%22><rect fill=%22%23e8dccf%22 width=%22600%22 height=%22450%22/><text x=%22300%22 y=%22235%22 text-anchor=%22middle%22 fill=%22%23997a55%22 font-size=%2220%22>图片加载中</text></svg>';"
                    @animationend="imageAnimClass = ''"
                />
              </div>
              <div v-if="currentStructure && currentStructure.images.length > 1" class="scroll-hint">
                <span>▲</span>
                <span>▼</span>
              </div>
              <div v-if="currentStructure && currentStructure.images.length > 1" class="image-indicators">
              <span
                  v-for="(img, i) in currentStructure.images"
                  :key="'dot-' + i"
                  :class="{ active: i === currentImageIndex }"
                  class="image-dot"
                  @click.stop="goToImage(i)"
              ></span>
              </div>
            </div>

            <!-- 中栏：简介 -->
            <div v-if="currentStructure" class="modal-center-text">
              <div class="info-block">
                <h3><span class="icon-dot"></span>结构简介</h3>
                <p>{{ currentStructure.desc }}</p>
              </div>
              <div class="info-block">
                <h3><span class="icon-dot"></span>设计用意</h3>
                <p>{{ currentStructure.designIntent }}</p>
              </div>
            </div>

            <!-- 右栏：词云 -->
            <div v-if="currentStructure" class="modal-right-cloud">
              <span class="wordcloud-title">☁ 结构词云</span>
              <div class="wordcloud-container">
              <span
                  v-for="(word, wi) in currentStructure.wordcloud"
                  :key="wi"
                  :style="{
                  fontSize: word.size + 'px',
                  fontWeight: word.bold ? 700 : 400,
                  color: word.color,
                  transform: 'rotate(' + (word.rotate || 0) + 'deg)',
                  opacity: word.opacity || 0.9,
                }"
                  :title="word.text"
                  class="wordcloud-word"
              >{{ word.text }}</span>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<script setup>
import {computed, nextTick, onMounted, onUnmounted, ref, watch} from 'vue';

// 状态
const activeTab = ref('structure');
const modalVisible = ref(false);
const modalClosing = ref(false);
const currentStructureIndex = ref(0);
const currentImageIndex = ref(0);
const imageAnimClass = ref('');
const imagePanelRef = ref(null);

let autoPlayTimer = null;
let resumeTimer = null;

// 9个结构数据
const structures = ref([
  {
    id: 1,
    title: '庞大庄重的屋顶',
    brief: '方楼多采用九脊顶形制，屋面坡度陡峭，檐口平直，整体出檐深远。圆楼为环形灰瓦屋顶，轮廓圆润连贯，辨识度极强。',
    desc: '方楼多采用九脊顶形制，屋面坡度陡峭，檐口平直，整体出檐深远。屋脊微微上翘，山花墙开设通风窗洞，搭配悬鱼、角叶等构件，风格古朴厚重。圆楼为环形灰瓦屋顶，轮廓圆润连贯，造型辨识度极强。屋顶采用不对称出檐，外侧屋檐宽大，内院出檐短小紧凑。沿海地区多台风，土楼简化外挑屋檐，以砖块叠涩搭配女儿墙封顶，造型简洁牢固，适配特殊气候。',
    designIntent: '长出檐遮挡雨水，保护夯土墙免受侵蚀；内檐收窄，保障院内采光通风。沿海缩减屋檐、增加女儿墙，减小风阻，增强建筑抗风能力。',
    images: [
      '/pic/StructureAndCraft/屋顶1.png',
      '/pic/StructureAndCraft/屋顶2.png',
    ],
    wordcloud: [
      {text: '九脊顶', size: 28, bold: true, color: '#5c3d20', rotate: -3, opacity: 1},
      {text: '环形屋顶', size: 30, bold: true, color: '#7a5532', rotate: 2, opacity: 0.95},
      {text: '不对称出檐', size: 22, bold: false, color: '#8b5e3c', rotate: -5, opacity: 0.9},
      {text: '防雨防风', size: 24, bold: true, color: '#a0784a', rotate: 1, opacity: 0.92},
      {text: '女儿墙', size: 20, bold: false, color: '#6b4d30', rotate: 4, opacity: 0.88},
      {text: '古朴庄重', size: 18, bold: false, color: '#9e7a56', rotate: -2, opacity: 0.85},
    ],
  },
  {
    id: 2,
    title: '朴实粗犷的墙身',
    brief: '土楼外墙以生土夯筑而成，墙面保留自然版筑纹路，质感厚重朴素。墙体下厚上薄，重心稳固。',
    desc: '土楼外墙以生土夯筑而成，墙面保留自然版筑纹路，质感厚重朴素。墙体采用下厚上薄的建造方式，整体重心稳固，抗压与抗震性强。墙基由卵石、花岗石条干砌，石块大头朝内、小头朝外，咬合紧密，不易被外力撬动。墙基深埋地下，直达原生土层。山区多用卵石筑基；沿海外墙底部石砌加固，上部夯筑三合土，整体坚硬结实，防御性突出。',
    designIntent: '下厚上薄降低重心，提升建筑稳定性；石砌墙基隔绝潮气，防止土墙风化腐烂。深埋地基与特殊砌石工艺，可有效防挖地道、防外敌破坏。',
    images: [
      '/pic/StructureAndCraft/墙1.png',
      '/pic/StructureAndCraft/墙2.png',
    ],
    wordcloud: [
      {text: '夯土墙', size: 32, bold: true, color: '#5c3d20', rotate: -2, opacity: 1},
      {text: '版筑肌理', size: 26, bold: true, color: '#7a5532', rotate: 3, opacity: 0.94},
      {text: '石砌墙基', size: 24, bold: false, color: '#8b5e3c', rotate: -4, opacity: 0.9},
      {text: '下厚上薄', size: 28, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.96},
      {text: '防潮稳固', size: 22, bold: false, color: '#a0784a', rotate: -1, opacity: 0.88},
      {text: '防挖防盗', size: 20, bold: true, color: '#4a2a12', rotate: 5, opacity: 0.93},
    ],
  },
  {
    id: 3,
    title: '活泼统一的窗洞',
    brief: '土楼窗洞按楼层功能分层布局，秩序分明。底层外墙完全封闭，高层开设采光窗，皆为内大外小的斗形结构。',
    desc: '土楼窗洞按楼层功能分层布局，秩序分明。底层外墙完全封闭，不设窗户；二层为储物空间，仅留狭窄通风缝；高层居住区才开设采光窗。所有窗洞皆为内大外小的斗形结构，外侧开口狭小，内部开阔通透。洞口加装石质窗框与石竖棂，坚固不易破坏。外墙还分布大量隐蔽枪眼，搭配悬挑楼斗、耳楼、转角炮楼，消除视野死角，形成完整立体防御网。',
    designIntent: '低层少窗封闭，减少防御漏洞；内大外小的洞口设计，兼顾日常采光通风，又能阻挡外人攀爬入侵。枪眼与外挑构造，方便内部观察和隐蔽防卫，生活与防御一体。',
    images: [
      '/pic/StructureAndCraft/窗洞1.png',
      '/pic/StructureAndCraft/窗洞2.png',
      '/pic/StructureAndCraft/窗洞3.png',
    ],
    wordcloud: [
      {text: '内大外小', size: 30, bold: true, color: '#5c3d20', rotate: -3, opacity: 1},
      {text: '分层窗洞', size: 26, bold: true, color: '#7a5532', rotate: 2, opacity: 0.95},
      {text: '石质窗棂', size: 22, bold: false, color: '#8b5e3c', rotate: -5, opacity: 0.9},
      {text: '外墙枪眼', size: 24, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.93},
      {text: '悬挑楼斗', size: 20, bold: false, color: '#a0784a', rotate: 4, opacity: 0.87},
      {text: '立体防御', size: 28, bold: true, color: '#4a2a12', rotate: -2, opacity: 0.96},
    ],
  },
  {
    id: 4,
    title: '端庄显眼的入口',
    brief: '大门是土楼主要出入口，门框由青石、花岗岩打造，造型外方内圆，端庄大气。门板采用加厚耐火实木拼接。',
    desc: '大门是土楼主要出入口，门框由青石、花岗岩打造，坚硬耐用，造型外方内圆，端庄大气。门板采用加厚耐火实木拼接，厚重结实。门后设有多重横竖门闩，部分配置双重木门，加固防护。门顶设有蓄水水槽，可形成水幕抵御火攻；上方预留投放口，战时可抛掷重物御敌。门面搭配牌匾、楹联，简约又庄重。',
    designIntent: '石材门框与厚木门，提升抗撞、防火、防盗能力。多重门闩严控进出，水幕与坠石结构，专门应对火攻与近身进攻。门面装饰体现宗族礼制，强化入口的庄重性。',
    images: [
      '/pic/StructureAndCraft/入口1.png',
      '/pic/StructureAndCraft/入口2.png',
    ],
    wordcloud: [
      {text: '石质门框', size: 30, bold: true, color: '#5c3d20', rotate: -2, opacity: 1},
      {text: '厚重木门', size: 28, bold: true, color: '#7a5532', rotate: 3, opacity: 0.95},
      {text: '多重门闩', size: 24, bold: false, color: '#8b5e3c', rotate: -4, opacity: 0.9},
      {text: '防火水幕', size: 26, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.94},
      {text: '高空坠石', size: 22, bold: false, color: '#a0784a', rotate: 5, opacity: 0.88},
      {text: '礼制入口', size: 20, bold: true, color: '#4a2a12', rotate: -6, opacity: 0.92},
    ],
  },
  {
    id: 5,
    title: '富有韵律的木构',
    brief: '土楼为土木混合结构，外墙承重，内部依靠木质梁柱框架支撑，以传统榫卯结构拼接，无需铁钉。',
    desc: '土楼为土木混合结构，外墙负责承重，内部整体依靠木质梁柱框架支撑。木构件选用天然原木，不刷油漆彩绘，保留原生质感。梁柱以传统榫卯结构拼接，无需铁钉，衔接紧密，韧性强。楼内设有环形走马廊，层层环绕贯通整楼。木柱、栏杆、廊檐整齐排列，线条规整，内部空间通透开阔。',
    designIntent: '榫卯结构柔韧抗震，适应南方山区环境，经久耐用。环形廊道连通各家，方便群居生活往来，也便于战时快速巡逻、互相支援。',
    images: [
      '/pic/StructureAndCraft/木构1.png',
      '/pic/StructureAndCraft/木构2.png',
    ],
    wordcloud: [
      {text: '榫卯木构', size: 32, bold: true, color: '#5c3d20', rotate: -3, opacity: 1},
      {text: '走马廊', size: 28, bold: true, color: '#7a5532', rotate: 2, opacity: 0.95},
      {text: '环形廊道', size: 26, bold: false, color: '#8b5e3c', rotate: -5, opacity: 0.9},
      {text: '原木素雅', size: 22, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.93},
      {text: '梁柱交错', size: 24, bold: false, color: '#a0784a', rotate: 4, opacity: 0.88},
      {text: '空间韵律', size: 20, bold: true, color: '#4a2a12', rotate: -2, opacity: 0.91},
    ],
  },
  {
    id: 6,
    title: '巧妙拼接的井台',
    brief: '水井坐落于土楼中心内院，是全楼共用的生活水源。井台由长条石板精密拼接而成，缝隙严实。',
    desc: '水井坐落于土楼中心内院，是全楼共用的生活水源。井台由长条石板精密拼接而成，缝隙严实，表面平整。台面开设排水凹槽，可及时排走积水，避免污水倒流井口。石材耐潮坚固，长期使用不易破损。井台区域开阔，是居民日常取水、洗涤、交流的公共空间。',
    designIntent: '水井居中设置，方便全体族人共同使用。石板拼接结实耐用，排水设计保障饮水卫生。院内独立水源，在被围困时，可维持长期用水需求。',
    images: [
      '/pic/StructureAndCraft/井台.png',
    ],
    wordcloud: [
      {text: '内院水井', size: 30, bold: true, color: '#5c3d20', rotate: -2, opacity: 1},
      {text: '石板井台', size: 28, bold: true, color: '#7a5532', rotate: 3, opacity: 0.95},
      {text: '排水凹槽', size: 24, bold: false, color: '#8b5e3c', rotate: -4, opacity: 0.9},
      {text: '生活水源', size: 26, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.94},
      {text: '整洁实用', size: 20, bold: false, color: '#a0784a', rotate: 5, opacity: 0.87},
      {text: '固守保障', size: 22, bold: true, color: '#4a2a12', rotate: -6, opacity: 0.92},
    ],
  },
  {
    id: 7,
    title: '刻意装点的祖堂',
    brief: '祖堂位于土楼正中心，是整座建筑的精神与礼制核心。外围朴素简洁，唯独祖堂精心修饰。',
    desc: '祖堂位于土楼正中心，是整座建筑的精神与礼制核心。外围居住建筑风格朴素简洁，唯独祖堂精心修饰。整体格局对称规整，梁架、门扇配有木雕与彩绘，搭配抱鼓石、琉璃漏窗、牌匾楹联。空间肃穆雅致，装饰精致考究，地位突出。',
    designIntent: '祖堂设在核心位置并重点装饰，用来凝聚宗族向心力。作为祭祖、议事、礼仪活动的场所，传承家族文化，区分功能空间，完善群居建筑的精神布局。',
    images: [
      '/pic/StructureAndCraft/祖堂1.png',
      '/pic/StructureAndCraft/祖堂2.png',
      '/pic/StructureAndCraft/祖堂3.png',
    ],
    wordcloud: [
      {text: '中心祖堂', size: 32, bold: true, color: '#5c3d20', rotate: -3, opacity: 1},
      {text: '木雕彩绘', size: 28, bold: true, color: '#7a5532', rotate: 2, opacity: 0.95},
      {text: '宗族祭祀', size: 26, bold: true, color: '#8b5e3c', rotate: -5, opacity: 0.9},
      {text: '礼制空间', size: 24, bold: false, color: '#6b3d1f', rotate: 1, opacity: 0.93},
      {text: '庄重典雅', size: 22, bold: false, color: '#a0784a', rotate: 4, opacity: 0.88},
      {text: '家族传承', size: 20, bold: true, color: '#4a2a12', rotate: -2, opacity: 0.91},
    ],
  },
  {
    id: 8,
    title: '丰富多彩的装饰',
    brief: '土楼整体风格朴素简约，装饰集中在大门、祖堂、屋檐等关键位置，运用木雕、灰塑、彩绘等传统工艺。',
    desc: '土楼整体风格朴素简约，不会过度装饰，装饰集中在大门、祖堂、屋檐等关键位置。主要运用木雕、灰塑、墙面彩绘、悬鱼、角叶、琉璃漏窗等传统工艺，纹样自然质朴。早期装饰简单实用，中后期工艺精美细腻；近代融入西洋壁画、铁艺元素，形成中西合璧的特色。',
    designIntent: '只装饰重点区域，节约建材，贴合乡土建造条件。传统装饰承载民俗寓意，后期融合外来元素，记录文化交流，兼顾美观、实用与人文价值。',
    images: [
      '/pic/StructureAndCraft/装饰1.png',
      '/pic/StructureAndCraft/装饰2.png',
      '/pic/StructureAndCraft/装饰3.png',
      '/pic/StructureAndCraft/装饰4.png',
    ],
    wordcloud: [
      {text: '木雕灰塑', size: 30, bold: true, color: '#5c3d20', rotate: -2, opacity: 1},
      {text: '屋脊彩绘', size: 26, bold: true, color: '#7a5532', rotate: 3, opacity: 0.95},
      {text: '琉璃漏窗', size: 24, bold: false, color: '#8b5e3c', rotate: -4, opacity: 0.9},
      {text: '中西融合', size: 28, bold: true, color: '#6b3d1f', rotate: 1, opacity: 0.94},
      {text: '民俗纹样', size: 22, bold: false, color: '#a0784a', rotate: 5, opacity: 0.88},
      {text: '人文特色', size: 20, bold: true, color: '#4a2a12', rotate: -6, opacity: 0.92},
    ],
  },
  {
    id: 9,
    title: '隐秘构造与整体防卫体系',
    brief: '土楼内部暗藏多种特殊构造，墙体设有S形隐蔽传声筒，部分楼栋利用地下暗沟打造隐秘逃生通道。',
    desc: '土楼内部暗藏多种特殊构造，墙体设有S形隐蔽传声筒，内外连通，外观隐蔽。部分楼栋利用地下暗沟，打造隐秘逃生通道，直通楼外。土楼群落布局错落，彼此互为犄角，相互联防。楼内储备充足粮食与物资，搭配风狮爷、泰山石敢当等民俗符号，形成完整防御体系。',
    designIntent: '传声筒用于隐秘传递讯息；逃生通道应对突发危机。楼群联防、物资储备，满足长期固守；民俗符号加持精神防护，打造软硬结合的全面防卫。',
    images: [
      '/pic/StructureAndCraft/防御1.png',
      '/pic/StructureAndCraft/防御2.png',
    ],
    wordcloud: [
      {text: 'S形传声筒', size: 28, bold: true, color: '#5c3d20', rotate: -3, opacity: 1},
      {text: '逃生通道', size: 30, bold: true, color: '#7a5532', rotate: 2, opacity: 0.95},
      {text: '村落联防', size: 26, bold: true, color: '#8b5e3c', rotate: -5, opacity: 0.9},
      {text: '物资储备', size: 24, bold: false, color: '#6b3d1f', rotate: 1, opacity: 0.93},
      {text: '精神防御', size: 22, bold: true, color: '#a0784a', rotate: 4, opacity: 0.88},
      {text: '整体防卫', size: 32, bold: true, color: '#4a2a12', rotate: -2, opacity: 0.96},
    ],
  },
]);

const currentStructure = computed(() => {
  if (currentStructureIndex.value >= 0 && currentStructureIndex.value < structures.value.length) {
    return structures.value[currentStructureIndex.value];
  }
  return null;
});

// 自动轮播
function startAutoPlay() {
  stopAutoPlay();
  if (!currentStructure.value) return;
  const len = currentStructure.value.images.length;
  if (len <= 1) return;
  autoPlayTimer = setInterval(() => {
    const len2 = currentStructure.value ? currentStructure.value.images.length : 1;
    if (len2 <= 1) return;
    currentImageIndex.value = (currentImageIndex.value + 1) % len2;
    imageAnimClass.value = 'slide-up';
  }, 3500);
}

function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
  if (resumeTimer) {
    clearTimeout(resumeTimer);
    resumeTimer = null;
  }
}

function resetAutoPlay() {
  stopAutoPlay();
  resumeTimer = setTimeout(() => {
    startAutoPlay();
  }, 5000);
}

function switchTab(tab) {
  if (activeTab.value === tab) return;
  if (modalVisible.value) {
    closeModalImmediate();
  }
  activeTab.value = tab;
  window.scrollTo({top: 0, behavior: 'smooth'});
}

function openModal(index) {
  stopAutoPlay();
  currentStructureIndex.value = index;
  currentImageIndex.value = 0;
  imageAnimClass.value = '';
  modalVisible.value = true;
  modalClosing.value = false;
  document.body.style.overflow = 'hidden';
  nextTick(() => {
    startAutoPlay();
  });
}

function closeModal() {
  if (modalClosing.value) return;
  modalClosing.value = true;
  stopAutoPlay();
  setTimeout(() => {
    modalVisible.value = false;
    modalClosing.value = false;
    document.body.style.overflow = '';
  }, 280);
}

function closeModalImmediate() {
  stopAutoPlay();
  modalVisible.value = false;
  modalClosing.value = false;
  document.body.style.overflow = '';
}

function nextImage() {
  if (!currentStructure.value) return;
  const len = currentStructure.value.images.length;
  if (len <= 1) return;
  currentImageIndex.value = (currentImageIndex.value + 1) % len;
  imageAnimClass.value = 'slide-up';
  resetAutoPlay();
}

function prevImage() {
  if (!currentStructure.value) return;
  const len = currentStructure.value.images.length;
  if (len <= 1) return;
  currentImageIndex.value = (currentImageIndex.value - 1 + len) % len;
  imageAnimClass.value = 'slide-down';
  resetAutoPlay();
}

function goToImage(i) {
  if (!currentStructure.value) return;
  if (i === currentImageIndex.value) return;
  const len = currentStructure.value.images.length;
  if (i < 0 || i >= len) return;
  if (i > currentImageIndex.value) {
    imageAnimClass.value = 'slide-up';
  } else {
    imageAnimClass.value = 'slide-down';
  }
  currentImageIndex.value = i;
  resetAutoPlay();
}

function handleWheel(e) {
  if (!modalVisible.value || modalClosing.value) return;
  if (!currentStructure.value) return;
  const len = currentStructure.value.images.length;
  if (len <= 1) return;
  if (e.deltaY > 0) {
    nextImage();
  } else if (e.deltaY < 0) {
    prevImage();
  }
}

function handleKeydown(e) {
  if (!modalVisible.value || modalClosing.value) return;
  if (e.key === 'Escape') {
    closeModal();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    nextImage();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    prevImage();
  }
}

watch(modalVisible, (newVal) => {
  if (!newVal) {
    stopAutoPlay();
  }
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  stopAutoPlay();
  document.body.style.overflow = '';
});
</script>

<style>
/* ========= 全局 CSS 变量及基础重置（仅影响此组件需要的全局样式） ========= */
:root {
  --earth-50: #fdfaf4;
  --earth-100: #fdf6ec;
  --earth-200: #f5e6d0;
  --earth-300: #e8d5b7;
  --earth-400: #c9a87c;
  --earth-500: #a0784a;
  --earth-600: #7a5532;
  --earth-700: #5c3d20;
  --earth-800: #3e2712;
  --clay: #c67b4b;
  --clay-light: #e8b88a;
  --roof-gray: #6b6b6b;
  --wood: #b8956e;
  --stone: #9e9e9e;
  --accent-gold: #c8963e;
  --accent-red: #8b3a3a;
  --text-primary: #2c1f0e;
  --text-secondary: #5c4328;
  --text-muted: #7a6240;
  --bg-card: #fffdf8;
  --bg-overlay: rgba(24, 14, 6, 0.78);
  --shadow-sm: 0 2px 8px rgba(60, 30, 10, 0.07);
  --shadow-md: 0 6px 24px rgba(60, 30, 10, 0.13);
  --shadow-lg: 0 16px 48px rgba(30, 15, 5, 0.26);
  --shadow-xl: 0 24px 64px rgba(20, 10, 0, 0.38);
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 24px;
  --transition-fast: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  --transition-smooth: 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  --transition-bounce: 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.background-app{
  background-image:
      linear-gradient(rgba(253, 250, 242, 0.7), rgba(253, 250, 242, 0.7)), /* 70% 不透明度的米色蒙版 */
      url('/pic/background/c.jpg');

  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
.structure-craft-app {
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'STSong', 'Songti SC', 'KaiTi', '楷体', '华文楷体', Georgia, 'Times New Roman', serif;
  color: var(--text-primary);
  line-height: 1.7;
  max-width: 1320px;
  margin: 0 auto;
  padding: 20px 24px 60px;
  min-height: 100vh;
  overflow-x: hidden;
}

.structure-craft-app *,
.structure-craft-app *::before,
.structure-craft-app *::after {
  box-sizing: border-box;
}
</style>

<style scoped>
/* ========= 局部样式 ========= */
/* 顶部导航 */
.tab-nav {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 36px;
  padding-top: 16px;
  position: sticky;
  top: 16px;
  z-index: 100;
  pointer-events: none;
}

.tab-nav > * {
  pointer-events: auto;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 36px;
  font-size: 1.1rem;
  font-weight: 600;
  font-family: inherit;
  letter-spacing: 0.04em;
  border: 2px solid transparent;
  border-radius: 50px;
  cursor: pointer;
  background: #fffdf8;
  color: var(--text-secondary);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-smooth);
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.tab-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  color: var(--earth-700);
  border-color: var(--earth-300);
}

.tab-btn:active {
  transform: scale(0.96);
  transition: transform 0.15s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, #7a5532 0%, #5c3d20 100%);
  color: #fdf6ec;
  border-color: transparent;
  box-shadow: var(--shadow-lg);
  transform: translateY(-1px);
  letter-spacing: 0.06em;
}

.tab-btn.active:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-xl);
}

.tab-icon {
  font-size: 1.3rem;
  display: inline-flex;
  align-items: center;
  transition: transform var(--transition-bounce);
}

.tab-btn.active .tab-icon {
  transform: scale(1.15);
}

/* 结构卡片网格 */
.structures-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  animation: fadeInUp 0.5s ease forwards;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.structure-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 24px 22px 20px;
  cursor: pointer;
  border: 1px solid #e8dccf;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-smooth);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
  -webkit-tap-highlight-color: transparent;
}

.structure-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, var(--earth-400), var(--earth-600));
  border-radius: 0 4px 4px 0;
  opacity: 0;
  transition: opacity var(--transition-smooth);
}

.structure-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--earth-300);
  background: #fffefb;
}

.structure-card:hover::after {
  opacity: 1;
}

.structure-card:active {
  transform: scale(0.97);
  transition: transform 0.15s ease;
}

.card-number {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--accent-gold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.card-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--earth-800);
  letter-spacing: 0.03em;
  line-height: 1.4;
}

.card-excerpt {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 8px;
}

.card-tag {
  font-size: 0.72rem;
  padding: 4px 10px;
  border-radius: 20px;
  background: #fdf3e4;
  color: var(--earth-600);
  letter-spacing: 0.03em;
  white-space: nowrap;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: var(--bg-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: overlayFadeIn 0.3s ease forwards;
  backdrop-filter: blur(2px);
}

@keyframes overlayFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-overlay.closing {
  animation: overlayFadeOut 0.25s ease forwards;
}

@keyframes overlayFadeOut {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

.modal-dialog {
  background: #fffefb;
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 1100px;
  max-height: 90vh;
  display: flex;
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  animation: modalSlideIn 0.42s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-dialog.closing {
  animation: modalSlideOut 0.25s ease forwards;
}

@keyframes modalSlideOut {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
}

.modal-left-images {
  flex: 0 0 38%;
  position: relative;
  display: flex;
  flex-direction: column;
  background: #f5efe2;
  overflow: hidden;
  min-height: 420px;
}

.image-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.image-stage img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  /* 默认不透明度为 1 */
  opacity: 1;
  /* 动画仅使用位移 */
  background-color: #e8dccf;
}

@keyframes imageSlideIn {
  from {
    opacity: 1; /* 保持不变 */
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 向上滑动变体 */
.image-stage img.slide-up {
  animation-name: imageSlideUp;
}
@keyframes imageSlideUp {
  from {
    transform: translateY(28px);
  }
  to {
    transform: translateY(0);
  }
}

/* 向下滑动变体 */
.image-stage img.slide-down {
  animation-name: imageSlideDown;
}
@keyframes imageSlideDown {
  from {
    transform: translateY(-28px);
  }
  to {
    transform: translateY(0);
  }
}

.scroll-hint {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 3;
  pointer-events: none;
  opacity: 0.55;
}

.scroll-hint span {
  font-size: 1.4rem;
  color: var(--earth-500);
  animation: hintPulse 2s ease-in-out infinite;
}

.scroll-hint span:first-child {
  animation-delay: 0s;
}

.scroll-hint span:last-child {
  animation-delay: 0.6s;
}

@keyframes hintPulse {
  0%, 100% {
    opacity: 0.35;
    transform: translateY(0);
  }
  50% {
    opacity: 0.9;
    transform: translateY(3px);
  }
}

.image-indicators {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px 14px;
  flex-shrink: 0;
  background: rgba(245, 239, 226, 0.9);
  z-index: 2;
}

.image-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #c9b896;
  cursor: pointer;
  transition: all var(--transition-fast);
  border: 2px solid transparent;
}

.image-dot:hover {
  background: #a08060;
  transform: scale(1.3);
}

.image-dot.active {
  background: var(--earth-600);
  border-color: var(--earth-400);
  width: 12px;
  height: 12px;
  box-shadow: 0 0 8px rgba(90, 50, 20, 0.35);
}

.modal-center-text {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 24px 22px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  border-left: 1px solid #ece3d5;
  border-right: 1px solid #ece3d5;
  max-height: 90vh;
}

.modal-center-text::-webkit-scrollbar {
  width: 5px;
}

.modal-center-text::-webkit-scrollbar-track {
  background: transparent;
}

.modal-center-text::-webkit-scrollbar-thumb {
  background: #d4c5ab;
  border-radius: 10px;
}

.info-block {
  background: #fdfaf4;
  border-radius: var(--radius-md);
  padding: 16px 18px;
  border-left: 3px solid var(--earth-400);
}

.info-block h3 {
  font-size: 1rem;
  font-weight: 700;
  color: var(--earth-700);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-gold);
  flex-shrink: 0;
}

.info-block p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.75;
  text-align: justify;
}

.modal-right-cloud {
  flex: 0 0 260px;
  padding: 22px 16px 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #fefcf7 0%, #fdf7ed 100%);
  max-height: 90vh;
  overflow-y: auto;
  gap: 10px;
}

.modal-right-cloud::-webkit-scrollbar {
  width: 4px;
}

.modal-right-cloud::-webkit-scrollbar-track {
  background: transparent;
}

.modal-right-cloud::-webkit-scrollbar-thumb {
  background: #d4c5ab;
  border-radius: 10px;
}

.wordcloud-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}

.wordcloud-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 14px;
  padding: 8px;
  width: 100%;
}

.wordcloud-word {
  display: inline-block;
  cursor: default;
  transition: all var(--transition-fast);
  padding: 2px 4px;
  border-radius: 4px;
}

.wordcloud-word:hover {
  transform: scale(1.22);
  color: #3e1f08 !important;
  text-shadow: 0 2px 10px rgba(150, 80, 20, 0.3);
}

.modal-close {
  position: absolute;
  top: 12px;
  right: 14px;
  z-index: 20;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--earth-700);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-fast);
  backdrop-filter: blur(4px);
}

.modal-close:hover {
  background: #fff;
  box-shadow: var(--shadow-md);
  transform: rotate(90deg);
  color: #3e1f08;
}

/* 工艺滚动区 */
.craft-scroll {
  animation: fadeInUp 0.5s ease forwards;
  max-width: 920px;
  margin: 0 auto;
}

.craft-hero {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  margin-bottom: 36px;
  min-height: 420px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #5c3d20 0%, #3e2712 40%, #2c1f0e 100%);
  box-shadow: var(--shadow-lg);
}

.craft-hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.55;
  filter: brightness(0.7) saturate(0.8);
}

.craft-hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: #fff;
  padding: 40px 32px;
  max-width: 700px;
}

.craft-hero-content h1 {
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  margin-bottom: 10px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
}

.hero-subtitle {
  font-size: 1.15rem;
  font-weight: 400;
  letter-spacing: 0.05em;
  margin-bottom: 20px;
  opacity: 0.92;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.4);
}

.craft-hero-content p {
  font-size: 0.95rem;
  line-height: 1.85;
  opacity: 0.9;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);
  text-align: justify;
  text-indent: 2em;
}

.craft-section {
  margin-bottom: 36px;
  background: #fffefb;
  border-radius: var(--radius-lg);
  padding: 30px 32px;
  box-shadow: var(--shadow-sm);
  border: 1px solid #e8dccf;
  transition: all var(--transition-smooth);
}

.craft-section:hover {
  box-shadow: var(--shadow-md);
}

.craft-section h2 {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--earth-800);
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e8d5b7, #c9a87c);
  color: #fff;
  font-size: 1.3rem;
  flex-shrink: 0;
}

.section-subtitle {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-bottom: 14px;
  padding-left: 56px;
}

.craft-section h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--earth-700);
  margin: 14px 0 6px;
}

.step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--earth-500);
  color: #fff;
  font-size: 0.85rem;
  margin-right: 8px;
}

.craft-section p {
  font-size: 0.93rem;
  color: var(--text-secondary);
  line-height: 1.85;
  text-align: justify;
  margin-bottom: 10px;
  text-indent: 2em;
}

.craft-image-placeholder {
  width: 100%;
  aspect-ratio: 21 / 10;
  border-radius: var(--radius-md);
  overflow: hidden;
  margin: 14px 0;
  box-shadow: var(--shadow-sm);
  background: #f0e6d6;
}

.craft-image-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.craft-split {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.split-image {
  flex: 0 0 42%;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.split-image img {
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
}

.split-text {
  flex: 1;
}

.split-text p {
  text-indent: 2em;
  margin-bottom: 10px;
}

.craft-ending {
  background: linear-gradient(180deg, #fdf6ec 0%, #f5e6d0 50%, #eedcc0 100%);
  border-radius: var(--radius-lg);
  padding: 40px 36px;
  text-align: center;
  box-shadow: var(--shadow-md);
  margin-bottom: 20px;
}

.craft-ending h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--earth-800);
  margin-bottom: 14px;
}

.craft-ending p {
  font-size: 0.98rem;
  color: var(--text-secondary);
  line-height: 1.9;
  text-align: justify;
  text-indent: 2em;
  max-width: 750px;
  margin: 0 auto 10px;
}

/* 响应式调整（主要断点） */
@media (max-width: 1100px) {
  .modal-dialog {
    max-width: 96vw;
  }

  .modal-left-images {
    flex: 0 0 35%;
    min-height: 360px;
  }

  .modal-right-cloud {
    flex: 0 0 220px;
  }

  .modal-center-text {
    padding: 18px 14px 20px;
    gap: 12px;
  }

  .info-block {
    padding: 12px 14px;
  }

  .info-block p {
    font-size: 0.84rem;
  }
}

@media (max-width: 900px) {
  .modal-dialog {
    flex-direction: column;
    max-width: 94vw;
    max-height: 93vh;
    border-radius: var(--radius-lg);
  }

  .modal-left-images {
    min-height: 260px;
    max-height: 38vh;
    border-bottom: 1px solid #ece3d5;
  }

  .modal-center-text {
    max-height: 32vh;
    border-left: none;
    border-right: none;
    border-bottom: 1px solid #ece3d5;
    padding: 16px 14px;
    gap: 10px;
  }

  .modal-right-cloud {
    max-height: 22vh;
    padding: 14px 12px 18px;
    gap: 6px;
  }

  .scroll-hint {
    display: none;
  }

  .craft-split {
    flex-direction: column;
    gap: 14px;
  }

  .split-image {
    width: 100%;
  }

  .craft-hero {
    min-height: 320px;
  }

  .craft-hero-content h1 {
    font-size: 1.5rem;
  }

  .hero-subtitle {
    font-size: 1rem;
  }
}

@media (max-width: 640px) {
  .structure-craft-app {
    padding: 10px 8px 36px;
  }

  .tab-nav {
    gap: 10px;
    margin-bottom: 20px;
    top: 6px;
  }

  .tab-btn {
    padding: 10px 18px;
    font-size: 0.85rem;
    gap: 6px;
  }

  .tab-icon {
    font-size: 1rem;
  }

  .structures-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .structure-card {
    padding: 16px 14px 14px;
    gap: 6px;
  }

  .card-title {
    font-size: 1rem;
  }

  .card-excerpt {
    font-size: 0.8rem;
    -webkit-line-clamp: 2;
  }

  .modal-overlay {
    padding: 4px;
    align-items: flex-end;
  }

  .modal-dialog {
    max-width: 100%;
    max-height: 95vh;
    border-radius: 18px 18px 4px 4px;
  }

  .modal-left-images {
    min-height: 200px;
    max-height: 30vh;
  }

  .modal-center-text {
    max-height: 28vh;
    padding: 12px 10px;
    gap: 8px;
  }

  .modal-right-cloud {
    max-height: 18vh;
    padding: 10px 8px 14px;
  }

  .modal-close {
    top: 6px;
    right: 8px;
    width: 32px;
    height: 32px;
    font-size: 1rem;
  }

  .image-dot {
    width: 8px;
    height: 8px;
  }

  .image-dot.active {
    width: 10px;
    height: 10px;
  }

  .info-block {
    padding: 10px 12px;
  }

  .info-block p {
    font-size: 0.78rem;
    line-height: 1.6;
  }

  .craft-section {
    padding: 18px 14px;
    margin-bottom: 18px;
  }

  .craft-section h2 {
    font-size: 1.15rem;
  }

  .section-subtitle {
    padding-left: 0;
  }

  .craft-section p {
    font-size: 0.82rem;
    text-indent: 1.5em;
  }

  .craft-hero {
    min-height: 280px;
    border-radius: var(--radius-md);
  }

  .craft-hero-content {
    padding: 24px 16px;
  }

  .craft-hero-content h1 {
    font-size: 1.3rem;
  }

  .hero-subtitle {
    font-size: 0.9rem;
  }

  .craft-hero-content p {
    font-size: 0.82rem;
  }

  .craft-ending {
    padding: 24px 16px;
  }

  .craft-ending h2 {
    font-size: 1.2rem;
  }

  .craft-ending p {
    font-size: 0.84rem;
  }
}
</style>