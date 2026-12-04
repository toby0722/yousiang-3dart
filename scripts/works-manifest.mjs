// 網站要放的作品清單（對應「作品影片及圖片」資料夾）。
// 新增作品：在這裡加一筆，再執行 `npm run build:works -- "<原始資料夾>"`。
// 已存在的 .md 不會被覆蓋，所以你在 .md 裡補的內文不會被洗掉。
//
// category: main 主要 / commercial 商業作品 / personal 個人作品
// tags: 品牌或系列的 hashtag（不用加 #）
// cover: false = 不產生封面（該作品已有手動挑選的封面圖）

const t = (zh, en = zh) => ({ zh, en });

export const works = [
  // ── 主要 ─────────────────────────────
  { slug: 'core', file: '主要/Core_Final_4K_0418_v.2.mp4', category: 'main', year: '2024', order: 1, title: t('Core'), cover: false },
  { slug: 'ptsd', file: '主要/PTSD_Final.mp4', category: 'main', year: '2024', order: 2, title: t('PTSD'), cover: false },
  { slug: 'brand-showreel-2025', file: 'MG和剪輯相關/2025/2025_品牌Showreel_Final_v.3.mov', category: 'commercial', year: '2025', title: t('Felifun_2025showreel_原創review') },
  // 沒有原始檔：只有 Vimeo 連結，封面取自 Vimeo（見 README）
  { slug: 'showreel-2025-sponsor', file: null, category: 'commercial', year: '2025', title: t('Felifun_2025showreel_贊助review#國語作業簿'), cover: false },

  // ── 3D 商業作品 ───────────────────────
  { slug: 'halloween-cg-196', file: '3D商案作品/2026/-196_Halloween CG_Final_v.3.mov', category: 'commercial', year: '2026', title: t('-196 Halloween CG'), tags: ['196'] },
  { slug: 'guogan-street-196', file: '3D商案作品/2026/-196_果敢街區預告_Final_v.7.mov', category: 'commercial', year: '2026', title: t('-196 果敢街區預告', '-196 Guogan Street Trailer'), tags: ['196'] },
  { slug: 'orange-lemon-196', file: '3D商案作品/2026/-196_橘子檸檬上市_Final_v.2(俯角).mov', category: 'commercial', year: '2026', title: t('-196 橘子檸檬上市（俯角）', '-196 Orange Lemon Launch (top view)'), tags: ['196'] },
  { slug: 'pineapple-mango-196', file: '3D商案作品/2026/-196_鳳梨芒果CG_Final_v.3.mov', category: 'commercial', year: '2026', title: t('-196 鳳梨芒果 CG', '-196 Pineapple Mango CG'), tags: ['196'] },
  { slug: 'jimbeam-rtd-trailer', file: '3D商案作品/2026/0803_金賓派偉俊RTD預告_Final.mp4', category: 'commercial', year: '2026', title: t('金賓 派偉俊 RTD 預告', 'Jim Beam RTD Trailer'), tags: ['金賓', 'JimBeam'] },
  { slug: 'jimbeam-rtd-image', file: '3D商案作品/2026/0821_金賓RTDx派偉俊形象_Final_1.mp4', category: 'commercial', year: '2026', title: t('金賓 RTD × 派偉俊 形象', 'Jim Beam RTD × Image Film'), tags: ['金賓', 'JimBeam'] },
  { slug: 'sauce-collab', file: '3D商案作品/2026/0911_索艾克 x聯名沾醬_Final_V1.mp4', category: 'commercial', year: '2026', title: t('索艾克 × 聯名沾醬', 'Sauce Collab'), tags: ['索艾克'] },
  { slug: 'card-2026', file: '3D商案作品/2026/Card_Final_v.2.mov', category: 'commercial', year: '2026', title: t('Card') },
  { slug: 'trailer-2026', file: '3D商案作品/2026/Trailer_Final_v.1.mov', category: 'commercial', year: '2026', title: t('Trailer') },
  { slug: 'okun-otv-30s', file: '3D商案作品/2026/歐肯_OTV_12y+Nas_橫式_30s_Final_v.1.mov', category: 'commercial', year: '2026', title: t('歐肯 OTV 12Y+ Nas 橫式 30s', 'Okun OTV 12Y+ Nas 30s'), tags: ['歐肯'] },
  { slug: 'okun-zhanji', file: '3D商案作品/2026/歐肯x詹記_Final_v.5.mov', category: 'commercial', year: '2026', title: t('歐肯 × 詹記', 'Okun × Zhanji'), tags: ['歐肯', '詹記'] },
  { slug: 'new-year-gift-box', file: '3D商案作品/2026/過年禮盒_Final_v.4.mov', category: 'commercial', year: '2026', title: t('過年禮盒', 'New Year Gift Box') },

  // 同一個專案的兩種比例：16:9 與 9:16
  {
    slug: 'okun-tiger', file: '3D商案作品/2025/16-9_歐肯臺虎上市預告_Final_v.4.mov', category: 'commercial', year: '2025',
    title: t('歐肯臺虎上市預告', 'Okun Tiger Launch Trailer'), tags: ['歐肯'],
    variants: [
      { key: 'okun-tiger-16x9', label: '16:9', file: '3D商案作品/2025/16-9_歐肯臺虎上市預告_Final_v.4.mov' },
      { key: 'okun-tiger-17s', label: '9:16', file: '3D商案作品/2025/17s_歐肯臺虎上市預告_Final_v.2.mov' },
    ],
  },
  { slug: 'felifun-card', file: '3D商案作品/2025/Felifun_Card_Final_v.2.mov', category: 'commercial', year: '2025', title: t('Felifun Card'), tags: ['Felifun'] },
  { slug: 'jimbeam-stage', file: '3D商案作品/2025/JimBeam Stage_Final_v.2.mov', category: 'commercial', year: '2025', title: t('JimBeam Stage'), tags: ['金賓', 'JimBeam'] },
  { slug: 'jimbeam-50ml', file: '3D商案作品/2025/JimBeam50ml上市動畫_Final_v.4.mp4', category: 'commercial', year: '2025', title: t('JimBeam 50ml 上市動畫', 'JimBeam 50ml Launch Animation'), tags: ['金賓', 'JimBeam'] },
  { slug: 'jimbeam-cfm', file: '3D商案作品/2025/JimBeam_CFM_Final_v.3.mp4', category: 'commercial', year: '2025', title: t('JimBeam CFM'), tags: ['金賓', 'JimBeam'] },
  { slug: 'outland-image', file: '3D商案作品/2025/Outland_Image_1.mp4', category: 'personal', year: '2025', title: t('Outland Image'), tags: ['Outland'] },

  { slug: 'our-expo', file: '3D商案作品/2021/世博中文v.14.mp4', category: 'commercial', year: '2021', title: t('Our Expo 我們的世博', 'Our Expo'), cover: false },

  // ── 3D 個人作品 ───────────────────────
  { slug: 'switch-scene-196', file: '3D 個人作品/2025/196_SwitchScene_v.2.mp4', category: 'personal', year: '2025', title: t('196 Switch Scene'), tags: ['196'] },
  { slug: '2d-draw-test-03', file: '3D 個人作品/2025/2D Draw_Test_03.mp4', category: 'personal', year: '2025', title: t('2D Draw Test 03') },
  { slug: 'ep01-seq01-sh003', file: '3D 個人作品/2025/陳宥翔EP01_SEQ01_SH003_ani.mp4', category: 'personal', year: '2025', title: t('EP01 SEQ01 SH003') },

  { slug: 'curse', file: '3D 個人作品/2024/- Minecraft Animation - 《CURSE》.mp4', category: 'personal', year: '2019', title: t('Minecraft Animation《CURSE》'), tags: ['Minecraft'] },
  { slug: 'homework-sequence', file: '3D 個人作品/2024/Homework_Sequence_陳宥翔.mp4', category: 'personal', year: '2024', title: t('Homework Sequence') },
  { slug: 'led-stage', file: '3D 個人作品/2024/LED棚車車.mp4', category: 'personal', year: '2024', title: t('LED 棚車車', 'LED Stage Car') },
  { slug: 'hero-of-island', file: '3D 個人作品/2024/【夢想之都】RPG 地圖《島國勇者 Hero of Island 》.mp4', category: 'personal', year: '2020', title: t('島國勇者 Hero of Island', 'Hero of Island'), tags: ['夢想之都', 'Minecraft'] },

  // 只有圖片（建模作品）：image = 原始圖片，網站封面已放在 src/assets/works/buster-sword/
  { slug: 'buster-sword', file: null, image: '3D 個人作品/2024/破壞劍/01.png', category: 'personal', year: '2024', order: 1, title: t('3D 建模｜破壞劍', '3D Modeling｜Buster Sword'), cover: false },
  { slug: 'toaster', file: '3D 個人作品/2022/I AM A TOASTER.mp4', category: 'personal', year: '2022', title: t('I AM A TOASTER') },
  { slug: 'ramen', file: '3D 個人作品/2022/Ramen.mp4', category: 'personal', year: '2022', title: t('Ramen') },

  { slug: 'minecraft-survival-pv', file: '3D 個人作品/2021/Minecraft生存試煉PV.mp4', category: 'personal', year: '2021', title: t('Minecraft 生存試煉 PV', 'Minecraft Survival Trial PV'), tags: ['Minecraft'] },

  // ── 原 MG 和剪輯（2025 → 商業作品，其餘 → 個人作品）──
  { slug: 'sunset-town', file: 'MG和剪輯相關/2025/夕陽小鎮_Final_0502.mp4', category: 'commercial', year: '2025', title: t('夕陽小鎮', 'Sunset Town') },
  // 只有 Instagram 連結，還沒有原始影片檔與封面（補封面：放到 src/assets/works/kakubin-oishii-festival/cover.webp 並在 .md 加 cover）
  { slug: 'kakubin-oishii-festival', file: null, category: 'commercial', year: '2026', order: 8, title: t('角瓶美味祭'), tags: ['Kakubin'], cover: false },
  { slug: 'moon-festival', file: 'MG和剪輯相關/2025/角瓶月見祭_Final_v.3(更換成糰子).mp4', category: 'commercial', year: '2025', title: t('角瓶月見祭', 'Moon Viewing Festival') },
  { slug: 'kickoff-waku', file: 'MG和剪輯相關/2025/0719_聯名餐點Kic-off_story_WAKU_Final.mp4', category: 'commercial', year: '2025', title: t('聯名餐點 Kick-off Story WAKU'), tags: ['聯名餐點'] },
  { slug: 'kickoff-cafe-well', file: 'MG和剪輯相關/2025/0719_聯名餐點Kic-off_story_咖啡井_Final.mp4', category: 'commercial', year: '2025', title: t('聯名餐點 Kick-off Story 咖啡井', 'Collab Meal Kick-off Story, Coffee Well'), tags: ['聯名餐點'] },

  { slug: 'voxel-outro', file: 'MG和剪輯相關/2024/Voxel_Outro_Final_FHD.mp4', category: 'commercial', year: '2024', title: t('Voxel Outro') },
  { slug: 'dream-forest-logo', file: 'MG和剪輯相關/2024/夢森Logo_主視覺_Final_v.3.mp4', category: 'personal', year: '2024', title: t('夢森 Logo 主視覺', 'Dream Forest Logo Key Visual') },

  // 同一個作品的多個版本：file = 擷取封面用的影片；variants = 每個版本的 YouTube 鍵與原始檔（依序）
  {
    slug: 'polish-cb-logo', file: 'MG和剪輯相關/2023/Polish_CB_Logo_Normal_V.1.mov', category: 'personal', year: '2023',
    title: t('Polish CB Logo'), tags: ['PolishCB'],
    variants: [
      { key: 'polish-cb-logo-black', label: 'Black', file: 'MG和剪輯相關/2023/Polish_CB_Logo_Black_V.1.mov' },
      { key: 'polish-cb-logo-normal', label: 'Normal', file: 'MG和剪輯相關/2023/Polish_CB_Logo_Normal_V.1.mov' },
      { key: 'polish-cb-logo-white', label: 'White', file: 'MG和剪輯相關/2023/Polish_CB_Logo_White_V.2.mov' },
    ],
  },
  { slug: 'dream-city-logo', file: 'MG和剪輯相關/2023/夢想之都Logo動態.mp4', category: 'personal', year: '2023', title: t('夢想之都 Logo 動態', 'Dream City Logo Motion'), tags: ['夢想之都'] },

  { slug: 'new-clothes-pv', file: 'MG和剪輯相關/2022/新衣奘PV正式版_v.2.mp4', category: 'personal', year: '2022', title: t('新衣奘 PV 正式版', 'New Clothes PV') },

  { slug: 'duby-christmas', file: 'MG和剪輯相關/2021/Duby聖誕曲_v.2.mp4', category: 'personal', year: '2021', title: t('Duby 聖誕曲', 'Duby Christmas Song') },
];

// Showreel：不產生作品頁，只輸出影片與封面（封面存到 src/assets/showreel/）
export const showreels = [
  { slug: 'showreel-3d-2025', file: 'Showreel/3DShowreel_2025_Final_v.6.mov', title: t('3D Showreel 2025') },
  { slug: 'showreel-2024', file: 'Showreel/Showreel_2024.mp4', title: t('Showreel 2024') },
];
