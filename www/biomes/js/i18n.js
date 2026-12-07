/* biomes/js/i18n.js */
window.ARG = window.ARG || {};

ARG.i18n = (function () {
  const DICT = {
    en: {
      title: "Earth's Biomes",
      menu: 'Menu',
      hudStep: 'Step',
      lead: 'Five major biomes',
      status: 'Climate shapes life',
      back: 'BACK', next: 'NEXT', again: 'START AGAIN',
      readAgain: 'Read again',
      note: 'Tap a key word to hear what it means.',
      result: 'You visited all five major biomes.',

      s1t: 'What is a biome?',
      s1f: 'A biome is a large region with a particular climate, rainfall and community of plants and animals. Earth has five major types: desert, forest, grassland, tundra and aquatic.',
      s2t: 'Desert',
      s3t: 'Forest',
      s4t: 'Grassland',
      s5t: 'Tundra',
      s6t: 'Aquatic',
      s2f: 'Deserts get very little rain — usually less than 25 cm a year. Some are hot, some cold. Cacti store water, animals are often nocturnal, and roots spread wide to catch rare rain.',
      s3f: 'Forests grow where there is enough rain. Tropical rainforests are warm and layered, from the dark floor to the canopy; temperate forests have seasons. They hold most of Earth\u2019s land biodiversity.',
      s4f: 'Grasslands are open plains of grass with few trees, shaped by seasonal rain, grazing and fire. Savannas are warm; prairies are cooler. Herds of zebra, wildebeest and bison graze here.',
      s5f: 'Tundra is the cold, treeless far north and high mountains. The growing season is short and the ground below is frozen — permafrost. Mosses, lichens, caribou and polar bears live here.',
      s6f: 'Aquatic biomes cover about 71% of Earth: oceans, rivers, lakes and wetlands. Salt, depth and light shape them. Coral reefs are the richest, and they protect coasts and fish nurseries.',

      wBiome: 'biome', wBiomeD: 'A large natural region shaped by its climate and the life adapted to it.',
      wClimate: 'climate', wClimateD: 'The usual weather of a place over many years: temperature, rain, wind and seasons.',
      wDesert: 'desert', wDesertD: 'A very dry biome, usually with less than 25 cm of rain a year.',
      wAdaptation: 'adaptation', wAdaptationD: 'A feature that helps a living thing survive in its habitat.',
      wForest: 'forest', wForestD: 'A biome dominated by trees, with layers from the floor to the canopy.',
      wCanopy: 'canopy', wCanopyD: 'The top layer of a forest, formed by the crowns of tall trees.',
      wGrassland: 'grassland', wGrasslandD: 'An open biome of grasses with few trees, shaped by rain, grazing and fire.',
      wSavanna: 'savanna', wSavannaD: 'A warm grassland with scattered trees and a wet and dry season.',
      wTundra: 'tundra', wTundraD: 'A very cold, treeless biome with a short growing season.',
      wPermafrost: 'permafrost', wPermafrostD: 'Ground that stays frozen all year under the tundra.',
      wAquatic: 'aquatic', wAquaticD: 'A biome in water: ocean, river, lake or wetland.',
      wCoral: 'coral reef', wCoralD: 'A living reef built by tiny animals; rich in fish and colour.',

      helpTitle: 'The five major biomes',
      helpSub: 'Climate, rainfall and life',
      helpBody: `
        <h3>Climate shapes life</h3>
        <p>A biome is a large region defined by its climate, rainfall and the plants and animals adapted to it. The same biome can appear on different continents.</p>
        <h3>The five</h3>
        <ul>
          <li><code>Desert</code> — very dry; cacti, nocturnal animals.</li>
          <li><code>Forest</code> — enough rain; trees and layers; most land biodiversity.</li>
          <li><code>Grassland</code> — open grass, seasonal rain, grazing and fire.</li>
          <li><code>Tundra</code> — cold, short summer, permafrost, moss and lichen.</li>
          <li><code>Aquatic</code> — oceans, rivers, lakes and wetlands; 71% of Earth.</li>
        </ul>`
    },
    zh: {
      title: '地球的生物群系',
      menu: '菜单',
      hudStep: '步骤',
      lead: '五大生物群系',
      status: '气候塑造生命',
      back: '上一步', next: '下一步', again: '重新开始',
      readAgain: '再读一次',
      note: '点一下关键词，听听它是什么意思。',
      result: '你走遍了五大生物群系。',

      s1t: '什么是生物群系？',
      s1f: '生物群系是一大片具有特定气候、降雨和动植物群落的区域。地球有五大类型：沙漠、森林、草原、苔原和水域。',
      s2t: '沙漠',
      s3t: '森林',
      s4t: '草原',
      s5t: '苔原',
      s6t: '水域',
      s2f: '沙漠降雨很少，通常一年不到 25 厘米。有的热，有的冷。仙人掌会储水，动物多在夜间活动，根系铺得很广，接住难得的雨水。',
      s3f: '森林生长在雨水充足的地方。热带雨林温暖、分层，从阴暗的林床到树冠；温带森林有四季。地球陆地上大部分生物多样性都在森林里。',
      s4f: '草原是开阔的草地，树木很少，由季节降雨、放牧和火塑造。热带稀树草原温暖，温带草原较冷。斑马、角马和野牛在这里吃草。',
      s5f: '苔原在寒冷的极北和高山，没有树。生长季很短，地下常年冻结——永久冻土。苔藓、地衣、驯鹿和北极熊住在这里。',
      s6f: '水域生物群系覆盖地球约 71%：海洋、河流、湖泊和湿地。盐度、深度和光照塑造它们。珊瑚礁最丰富，也保护海岸和鱼类育幼场。',

      wBiome: '生物群系', wBiomeD: '由气候和适应其中的生物形成的一大片自然区域。',
      wClimate: '气候', wClimateD: '一个地方多年的常见天气：温度、降雨、风和季节。',
      wDesert: '沙漠', wDesertD: '非常干燥的生物群系，通常一年降雨不到 25 厘米。',
      wAdaptation: '适应', wAdaptationD: '帮助生物在栖息地生存的特征。',
      wForest: '森林', wForestD: '以树木为主的生物群系，从林床到树冠分成多层。',
      wCanopy: '树冠层', wCanopyD: '森林最上面的一层，由高大树木的树冠组成。',
      wGrassland: '草原', wGrasslandD: '以草为主、树木很少的开阔生物群系，由降雨、放牧和火塑造。',
      wSavanna: '稀树草原', wSavannaD: '温暖、有零星树木、分干湿两季的草原。',
      wTundra: '苔原', wTundraD: '非常寒冷、没有树、生长季很短的生物群系。',
      wPermafrost: '永久冻土', wPermafrostD: '苔原下面常年冻结的土壤。',
      wAquatic: '水域', wAquaticD: '水里的生物群系：海洋、河流、湖泊或湿地。',
      wCoral: '珊瑚礁', wCoralD: '由微小动物建造的活礁，鱼类和色彩非常丰富。',

      helpTitle: '五大生物群系',
      helpSub: '气候、降雨和生命',
      helpBody: `
        <h3>气候塑造生命</h3>
        <p>生物群系是一大片由气候、降雨和适应其中的动植物定义的区域。同一种生物群系可以出现在不同的大陆。</p>
        <h3>五种</h3>
        <ul>
          <li><code>沙漠</code>——非常干燥；仙人掌、夜行动物。</li>
          <li><code>森林</code>——雨水充足；树木分层；陆地生物多样性最多。</li>
          <li><code>草原</code>——开阔草地，季节降雨，放牧和火。</li>
          <li><code>苔原</code>——寒冷、夏季短、永久冻土、苔藓地衣。</li>
          <li><code>水域</code>——海洋、河流、湖泊、湿地；地球的 71%。</li>
        </ul>`
    }
  };

  let lang = ARG.store.get('arg.lang');
  if (!lang || !DICT[lang]) lang = 'zh';
  if (ARG.config && ARG.config.lockLang) lang = ARG.config.lockLang;

  const t = k => (DICT[lang] && DICT[lang][k] !== undefined) ? DICT[lang][k] : k;

  function apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = DICT[lang][el.dataset.i18n];
      if (v !== undefined) el.textContent = v;
    });
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const ht = document.getElementById('help-title');
    if (ht) ht.textContent = t('helpTitle');
    const hs = document.getElementById('help-sub');
    if (hs) hs.textContent = t('helpSub');
    const hb = document.getElementById('help-body');
    if (hb) hb.innerHTML = DICT[lang].helpBody;
    const bl = document.getElementById('btn-lang');
    if (bl) {
      bl.textContent = lang === 'en' ? '中文' : 'EN';
      if (ARG.config && ARG.config.lockLang) bl.hidden = true;
    }
  }

  function setLang(l) {
    if (ARG.config && ARG.config.lockLang) l = ARG.config.lockLang;
    if (!DICT[l]) l = 'en';
    lang = l;
    ARG.store.set('arg.lang', l);
    apply();
  }

  return {
    t, apply, setLang,
    toggle: () => setLang(lang === 'en' ? 'zh' : 'en'),
    get lang() { return lang; }
  };
})();
