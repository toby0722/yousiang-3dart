import type { Bi } from '../i18n/ui';

// 站名、聯絡方式、About 內容都集中在這個檔案，改這裡就好。
export const site = {
  name: 'YouSiang_3DArt',
  fullName: { zh: '陳宥翔', en: 'Chen You Siang' } as Bi,
  // 首頁最上面的大標題（中英文共用）
  heroName: 'YouSiang,Chen',
  title: { zh: '3D Artist · 動畫導演', en: '3D Artist · Animation Director' } as Bi,
  description: {
    zh: 'YouSiang_3DArt｜陳宥翔的 3D 動畫、虛擬製片與影像作品集。',
    en: "YouSiang_3DArt | Chen You Siang's portfolio of 3D animation, virtual production and film work.",
  } as Bi,
  email: 'toby0722920@gmail.com',
  // 社群連結：有就填，沒有就留空陣列。例：{ label: 'YouTube', url: 'https://youtube.com/@xxx' }
  socials: [{ label: 'Instagram', handle: '@paidaxing0722', url: 'https://www.instagram.com/paidaxing0722/' }] as { label: string; handle?: string; url: string }[],
  // 履歷 PDF 連結（履歷內含電話與地址，建議放去識別化版本再填）。空字串 = 不顯示。
  cv: '',
};

// 經歷時間軸：由舊到新、由左到右（手機版由上到下）。
// period = 時間軸上方的大字；title = 標題；text = 一行說明；icon = cap / video / film / cube / briefcase / monitor
export type CareerItem = {
  period: Bi;
  title: Bi;
  text: Bi;
  icon: 'cap' | 'video' | 'film' | 'cube' | 'briefcase' | 'monitor';
};
export const career: CareerItem[] = [
  {
    period: { zh: '2021 – 2022', en: '2021 – 2022' },
    title: { zh: '獨立接案', en: 'Freelance' },
    text: {
      zh: 'Our Expo、畢業 MV、招生影片等校園與商案影像',
      en: 'Our Expo, graduation MV, admissions film and other campus & commercial video',
    },
    icon: 'video',
  },
  {
    period: { zh: '2022.10 – 2024.05', en: 'Oct 2022 – May 2024' },
    title: { zh: '畢業專題《Core》', en: 'Graduation film "Core"' },
    text: { zh: '3D 動畫：分鏡、表演、合成', en: '3D animation: storyboard, animation, compositing' },
    icon: 'film',
  },
  {
    period: { zh: '2024.04', en: 'Apr 2024' },
    title: { zh: '虛擬製片人才養成班', en: 'Virtual Production Training' },
    text: { zh: '夢想動畫｜擔任導演', en: 'Dream Animation, as director' },
    icon: 'cube',
  },
  {
    period: { zh: '2024.06', en: 'Jun 2024' },
    title: { zh: '畢業於國立虎尾科技大學', en: 'Graduated from National Formosa University' },
    text: { zh: '多媒體設計系', en: 'B.A. Multimedia Design' },
    icon: 'cap',
  },
  {
    period: { zh: '2024.07 – 2024.08', en: 'Jul – Aug 2024' },
    title: { zh: '暑期實習', en: 'Summer Internship' },
    text: { zh: '夢想動畫｜商案動畫、電影片頭', en: 'Dream Animation, commercial animation & film titles' },
    icon: 'briefcase',
  },
  {
    period: { zh: '2025.02 – 現在', en: 'Feb 2025 – Present' },
    title: { zh: 'Felifun / 無用設計', en: 'Felifun / 無用設計' },
    text: { zh: '3D Artist', en: '3D Artist' },
    icon: 'monitor',
  },
];

export const about = {
  what: {
    zh: '我製作 3D 動畫與影像作品，從分鏡、角色表演到打光、合成都能獨立完成。',
    en: 'I make 3D animation and film work, handling everything from storyboard and character performance to lighting and compositing.',
  } as Bi,
  background: {
    zh: '因為遊戲動畫開始接觸動畫，從 Cinema 4D 入門，之後深入 Blender（Eevee / Cycles、節點式三渲二）與 Unreal Engine 5 虛擬製片。大學期間與同伴共同完成畢業專題動畫，並承接過商案與校園影像專案。',
    en: 'I got into animation through game cinematics, starting with Cinema 4D, then moved deeper into Blender (Eevee / Cycles, node-based toon rendering) and Unreal Engine 5 virtual production. At university I made my graduation film with friends, and have taken on commercial and campus video projects.',
  } as Bi,
  approach: {
    zh: '重視前期溝通與分鏡規劃，並透過技術測試建立適合作品風格的製作流程。',
    en: 'I value early communication and storyboarding, and build a pipeline that fits each project through technical tests.',
  } as Bi,
  software: [
    'Blender',
    'After Effects',
    'Unreal Engine 5',
    'Substance Painter',
    'ZBrush',
    'Cinema 4D',
    'Premiere Pro',
    'DaVinci Resolve',
    'Clip Studio',
    'Gaea',
  ],
};
