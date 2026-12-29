/* ==========================================================================
   TRIP DATA — everything the page shows lives in this one file.
   --------------------------------------------------------------------------
   Every text that people read has two languages: { en: "...", zh: "..." }.
   Times use Malaysia time (+08:00).
   Where to change what:
     - schedule.programme  → our plan for 31 Dec – 1 Jan
     - villa.*             → address, rules, facilities, photos of the booked villa
     - places              → restaurants, marts, malls, sights, hospitals (distance + travel time)
     - routes              → measured travel times (see "How the travel times were measured")
   Do not put door codes or phone numbers here: this page is public.
   ========================================================================== */
window.TRIP = {
  updated: "2026-12-29",
  event: {
    title: { en: "FGA CYC Countdown 2026 | Melaka", zh: "FGA CYC 跨年 Countdown 2026｜Melaka" },
    dates: { en: "Thu 31 Dec 2026 – Fri 1 Jan 2027", zh: "2026 年 12 月 31 日（周四）至 2027 年 1 月 1 日（周五）" },
    checkIn: "2026-12-31T15:30:00+08:00",
    newYear: "2027-01-01T00:00:00+08:00",
    checkOut: "2027-01-01T12:00:00+08:00"
  },

  /* ------------------------------------------------------------------ villa */
  villa: {
    name: "Aoya Villa",
    listing: "Villa@20pax Private Swimming Pool with Jacuzzi/KTV",
    area: { en: "Cheng Setia, Melaka", zh: "马六甲 Cheng Setia" },
    address: "31, Jalan CS 9, 76450 Melaka",
    lat: 2.278869,
    lng: 102.205532,
    waze: "https://waze.com/ul/hw22svwzg3",
    airbnb: "https://www.airbnb.com/rooms/32632119",
    host: { en: "Hosted by Karen (Superhost). Message the host in the Airbnb app.", zh: "房东 Karen（Superhost）。请在 Airbnb 应用里联系房东。" },
    rating: { score: 4.9, reviews: 58 },
    pinNote: {
      en: "Follow the Waze pin even if the street name differs. The exact entrance is unconfirmed.",
      zh: "导航请以 Waze 定位为准。地图显示的路名可能不同，具体入口尚未确认。"
    },
    facts: [
      { icon: "🔑", k: { en: "Check-in", zh: "入住" }, v: { en: "From 3:00 pm", zh: "下午 3:00 起" } },
      { icon: "🚪", k: { en: "Check-out", zh: "退房" }, v: { en: "Before 12:00 noon", zh: "中午 12:00 前" } },
      { icon: "🛏️", k: { en: "Rooms", zh: "房间" }, v: { en: "8 bedrooms · 27 beds · 8 bathrooms", zh: "8 间睡房 · 27 张床 · 8 间浴室" } },
      { icon: "👥", k: { en: "Capacity", zh: "人数上限" }, v: { en: "Up to 40 people (host rule)", zh: "最多 40 人（房东规定）" } },
      { icon: "💰", k: { en: "Deposit", zh: "押金" }, v: { en: "RM500, refundable, paid at check-in", zh: "RM500，入住时付，可退还" } },
      { icon: "📶", k: { en: "Wi-Fi", zh: "Wi-Fi" }, v: { en: "100 Mbps", zh: "100 Mbps" } }
    ],
    facilities: [
      { icon: "🏊", t: { en: "Private pool", zh: "私人泳池" } },
      { icon: "♨️", t: { en: "Pool with jacuzzi", zh: "按摩浴缸泳池" } },
      { icon: "🎤", t: { en: "KTV lounge", zh: "KTV 休息室" } },
      { icon: "📽️", t: { en: "Meeting room + projector", zh: "会议室 + 投影机" } },
      { icon: "🎱", t: { en: "American pool table", zh: "美式桌球台" } },
      { icon: "🍖", t: { en: "BBQ area", zh: "BBQ 区" } },
      { icon: "🅿️", t: { en: "Free private parking", zh: "免费私人停车位" } },
      { icon: "🍳", t: { en: "Kitchen + fridge", zh: "厨房 + 冰箱" } },
      { icon: "❄️", t: { en: "Air-conditioning", zh: "冷气" } },
      { icon: "🧴", t: { en: "Towels and toiletries provided", zh: "提供毛巾和洗浴用品" } }
    ],
    rules: [
      { tone: "warn", t: { en: "Quiet hours 10 pm – 7 am", zh: "安静时间 晚上 10 点 – 早上 7 点" } },
      { tone: "warn", t: { en: "Swimming must end by 10 pm", zh: "游泳必须在晚上 10 点前结束" } },
      { tone: "warn", t: { en: "No food or drink in the KTV room or the bedrooms", zh: "KTV 房和睡房里不可以吃喝" } },
      { tone: "warn", t: { en: "No food, drink, shampoo or sanitary items at the pool", zh: "泳池区不可以带食物、饮料、洗发水和卫生用品" } },
      { tone: "warn", t: { en: "No smoking inside (including vaping). No pets", zh: "屋内不可抽烟（包括电子烟）。不可带宠物" } },
      { tone: "info", t: { en: "Anything against the house rules means the RM500 deposit is kept", zh: "违反房规，RM500 押金不会退还" } }
    ],
    heads: [
      {
        en: "Midnight is inside the quiet hours (10 pm – 7 am). Keep the countdown party low-volume, and ask the host what is allowed.",
        zh: "零点倒数落在安静时间（晚上 10 点–早上 7 点）里。请把声音放低，并先问房东可以怎么做。"
      },
      {
        en: "Airbnb lists no hot water and no smoke or carbon monoxide alarm. Ask the host about hot water before you arrive.",
        zh: "Airbnb 没有列出热水，也没有烟雾和一氧化碳警报器。出发前请先问房东有没有热水。"
      }
    ],
    toConfirm: [
      { en: "Exact gate / Google Maps pin (see the note under the address)", zh: "准确的大门位置 / Google 地图定位（见地址下面的提醒）" },
      { en: "Bed plan for all 8 bedrooms (Airbnb shows only 2 of them)", zh: "8 间睡房的床位安排（Airbnb 只写了 2 间）" },
      { en: "Is hot water available in the bathrooms?", zh: "浴室有没有热水？" },
      { en: "BBQ: are the grill, charcoal and tools provided?", zh: "BBQ：烤炉、炭和工具有没有提供？" },
      { en: "How check-in works (the host sends this privately)", zh: "怎么入住（房东会私下发给你）" }
    ],
    photos: [
      { url: "https://a0.muscache.com/im/pictures/ecd42c19-d7e0-4a00-bb27-5660651cee0b.jpg", cap: { en: "The villa and the pool", zh: "别墅和泳池" } },
      { url: "https://a0.muscache.com/im/pictures/ba5225ca-23df-4fb9-b6f6-9383df4598ec.jpg", cap: { en: "Meeting room with projector", zh: "会议室（有投影机）" } },
      { url: "https://a0.muscache.com/im/pictures/2ebbf01d-52a1-4d7e-a9d4-e46a2c8edcf0.jpg", cap: { en: "American pool table", zh: "美式桌球台" } },
      { url: "https://a0.muscache.com/im/pictures/2ec47038-1651-4db2-a122-452fd31b410e.jpg", cap: { en: "Bedroom", zh: "睡房" } },
      { url: "https://a0.muscache.com/im/pictures/8f04ea52-a75f-409a-ba76-5782c0c0dd0c.jpg", cap: { en: "BBQ", zh: "BBQ" } },
      { url: "https://a0.muscache.com/im/pictures/3636cfc3-b764-46d8-8e98-89025f19e698.jpg", cap: { en: "Bathroom", zh: "浴室" } },
      { url: "https://a0.muscache.com/im/pictures/00bc1b28-e0d6-4ab0-814f-ef6fd54bd310.jpg", cap: { en: "Bedroom", zh: "睡房" } },
      { url: "https://a0.muscache.com/im/pictures/a59d3761-38b1-4236-96dd-e755f8d80b1f.jpg", cap: { en: "The pool at night", zh: "夜晚的泳池" } }
    ]
  },

  /* ----------------------------------------------------------- getting there */
  origin: {
    name: { en: "Church (Jalan Kuchai Lama, Kuala Lumpur)", zh: "教会（吉隆坡 Jalan Kuchai Lama）" },
    mapsName: "Full Gospel Assembly Kuala Lumpur",
    lat: 3.0901447,
    lng: 101.6764605
  },

  /* ------------------------------------------------------------------ routes
     How the travel times were measured (1 Dec 2026, Google Maps, driving, by car):
       lo = the quickest "typically" time Google showed (a quiet time, e.g. 6 am)
       hi = the slowest "typically" time Google showed (evening, 6 pm)
       km = road distance of Google's best route.
     "Very busy" is NOT a Google number: it is hi x veryBusyFactor, our own allowance
     for New Year crowds. Change veryBusyFactor if you want a bigger or smaller buffer.
     Google's "typically" figures come from normal days, not from public-holiday jams. */
  veryBusyFactor: 1.5,
  routes: {
    kl:       { km: 126,  lo: 85, hi: 150, via: { en: "North–South Expressway (E2)", zh: "南北大道（E2）" } },
    cheng:    { km: 1.8,  lo: 6,  hi: 12,  to: { en: "Utama / Jalan Inang (Lotus's, KFC, McDonald's)", zh: "Utama / Jalan Inang（Lotus's、KFC、McDonald's）" } },
    kamogawa: { km: 1.1,  lo: 4,  hi: 4 },
    laila:    { km: 2.6,  lo: 8,  hi: 10 },
    fujiya:   { km: 2.4,  lo: 6,  hi: 8 },
    nsk:      { km: 6.5,  lo: 14, hi: 22 },
    kip:      { km: 8.9,  lo: 16, hi: 35 },
    aeon:     { km: 10.7, lo: 16, hi: 40 },
    klebang:  { km: 10.5, lo: 18, hi: 24 },
    old:      { km: 12.6, lo: 20, hi: 45, to: { en: "measured to Jonker Street; the old town is within about 1 km of it", zh: "量到 Jonker Street；老城区其他地方离它不到 1 公里" } },
    hosp:     { km: 13.4, lo: 20, hi: 28 }
  },
  /* Church <-> villa, Google "typically" range for each departure time (minutes) */
  klSlots: [
    { day: { en: "Thu 31 Dec", zh: "12 月 31 日（四）" }, time: "7:00 am", dir: "to", lo: 85, hi: 140 },
    { day: { en: "Thu 31 Dec", zh: "12 月 31 日（四）" }, time: "10:00 am", dir: "to", lo: 85, hi: 130 },
    { day: { en: "Thu 31 Dec", zh: "12 月 31 日（四）" }, time: "2:00 pm", dir: "to", lo: 85, hi: 140 },
    { day: { en: "Thu 31 Dec", zh: "12 月 31 日（四）" }, time: "6:00 pm", dir: "to", lo: 85, hi: 150 },
    { day: { en: "Fri 1 Jan", zh: "1 月 1 日（五）" }, time: "12:30 pm", dir: "back", lo: 85, hi: 120 },
    { day: { en: "Fri 1 Jan", zh: "1 月 1 日（五）" }, time: "3:00 pm", dir: "back", lo: 90, hi: 150 },
    { day: { en: "Fri 1 Jan", zh: "1 月 1 日（五）" }, time: "6:00 pm", dir: "back", lo: 85, hi: 150 }
  ],

  /* -------------------------------------------------------------- schedule
     Villa rules are shown separately from the group itinerary.
     "programme" is OUR plan (from Jeff, 29 Dec 2026). One line = one item:
       at / end = start and end time ("end" can be left out)
       go       = "villa" or the id of a place below: adds Google Maps and Waze buttons
     This page is public: no home addresses, door codes or phone numbers.
  */
  schedule: {
    fixed: [],
    breakfast: { en: "Please have breakfast on your own before we meet.", zh: "集合前，早餐各自解决。" },
    packing: [
      { en: "👕 Clothing", zh: "👕 衣物", items: { en: "Clothes for 2 days and 1 night, an extra change after swimming, underwear, pyjamas, a towel, slippers or sandals and a plastic bag for wet clothes.", zh: "2 天 1 夜换洗衣物、额外一套换洗衣服（玩水后更换）、内衣裤、睡衣、毛巾、拖鞋或凉鞋、装湿衣服的塑料袋。" } },
      { en: "🧴 Personal care", zh: "🧴 个人用品", items: { en: "Toothbrush, toothpaste, face wash, body wash, shampoo, sunscreen, personal medication if needed, tissues or wet wipes.", zh: "牙刷、牙膏、洗脸用品、沐浴露、洗发水、防晒霜、个人药物（如有）、卫生纸或湿纸巾。" } },
      { en: "📱 Essentials", zh: "📱 随身物品", items: { en: "Phone, charger, power bank, wallet or cash, water bottle, identity card (IC), umbrella or hat.", zh: "手机、充电器、充电宝、钱包或现金、水瓶、身份证（IC）、雨伞或帽子。" } },
      { en: "🥳 Most importantly", zh: "🥳 最重要", items: { en: "Bring your best mood, energy and enthusiasm! Get ready to play, go a little wild and make great memories together!", zh: "带上满满的好心情！带上你的活力和热情！准备好一起玩、一起疯、一起制造美好回忆！" } }
    ],
    programme: [
      { at: "2026-12-31T08:30:00+08:00", icon: "🙏", title: { en: "Meet at church and pray together", zh: "教会集合、祷告" }, note: { en: "", zh: "" } },
      { at: "2026-12-31T09:00:00+08:00", end: "2026-12-31T12:30:00+08:00", icon: "🚗", title: { en: "KL FGA CYC → Cheng, Melaka", zh: "出发 · KL FGA CYC → Cheng, Melaka" }, note: { en: "If traffic is light and we arrive early, we can stroll along Jonker Street. If traffic is heavy, go straight to the restaurant.", zh: "路况顺畅、提早抵达的话，可以到鸡场街走走。若塞车，直接前往餐厅。" } },
      { at: "2026-12-31T12:30:00+08:00", end: "2026-12-31T13:45:00+08:00", icon: "🍽️", go: "laiyan", title: { en: "Lunch · LaiYan Dining", zh: "午餐 · LaiYan Dining 来宴中餐厅" }, note: { en: "About 5 minutes from the villa.", zh: "距离民宿约 5 分钟。" } },
      { at: "2026-12-31T14:00:00+08:00", end: "2026-12-31T15:00:00+08:00", icon: "🛒", go: "nsk", title: { en: "Grocery shopping at NSK Melaka", zh: "NSK Melaka 采购" }, note: { en: "", zh: "" } },
      { at: "2026-12-31T15:30:00+08:00", end: "2026-12-31T16:00:00+08:00", icon: "🏡", go: "villa", title: { en: "Check in at Aoya Villa", zh: "Aoya Villa 入住" }, note: { en: "Assign rooms, unload the cars and start preparing ingredients for dinner.", zh: "分房、卸货，开始处理晚餐食材。" } },
      { at: "2026-12-31T16:00:00+08:00", end: "2026-12-31T18:00:00+08:00", icon: "🏊", title: { en: "Free time and dinner prep", zh: "自由活动、准备晚餐" }, note: { en: "Relax at the villa or go for a swim.", zh: "在民宿自由活动，也可以游泳。" } },
      { at: "2026-12-31T18:00:00+08:00", end: "2026-12-31T22:00:00+08:00", icon: "🍲", title: { en: "Steamboat dinner", zh: "火锅晚餐" }, note: { en: "Eat and chat, Q&A, looking back at 2026", zh: "边吃边聊、问答环节、2026 回顾" } },
      { at: "2026-12-31T22:00:00+08:00", end: "2026-12-31T23:30:00+08:00", icon: "💬", title: { en: "Sharing together", zh: "分享" }, note: { en: "What are you most grateful for in 2026?", zh: "2026 年，你最感恩的事是什么？" } },
      { at: "2026-12-31T23:45:00+08:00", end: "2027-01-01T00:15:00+08:00", icon: "✨", title: { en: "Sparklers and countdown to 2027", zh: "玩仙女棒，倒数迎接 2027" }, note: { en: "", zh: "" } },
      { at: "2027-01-01T09:20:00+08:00", end: "2027-01-01T09:45:00+08:00", icon: "🎶", title: { en: "Praise and worship", zh: "赞美敬拜" }, note: { en: "", zh: "" } },
      { at: "2027-01-01T09:45:00+08:00", end: "2027-01-01T10:45:00+08:00", icon: "🍳", title: { en: "Brunch", zh: "早午餐" }, note: { en: "Noodles with what is left of the steamboat, plus bread, eggs, sausages, luncheon meat and ham", zh: "火锅剩料煮面，配面包、鸡蛋、香肠、午餐肉、火腿" } },
      { at: "2027-01-01T10:45:00+08:00", end: "2027-01-01T11:45:00+08:00", icon: "🧹", title: { en: "Clean up, sort out the cars, take photos", zh: "清洁、分车、拍照" }, note: { en: "", zh: "" } },
      { at: "2027-01-01T11:45:00+08:00", end: "2027-01-01T12:00:00+08:00", icon: "👋", title: { en: "Check out", zh: "退房" }, note: { en: "", zh: "" } },
      { at: "2027-01-01T12:00:00+08:00", icon: "🧭", title: { en: "After check-out", zh: "退房之后" }, note: { en: "Stay on in Melaka if you like, or head home.", zh: "想在马六甲继续玩的可以继续，不要的可以回。" } }
    ]
  },

  /* --------------------------------------------------------------- places
     cat: food | fast | mart | mall | sight | medical
     rating = Google Maps star rating, reviews = number of Google reviews (1 Dec 2026)
     route = a key of "routes" above (its travel time is used for this place)
     gmaps = optional exact Google Maps link; if empty a search link is made. */
  categories: {
    food:    { icon: "🍽️", color: "#c4561a", name: { en: "Restaurants", zh: "餐厅" } },
    fast:    { icon: "🍗", color: "#d89a00", name: { en: "KFC · McDonald's", zh: "KFC · McDonald's" } },
    mart:    { icon: "🛒", color: "#1f8a56", name: { en: "Marts", zh: "超市" } },
    mall:    { icon: "🛍️", color: "#7b4bb7", name: { en: "Malls", zh: "商场" } },
    sight:   { icon: "🏛️", color: "#2b5fc2", name: { en: "Sights", zh: "景点" } },
    medical: { icon: "🏥", color: "#c0402c", name: { en: "Hospitals", zh: "医院" } }
  },
  places: [
    { id: "kamogawa", cat: "food", name: "Kamogawa Yakiniku Restaurant", kind: { en: "Japanese yakiniku", zh: "日本烧肉" }, lat: 2.2811788, lng: 102.2143333, rating: 4.8, reviews: 345, route: "kamogawa" },
    { id: "lailai", cat: "food", name: "Lai Lai Kopitiam", kind: { en: "Local café (kopitiam)", zh: "本地咖啡店" }, lat: 2.2725552, lng: 102.216655, rating: 4.7, reviews: 1815, route: "laila" },
    { id: "laiyan", waze: "https://waze.com/ul/hw22svvxv7", cat: "food", name: "LaiYan Dining 来宴中餐厅", kind: { en: "Chinese restaurant (few reviews so far)", zh: "中餐厅（评论还不多）" }, lat: 2.2723805, lng: 102.2167112, rating: 4.8, reviews: 21, route: "laila" },
    { id: "fujiya", cat: "food", name: "Fujiya Japanese Restaurant", kind: { en: "Japanese restaurant", zh: "日本料理" }, lat: 2.2702228, lng: 102.2172109, rating: 4.8, reviews: 1560, route: "fujiya" },
    { id: "hoekee", cat: "food", name: "Hoe Kee Chicken Rice 和记鸡饭", kind: { en: "Melaka chicken rice balls · old town", zh: "马六甲鸡饭粒 · 老城区" }, lat: 2.1953512, lng: 102.2482741, rating: 3.9, reviews: 1562, route: "old" },
    { id: "nancy", cat: "food", name: "Nancy's Kitchen", kind: { en: "Nyonya (Peranakan) food · old town", zh: "娘惹菜 · 老城区" }, lat: 2.1976164, lng: 102.2396235, rating: 3.9, reviews: 3048, route: "old" },
    { id: "kfc", cat: "fast", name: "KFC (Utama, Jalan Inang 3)", kind: { en: "Fried chicken", zh: "炸鸡" }, lat: 2.2815995, lng: 102.215817, rating: 3.7, reviews: 371, route: "cheng" },
    { id: "mcd", cat: "fast", name: "McDonald's Bandar Utama Cheng", kind: { en: "Burgers", zh: "汉堡" }, lat: 2.280591, lng: 102.215466, rating: 4.0, reviews: 1961, route: "cheng" },
    { id: "lotus", cat: "mart", name: "Lotus's Melaka Cheng", kind: { en: "Supermarket (closed 10 pm when we checked)", zh: "超市（查看时是晚上 10 点关门）" }, lat: 2.2813286, lng: 102.2162528, rating: 4.0, reviews: 5213, route: "cheng" },
    { id: "nsk", waze: "https://waze.com/ul/hw22sy7s2d", cat: "mart", name: "NSK Trade City (Melaka)", kind: { en: "Hypermarket (closed 10 pm when we checked)", zh: "大型超市（查看时是晚上 10 点关门）" }, lat: 2.2606118, lng: 102.2336931, rating: 4.1, reviews: 2878, route: "nsk" },
    { id: "kipmall", cat: "mall", name: "KIPMALL Melaka", kind: { en: "Shopping mall", zh: "购物商场" }, lat: 2.2340968, lng: 102.2500274, rating: 4.0, reviews: 4400, route: "kip" },
    { id: "aeon", cat: "mall", name: "AEON Mall Bandaraya Melaka", kind: { en: "Shopping mall", zh: "购物商场" }, lat: 2.2148518, lng: 102.2463583, rating: 4.3, reviews: 13728, route: "aeon" },
    { id: "dataran", cat: "mall", name: "Dataran Pahlawan Melaka Megamall", kind: { en: "Shopping mall · old town", zh: "购物商场 · 老城区" }, lat: 2.1899761, lng: 102.2504291, rating: 4.2, reviews: 15000, route: "old" },
    { id: "jonker", cat: "sight", name: "Jonker Street Night Market", kind: { en: "Street food, shops and the old-town walk", zh: "街头小吃、商店和老城区散步" }, lat: 2.1951657, lng: 102.2481536, rating: 4.3, reviews: 32056, route: "old" },
    { id: "dutch", cat: "sight", name: "Dutch Square (Red Square)", kind: { en: "Red Dutch buildings, Stadthuys", zh: "红屋广场（荷兰红屋）" }, lat: 2.1943663, lng: 102.2489861, rating: 4.5, reviews: 4479, route: "old" },
    { id: "famosa", cat: "sight", name: "A Famosa", kind: { en: "Old Portuguese fort gate", zh: "葡萄牙古城门" }, lat: 2.1918016, lng: 102.2503678, rating: 4.4, reviews: 19850, route: "old" },
    { id: "taming", cat: "sight", name: "Menara Taming Sari", kind: { en: "Revolving tower with city views", zh: "旋转观景塔" }, lat: 2.1909232, lng: 102.2469033, rating: 4.4, reviews: 24349, route: "old" },
    { id: "cruise", cat: "sight", name: "Melaka River Cruise (Jeti Quayside)", kind: { en: "River boat ride", zh: "马六甲河游船" }, lat: 2.1927796, lng: 102.2470267, rating: 4.3, reviews: 8888, route: "old" },
    { id: "klebang", cat: "sight", name: "Klebang Beach", kind: { en: "Beach and sunset", zh: "海滩和日落" }, lat: 2.2163849, lng: 102.1925005, rating: 4.1, reviews: 5809, route: "klebang" },
    { id: "oriental", cat: "medical", name: "Oriental Melaka Straits Medical Centre", kind: { en: "Private hospital", zh: "私人医院" }, lat: 2.207952, lng: 102.2139537, rating: 4.5, reviews: 1924, route: "hosp" },
    { id: "hospmelaka", cat: "medical", name: "Melaka Hospital (Hospital Melaka)", kind: { en: "Government hospital · open 24 hours · travel time not measured", zh: "政府医院 · 24 小时 · 没有量车程" }, lat: 2.2172348, lng: 102.261335, rating: 2.8, reviews: 824 }
  ],
  emergency: { number: "999", note: { en: "Malaysia emergency number (police, ambulance, fire). From a mobile phone 112 also works.", zh: "马来西亚紧急电话（警察、救护车、消防）。手机也可以打 112。" } }
};
