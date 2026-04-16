// 名古屋市内のダミー病院データ
// schedule: 月〜日の7日分。am/pm = true(診療), false(休診), null(その曜日自体が休診)
// am: 午前, pm: 午後。null の日は終日休診

export const MAJOR_DEPARTMENTS = [
  '内科', '外科', '小児科', '皮膚科', '整形外科', '眼科', '耳鼻咽喉科', '産婦人科'
]

export const MINOR_DEPARTMENTS = [
  '泌尿器科', '心療内科', '脳神経外科', '呼吸器内科', '消化器内科',
  'リハビリテーション科', 'アレルギー科', '形成外科', '麻酔科', '放射線科'
]

export const ALL_DEPARTMENTS = [...MAJOR_DEPARTMENTS, ...MINOR_DEPARTMENTS]

// 類似科マッピング
export const SIMILAR_DEPARTMENTS = {
  '内科': ['一般内科', '総合内科', '総合診療科', '呼吸器内科', '消化器内科'],
  '小児科': ['小児外科', '新生児内科'],
  '整形外科': ['リハビリテーション科'],
  '耳鼻咽喉科': ['アレルギー科'],
  '外科': ['消化器外科', '一般外科', '脳神経外科', '形成外科'],
}

// DAY_LABELS[0]=月, ..., [6]=日
export const DAY_LABELS = ['月', '火', '水', '木', '金', '土', '日']

export const hospitals = [
  {
    id: 1,
    name: '名古屋セントラルクリニック',
    address: '名古屋市中区栄3-15-27',
    lat: 35.1667,
    lng: 136.9082,
    departments: ['内科', '外科'],
    phone: '052-123-4501',
    schedule: [
      { am: true, pm: true },   // 月
      { am: true, pm: true },   // 火
      { am: true, pm: false },  // 水（午後休診）
      { am: true, pm: true },   // 木
      { am: true, pm: true },   // 金
      { am: true, pm: false },  // 土（午前のみ）
      null                       // 日（休診）
    ],
    amHours: '09:00 - 12:30',
    pmHours: '14:00 - 18:00'
  },
  {
    id: 2,
    name: 'さくら小児科クリニック',
    address: '名古屋市千種区覚王山通8-14',
    lat: 35.1706,
    lng: 136.9552,
    departments: ['小児科'],
    phone: '052-123-4502',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },  // 木（午後休診）
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '08:30 - 12:00',
    pmHours: '14:30 - 17:30'
  },
  {
    id: 3,
    name: '金山メディカルクリニック',
    address: '名古屋市中区金山1-5-18',
    lat: 35.1503,
    lng: 136.9004,
    departments: ['内科', '皮膚科', '整形外科'],
    phone: '052-123-4503',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true }    // 日曜も診療
    ],
    amHours: '09:00 - 12:30',
    pmHours: '14:00 - 19:00',
    note: '年中無休'
  },
  {
    id: 4,
    name: 'みどり眼科',
    address: '名古屋市緑区鳴海町字有松裏200',
    lat: 35.0955,
    lng: 136.9621,
    departments: ['眼科'],
    phone: '052-123-4504',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      null,                      // 水（休診）
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '09:30 - 12:30',
    pmHours: '15:00 - 18:00'
  },
  {
    id: 5,
    name: '名駅ファミリークリニック',
    address: '名古屋市中村区名駅4-2-8',
    lat: 35.1709,
    lng: 136.8830,
    departments: ['内科', '小児科'],
    phone: '052-123-4505',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false }
    ],
    amHours: '08:00 - 12:00',
    pmHours: '14:00 - 20:00',
    note: '夜20時まで'
  },
  {
    id: 6,
    name: '千種皮フ科・アレルギー科',
    address: '名古屋市千種区今池1-8-8',
    lat: 35.1719,
    lng: 136.9380,
    departments: ['皮膚科', 'アレルギー科'],
    phone: '052-123-4506',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null,                      // 木（休診）
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '10:00 - 13:00',
    pmHours: '15:00 - 18:30'
  },
  {
    id: 7,
    name: '八事整形外科リハビリクリニック',
    address: '名古屋市天白区八事山352',
    lat: 35.1418,
    lng: 136.9571,
    departments: ['整形外科', 'リハビリテーション科'],
    phone: '052-123-4507',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '09:00 - 12:00',
    pmHours: '13:30 - 17:00'
  },
  {
    id: 8,
    name: '上前津レディースクリニック',
    address: '名古屋市中区上前津2-3-10',
    lat: 35.1581,
    lng: 136.9053,
    departments: ['産婦人科'],
    phone: '052-123-4508',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      null,
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '09:00 - 12:00',
    pmHours: '14:00 - 17:00',
    note: '完全予約制'
  },
  {
    id: 9,
    name: 'なごや心のクリニック',
    address: '名古屋市中区丸の内3-6-12',
    lat: 35.1745,
    lng: 136.9045,
    departments: ['心療内科', '内科'],
    phone: '052-123-4509',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '10:00 - 13:00',
    pmHours: '15:00 - 19:00',
    note: '初診は要予約'
  },
  {
    id: 10,
    name: '本山みみ・はなクリニック',
    address: '名古屋市千種区末盛通5-10',
    lat: 35.1658,
    lng: 136.9480,
    departments: ['耳鼻咽喉科'],
    phone: '052-123-4510',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '09:00 - 12:30',
    pmHours: '14:30 - 18:00'
  },
  {
    id: 11,
    name: '港区こどもクリニック',
    address: '名古屋市港区港明2-3-1',
    lat: 35.1080,
    lng: 136.8835,
    departments: ['小児科', '内科'],
    phone: '052-123-4511',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '08:30 - 12:00',
    pmHours: '15:00 - 18:00',
    note: '予防接種 14:00-15:00'
  },
  {
    id: 12,
    name: '守山総合クリニック',
    address: '名古屋市守山区小幡南1-24-10',
    lat: 35.1985,
    lng: 136.9650,
    departments: ['内科', '外科', '整形外科', '皮膚科'],
    phone: '052-123-4512',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false }
    ],
    amHours: '08:00 - 12:00',
    pmHours: '14:00 - 18:00'
  },
  {
    id: 13,
    name: '藤が丘泌尿器科',
    address: '名古屋市名東区藤が丘141',
    lat: 35.1798,
    lng: 137.0136,
    departments: ['泌尿器科', '内科'],
    phone: '052-123-4513',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      null,
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false },
      null
    ],
    amHours: '09:00 - 12:30',
    pmHours: '14:30 - 17:30'
  },
  {
    id: 14,
    name: '中川ファミリー皮フ科',
    address: '名古屋市中川区高畑2-101',
    lat: 35.1520,
    lng: 136.8540,
    departments: ['皮膚科', '形成外科'],
    phone: '052-123-4514',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      null,
      { am: true, pm: true },
      { am: true, pm: true },
      null
    ],
    amHours: '09:30 - 12:30',
    pmHours: '14:30 - 18:30'
  },
  {
    id: 15,
    name: '名東メディカルセンター',
    address: '名古屋市名東区一社1-78',
    lat: 35.1830,
    lng: 136.9900,
    departments: ['内科', '眼科', '小児科', '耳鼻咽喉科'],
    phone: '052-123-4515',
    schedule: [
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: true },
      { am: true, pm: false }
    ],
    amHours: '08:30 - 12:30',
    pmHours: '14:00 - 19:00',
    note: '科により診療日が異なります'
  }
]
