import type { ui } from "../i18n/ui";

export type UiKey = keyof typeof ui.ja;

export interface InfoItem {
  titleKey: UiKey;
  contentKey?: UiKey;
  content?: string;
}

export interface TagItem {
  titleKey: UiKey;
  content: string[];
  tagLink?: string[];
}

export interface VideoItem {
  id: string;
  title: string;
}

export interface DesignImage {
  src: string;
  width: number;
  height: number;
}

export interface DesignMember {
  roleKey: UiKey;
  name: string;
  twitter?: string;
  youtube?: string;
}

export interface DesignEntry {
  titleKey: UiKey;
  images: DesignImage[];
  members: DesignMember[];
}

export interface HistoryItem {
  time: string;
  contentKey: UiKey;
  link?: string;
  songlistDate?: string;
}

export const DISCORD_URL = "https://t.co/oKazNascfC";
export const TWITTER_URL = "https://x.com/curva_umi";
export const YOUTUBE_URL = "https://www.youtube.com/@curvaumi";

export const profileInfo: InfoItem[] = [
  { titleKey: "infor-birthday", contentKey: "infor-birthday-content" },
  { titleKey: "infor-blood", content: "O" },
  { titleKey: "infor-like", contentKey: "infor-like-content" },
  { titleKey: "infor-like-food", contentKey: "infor-like-food-content" },
];

export const mbtiInfo = { title: "MBTI", content: "ISFP" };

export const profileTags: TagItem[] = [
  {
    titleKey: "fan-mark",
    content: ["🐧⚽️"],
  },
  {
    titleKey: "fan-name",
    content: ["#うみサポ"],
    tagLink: ["https://x.com/search?q=%23%E3%81%86%E3%81%BF%E3%82%B5%E3%83%9D&src=hashtag_click"],
  },
  {
    titleKey: "fan-tag",
    content: ["#うみチャント"],
    tagLink: ["https://x.com/hashtag/%E3%81%86%E3%81%BF%E3%83%81%E3%83%A3%E3%83%B3%E3%83%88?src=hashtag_click"],
  },
  {
    titleKey: "fan-art",
    content: ["#うみコレオ"],
    tagLink: ["https://x.com/hashtag/%E3%81%86%E3%81%BF%E3%82%B3%E3%83%AC%E3%82%AA?src=hashtag_click"],
  },
  {
    titleKey: "song-request",
    content: ["#うみクロス"],
    tagLink: ["https://x.com/hashtag/%E3%81%86%E3%81%BF%E3%82%AF%E3%83%AD%E3%82%B9?src=hashtag_click"],
  },
  {
    titleKey: "all-type",
    content: ["#來羽うみ"],
    tagLink: ["https://x.com/hashtag/%E4%BE%86%E7%BE%BD%E3%81%86%E3%81%BF?src=hashtag_click"],
  },
];

export const videosList: VideoItem[] = [
  {
    id: "f7XUywNlqXA",
    title: "【歌ってみた】プラチナ- 坂本真綾/ covered by 來羽うみ",
  },
  {
    id: "9hfvOYmCBT4",
    title: "【歌ってみた】深海のリトルクライ- sasakure.UK / covered by 來羽うみ",
  },
  {
    id: "kUi7oJlsDyw",
    title: "【歌ってみた】愛言葉III- DECO*27/ covered by 來羽うみ",
  },
  {
    id: "PPLqef10u-w",
    title: "【歌ってみた】深海少女 - ゆうゆ / covered by 來羽うみ",
  },
];

export const memberVideosList: VideoItem[] = [
  {
    id: "1eppMHthx6Y",
    title: "【メンバー限定】一発録りでJANE DOE 歌ってみた🎤",
  },
  {
    id: "sdVuBa8-U68",
    title: "【メンバー限定】たくさん重ねて絶頂讃歌歌ってみた🎤",
  },
  {
    id: "fUs549OeHeY",
    title: "【メンバー限定】一発録りで星降る海歌ってみた",
  },
  {
    id: "ogt1cBAmRlE",
    title: "【メンバー限定】secret base〜君がくれたもの〜一発録りで歌ってみた",
  },
];

export const shortsList: VideoItem[] = [
  {
    id: "lJ1WHlZIqUg",
    title: "#心予報 #Eve #來羽うみ #vtuber #歌ってみた",
  },
];

export const designList: DesignEntry[] = [
  {
    titleKey: "design01",
    images: [
      {
        src: "/curva-umi-support/design/01/picture.jpeg",
        width: 814,
        height: 1200,
      },
      {
        src: "/curva-umi-support/design/01/picture2.jpeg",
        width: 1209,
        height: 1480,
      },
      {
        src: "/curva-umi-support/design/01/picture3.jpeg",
        width: 1461,
        height: 1487,
      },
    ],
    members: [
      {
        roleKey: "design-1-1",
        name: "ユウシイ様",
        twitter: "https://x.com/Zoey_Yusi",
      },
      {
        roleKey: "design-1-2",
        name: "agasa.様",
        twitter: "https://x.com/977red",
      },
    ],
  },
];

export const historyList: HistoryItem[] = [
  {
    time: "2026-12-02",
    contentKey: "history-20261202-1",
    link: "https://www.youtube.com/watch?v=OB7t_IPi848",
    songlistDate: "2026/12/02",
  },
  {
    time: "2026-11-26",
    contentKey: "history-20261126-1",
    link: "https://www.youtube.com/watch?v=ZwL6HIZhIT0",
    songlistDate: "2026/11/26",
  },
  {
    time: "2026-11-22",
    contentKey: "history-20261122-1",
    link: "https://www.youtube.com/watch?v=LKi2knyUfho",
    songlistDate: "2026/11/22",
  },
  {
    time: "2026-10-25",
    contentKey: "history-20261025-1",
    link: "https://www.youtube.com/watch?v=T0bBVmfl2ZM",
    songlistDate: "2026/10/25",
  },
  {
    time: "2026-09-28",
    contentKey: "history-20260928-1",
    link: "https://www.youtube.com/watch?v=Bs9ZaZqtgpY",
    songlistDate: "2026/09/28",
  },
  {
    time: "2026-08-23",
    contentKey: "history-20260823-1",
    link: "https://www.youtube.com/watch?v=euHCpx74Fmk",
    songlistDate: "2026/08/23",
  },
  {
    time: "2026-07-20",
    contentKey: "history-20260720-1",
    link: "https://www.youtube.com/watch?v=qSRNXCwA-Bc",
    songlistDate: "2026/07/20",
  },
  {
    time: "2026-06-21",
    contentKey: "history-20260621-1",
    link: "https://www.youtube.com/watch?v=OKKbo6DJZQ0",
    songlistDate: "2026/06/21",
  },
  {
    time: "2026-06-04",
    contentKey: "history-20260604-1",
    link: "https://www.youtube.com/watch?v=Er6tSdvLTxc",
    songlistDate: "2026/06/04",
  },
  {
    time: "2026-05-07",
    contentKey: "history-20260507-1",
    link: "https://www.youtube.com/watch?v=yB2zE5HMbfE",
    songlistDate: "2026/05/07",
  },
  {
    time: "2026-05-03",
    contentKey: "history-20260503-1",
    link: "https://www.youtube.com/watch?v=VVeAe0ewpek",
    songlistDate: "2026/05/03",
  },
  {
    time: "2026-04-14",
    contentKey: "history-20260414-1",
  },
  {
    time: "2026-04-13",
    contentKey: "history-20260413-1",
    link: "https://www.youtube.com/watch?v=n6e2zEWg_KY",
    songlistDate: "2026/04/13",
  },
  {
    time: "2026-03-01",
    contentKey: "history-20260301-1",
  },
  {
    time: "2026-02-24",
    contentKey: "history-20260224-1",
    link: "https://www.youtube.com/live/kajBPIsd_Rw",
    songlistDate: "2026/02/24",
  },
  {
    time: "2026-02-18",
    contentKey: "history-20260218-1",
    link: "https://www.youtube.com/live/NVQ3T0NeXbI",
    songlistDate: "2026/02/18",
  },
  {
    time: "2026-02-13",
    contentKey: "history-20260213-1",
    link: "https://www.youtube.com/live/fMuAT1PiFWM?si=fR_FvE-P879X569w",
    songlistDate: "2026/02/13",
  },
  {
    time: "2026-02-06",
    contentKey: "history-20260206-1",
    link: "https://www.youtube.com/live/Mi8057rFUUw?si=lNGBmIEF3UtAfKww",
    songlistDate: "2026/02/06",
  },
  {
    time: "2026-01-22",
    contentKey: "history-20260122-1",
    link: "https://www.youtube.com/live/qPItULFQajY?si=Jqtc5Yu8Yn3XgY-R",
    songlistDate: "2026/01/22",
  },
  {
    time: "2025-12-31",
    contentKey: "history-20251231-1",
    link: "https://www.youtube.com/watch?v=fez-scLOzR4",
    songlistDate: "2025/12/31",
  },
  {
    time: "2025-12-08",
    contentKey: "history-20251208-1",
    link: "https://www.youtube.com/watch?v=ItNOFoiCwfs",
    songlistDate: "2025/12/08",
  },
  {
    time: "2025-11-26",
    contentKey: "history-20251126-1",
    link: "https://www.youtube.com/live/m7pPUub8Sys?si=q12gGICR9Kd0dlC8",
    songlistDate: "2025/11/26",
  },
  {
    time: "2025-11-03",
    contentKey: "history-20251103-1",
    link: "https://www.youtube.com/live/TeEt649K6-g?si=2r4QMsWBa3UYOXKQ",
    songlistDate: "2025/11/03",
  },
  {
    time: "2025-10-02",
    contentKey: "history-20251002-1",
    link: "https://www.youtube.com/live/0hcpR1LH35g?si=_zvatOC8_02dpOrI",
    songlistDate: "2025/10/02",
  },
  {
    time: "2025-09-04",
    contentKey: "history-20250904-1",
    link: "https://www.youtube.com/live/z_ZOos5Ez08?si=34PGQf8rEGEKgtkJ",
    songlistDate: "2025/09/04",
  },
  {
    time: "2025-08-04",
    contentKey: "history-20250804-1",
    link: "https://www.youtube.com/live/9cahdDlSJXg?si=qqavhmn9ifU20SIx",
    songlistDate: "2025/08/04",
  },
  {
    time: "2025-07-21",
    contentKey: "history-20250721-1",
    link: "https://www.youtube.com/live/pA8CZnvr3w0?si=y7n2P2yjmnKzIWTB",
    songlistDate: "2025/07/21",
  },
  {
    time: "2025-06-19",
    contentKey: "history-20250619-1",
    link: "https://www.youtube.com/live/-nNHZAV9Ijo?si=V0eerGe9kOMHGAEV",
    songlistDate: "2025/06/19",
  },
  {
    time: "2025-05-27",
    contentKey: "history-20250527-1",
    link: "https://www.youtube.com/watch?v=xVXW5fBLVXc",
    songlistDate: "2025/05/27",
  },
  {
    time: "2025-05-05",
    contentKey: "history-20250505-1",
    link: "https://www.youtube.com/live/hl35d_VJ6Ew?si=EVHJmRtqp9XzgydZ",
    songlistDate: "2025/05/05",
  },
  {
    time: "2025-04-24",
    contentKey: "history-20250424-1",
    link: "https://www.youtube.com/live/wPdS9uk_8B4?si=3tw1T6TGvTspmjnM",
    songlistDate: "2025/04/24",
  },
  {
    time: "2025-04-10",
    contentKey: "history-20250410-1",
    link: "https://www.youtube.com/live/R-ZaTGDJej4?si=E2yjP5CeCSI2KViZ",
    songlistDate: "2025/04/10",
  },
  {
    time: "2025-03-31",
    contentKey: "history-20250331-1",
    link: "https://www.youtube.com/live/T8qAMNmxeCc?si=gLPMcur7TgBlUc_5",
    songlistDate: "2025/03/31",
  },
  {
    time: "2025-03-20",
    contentKey: "history-20250320-1",
    link: "https://www.youtube.com/live/xaSPFvWIHhk?si=wmdrFwqzyxyYO0-a",
    songlistDate: "2025/03/20",
  },
  {
    time: "2025-02-27",
    contentKey: "history-20250227-1",
    link: "https://www.youtube.com/live/w3AhT1-zTWU?si=--9AmD35XhFINtdT",
    songlistDate: "2025/02/27",
  },
  {
    time: "2025-02-20",
    contentKey: "history-20250220-1",
    link: "https://www.youtube.com/live/kxVDGFxgOYQ?si=7wBLDuXVbKT5nDGK",
    songlistDate: "2025/02/20",
  },
  {
    time: "2025-02-11",
    contentKey: "history-20250211-1",
    link: "https://www.youtube.com/live/TOeNTd-pHtI?si=0j63Qov-tBfHUapO",
    songlistDate: "2025/02/11",
  },
  {
    time: "2025-01-23",
    contentKey: "history-20250123-1",
    link: "https://www.youtube.com/live/HRq1MVhPS5A?si=fg21_CmPBtaWUSAW",
  },
  {
    time: "2024-12-07",
    contentKey: "history-241207-1",
    link: "https://x.com/curva_umi/status/1865368844900118723",
  },
];

