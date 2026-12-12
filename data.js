window.MAYA_DATA = {
  worldWidth: 3400,
  worldHeight: 2200,

  i18n: {
    bn: {
      hudTitle: "মায়ার ৩ডি গোল্ডেন সোসাইটি",
      goldLabel: "সোনা",
      styleLabel: "স্টাইল",
      questLabel: "মিশন",
      cycleBtn: "সাইকেল",
      camBtn: "ভিউ",
      wardrobeBtn: "সাজগোজ",
      diaryBtn: "ডায়েরি",
      liveLookNote: "লাইভ লুক প্রিভিউ ✨",
      wardrobeEyebrow: "মায়ার আলমারি ও সোনার ভল্ট",
      wardrobeTitle: "👗 মায়ার সাজগোজ ও সোনার কালেকশন",
      diaryEyebrow: "মায়ার ডায়েরি",
      diaryTitle: "📖 সোসাইটির স্মৃতি, ছবি ও ব্যাজ",
      resetBtn: "নতুন করে শুরু",
      badgesTitle: "অর্জন করা ব্যাজ 🏆",
      photosTitle: "তোলা ছবি ও স্মৃতির পাতা 📸",
      controlsHint: "হাঁটতে WASD / Arrow Keys বা ক্লিক করো • সাইকেল চালাতে B চাপো • ক্যামেরা ঘোরাতে ড্র্যাগ ও জুম করো • E চেপে কথা বলো বা দোকানে ঢুকো"
    },
    en: {
      hudTitle: "Maya's 3D Golden Society",
      goldLabel: "Gold",
      styleLabel: "Style",
      questLabel: "Mission",
      cycleBtn: "Cycle",
      camBtn: "View",
      wardrobeBtn: "Wardrobe",
      diaryBtn: "Diary",
      liveLookNote: "Live Look Preview ✨",
      wardrobeEyebrow: "Maya's Wardrobe & Gold Vault",
      wardrobeTitle: "👗 Maya's Outfits & Gold Treasures",
      diaryEyebrow: "Maya's Diary",
      diaryTitle: "📖 Society Memories, Photos & Badges",
      resetBtn: "Reset Game",
      badgesTitle: "Earned Badges 🏆",
      photosTitle: "Saved Memory Photos 📸",
      controlsHint: "Walk with WASD / Arrow Keys or Click ground • Press B to ride bicycle • Drag to orbit 3D camera • Press E to talk or enter shops"
    }
  },

  zones: [
    { id: "park", x1: 1220, y1: 760, x2: 2200, y2: 1240, name: { bn: "⛲ গ্র্যান্ড সোনালি পার্ক", en: "⛲ Grand Golden Park" } },
    { id: "north_res", x1: 0, y1: 0, x2: 3400, y2: 360, name: { bn: "🏘️ নর্থ রেসিডেন্সিয়াল এলাকা", en: "🏘️ North Residential Block" } },
    { id: "school_zone", x1: 0, y1: 360, x2: 1200, y2: 760, name: { bn: "🏫 স্কুল ও মায়ার বাড়ি এলাকা", en: "🏫 School & Villa District" } },
    { id: "gold_street", x1: 1200, y1: 360, x2: 2220, y2: 760, name: { bn: "💛 গোল্ড ও ফ্যাশন স্ট্রিট", en: "💛 Gold & Fashion Street" } },
    { id: "college_zone", x1: 2220, y1: 360, x2: 3400, y2: 760, name: { bn: "🎓 কলেজ ক্যাম্পাস এলাকা", en: "🎓 College Campus District" } },
    { id: "cafe_zone", x1: 0, y1: 760, x2: 1220, y2: 1280, name: { bn: "☕ ক্যাফে ও পশ্চিম আবাসিক এলাকা", en: "☕ Café & West Homes" } },
    { id: "hospital_mall", x1: 2200, y1: 760, x2: 3400, y2: 1280, name: { bn: "🏥 হাসপাতাল, রয়েল মল ও চেরি পার্ক", en: "🏥 Hospital, Mall & Sakura" } },
    { id: "south_res", x1: 0, y1: 1280, x2: 3400, y2: 1680, name: { bn: "🏡 সাউথ ভিলা অ্যাভিনিউ", en: "🏡 South Villa Avenue" } },
    { id: "lakeside", x1: 0, y1: 1680, x2: 3400, y2: 2200, name: { bn: "🏖️ বিশাল সানসেট লেকসাইড", en: "🏖️ Grand Sunset Lakeside" } }
  ],

  buildings: [
    // Maya's Villa & Core Shops
    {
      id: "maya_house",
      type: "wardrobe",
      x: 75, y: 475, w: 230, h: 165, doorX: 190, doorY: 655,
      roofColor: "#ec4899", wallColor: "#fff1f2", trimColor: "#f59e0b",
      icon: "🏡",
      name: { bn: "মায়ার বাড়ি", en: "Maya's Villa" },
      actionText: { bn: "আলমারি ও সাজগোজ খুলো", en: "Open Wardrobe" }
    },
    {
      id: "gold_palace",
      type: "shop",
      shopId: "gold_shop",
      x: 1280, y: 465, w: 280, h: 180, doorX: 1420, doorY: 660,
      roofColor: "#d97706", wallColor: "#fffbeb", trimColor: "#fbbf24",
      icon: "💛",
      name: { bn: "মায়ার গোল্ড প্যালেস", en: "Maya's Gold Palace" },
      actionText: { bn: "সোনার দোকানে ঢুকো", en: "Enter Gold Shop" }
    },
    {
      id: "fashion_boutique",
      type: "shop",
      shopId: "fashion_shop",
      x: 1835, y: 470, w: 270, h: 175, doorX: 1970, doorY: 660,
      roofColor: "#8b5cf6", wallColor: "#faf5ff", trimColor: "#f472b6",
      icon: "👗",
      name: { bn: "সাকুরা ফ্যাশন বুটিক", en: "Sakura Fashion Boutique" },
      actionText: { bn: "ফ্যাশন দোকানে ঢুকো", en: "Enter Fashion Shop" }
    },
    {
      id: "friends_cafe",
      type: "shop",
      shopId: "cafe_shop",
      x: 75, y: 920, w: 230, h: 165, doorX: 190, doorY: 1100,
      roofColor: "#0ea5e9", wallColor: "#f0f9ff", trimColor: "#fb923c",
      icon: "☕",
      name: { bn: "হ্যাপি ফ্রেন্ডস ক্যাফে", en: "Happy Friends Café" },
      actionText: { bn: "ক্যাফে ও চশমা শপে ঢুকো", en: "Enter Café & Shades" }
    },
    {
      id: "royal_mall",
      type: "shop",
      shopId: "royal_shop",
      x: 2350, y: 910, w: 260, h: 175, doorX: 2480, doorY: 1100,
      roofColor: "#be185d", wallColor: "#fff1f2", trimColor: "#fbbf24",
      icon: "💎",
      name: { bn: "রয়েল লাক্সারি মল", en: "Royal Luxury Mall" },
      actionText: { bn: "রয়েল মলে ঢুকো", en: "Enter Royal Mall" }
    },

    // School, College & Hospital
    {
      id: "maya_school",
      type: "civic",
      civicKind: "school",
      x: 500, y: 455, w: 320, h: 190, doorX: 660, doorY: 660,
      roofColor: "#ea580c", wallColor: "#fff7ed", trimColor: "#facc15",
      icon: "🏫",
      name: { bn: "মায়া মডেল স্কুল", en: "Maya Model School" },
      actionText: { bn: "স্কুলে ঢুকো 🏫", en: "Visit School 🏫" }
    },
    {
      id: "city_college",
      type: "civic",
      civicKind: "college",
      x: 2410, y: 450, w: 340, h: 195, doorX: 2580, doorY: 660,
      roofColor: "#1d4ed8", wallColor: "#eff6ff", trimColor: "#60a5fa",
      icon: "🎓",
      name: { bn: "গোল্ডেন সিটি কলেজ", en: "Golden City College" },
      actionText: { bn: "কলেজ ক্যাম্পাসে যাও 🎓", en: "Visit College 🎓" }
    },
    {
      id: "city_hospital",
      type: "civic",
      civicKind: "hospital",
      x: 2655, y: 900, w: 270, h: 185, doorX: 2790, doorY: 1100,
      roofColor: "#dc2626", wallColor: "#ffffff", trimColor: "#f87171",
      icon: "🏥",
      name: { bn: "সানশাইন সিটি হাসপাতাল", en: "Sunshine City Hospital" },
      actionText: { bn: "হাসপাতালে ঢুকো 🏥", en: "Visit Hospital 🏥" }
    },

    // 20 Residential Houses across the Society
    { id: "house_1", type: "house", x: 460, y: 80, w: 175, h: 140, doorX: 547, doorY: 235, roofColor: "#f43f5e", wallColor: "#fff1f2", trimColor: "#fda4af", icon: "🏠", name: { bn: "রোজ ভিলা", en: "Rose Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_2", type: "house", x: 675, y: 80, w: 175, h: 140, doorX: 762, doorY: 235, roofColor: "#0ea5e9", wallColor: "#f0f9ff", trimColor: "#7dd3fc", icon: "🏠", name: { bn: "নীল কুটির", en: "Blue Cottage" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_3", type: "house", x: 890, y: 80, w: 175, h: 140, doorX: 977, doorY: 235, roofColor: "#f59e0b", wallColor: "#fffbeb", trimColor: "#fcd34d", icon: "🏠", name: { bn: "সোনালি বাড়ি", en: "Sunny House" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_4", type: "house", x: 1235, y: 80, w: 175, h: 140, doorX: 1322, doorY: 235, roofColor: "#10b981", wallColor: "#ecfdf5", trimColor: "#6ee7b7", icon: "🏠", name: { bn: "সবুজ ছায়া", en: "Green Haven" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_5", type: "house", x: 1445, y: 80, w: 175, h: 140, doorX: 1532, doorY: 235, roofColor: "#8b5cf6", wallColor: "#f5f3ff", trimColor: "#c4b5fd", icon: "🏠", name: { bn: "ল্যাভেন্ডার হোম", en: "Lavender Home" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_6", type: "house", x: 1775, y: 80, w: 175, h: 140, doorX: 1862, doorY: 235, roofColor: "#ec4899", wallColor: "#fdf2f8", trimColor: "#f9a8d4", icon: "🏠", name: { bn: "পিঙ্ক প্যালেস", en: "Pink Nest" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_7", type: "house", x: 1985, y: 80, w: 175, h: 140, doorX: 2072, doorY: 235, roofColor: "#06b6d4", wallColor: "#ecfeff", trimColor: "#67e8f9", icon: "🏠", name: { bn: "আকাশ ভিলা", en: "Sky Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_8", type: "house", x: 2335, y: 80, w: 175, h: 140, doorX: 2422, doorY: 235, roofColor: "#f97316", wallColor: "#fff7ed", trimColor: "#fdba74", icon: "🏠", name: { bn: "অরেঞ্জ কটেজ", en: "Peach Cottage" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_9", type: "house", x: 2540, y: 80, w: 175, h: 140, doorX: 2627, doorY: 235, roofColor: "#6366f1", wallColor: "#eef2ff", trimColor: "#a5b4fc", icon: "🏠", name: { bn: "তারা নিবাস", en: "Starlight Home" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_10", type: "house", x: 2745, y: 80, w: 175, h: 140, doorX: 2832, doorY: 235, roofColor: "#14b8a6", wallColor: "#f0fdfa", trimColor: "#5eead4", icon: "🏠", name: { bn: "মুক্তা বাড়ি", en: "Pearl House" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_11", type: "house", x: 880, y: 495, w: 185, h: 145, doorX: 972, doorY: 655, roofColor: "#e11d48", wallColor: "#fff1f2", trimColor: "#fda4af", icon: "🏠", name: { bn: "টিউলিপ ভিলা", en: "Tulip Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_12", type: "house", x: 3090, y: 495, w: 190, h: 145, doorX: 3185, doorY: 655, roofColor: "#7c3aed", wallColor: "#f5f3ff", trimColor: "#c4b5fd", icon: "🏠", name: { bn: "অর্কিড হাউস", en: "Orchid House" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_13", type: "house", x: 470, y: 940, w: 185, h: 145, doorX: 562, doorY: 1100, roofColor: "#0284c7", wallColor: "#f0f9ff", trimColor: "#7dd3fc", icon: "🏠", name: { bn: "প্রীতি ভবন", en: "Preeti Home" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_14", type: "house", x: 780, y: 940, w: 185, h: 145, doorX: 872, doorY: 1100, roofColor: "#d97706", wallColor: "#fffbeb", trimColor: "#fcd34d", icon: "🏠", name: { bn: "হানি কটেজ", en: "Honey Cottage" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_15", type: "house", x: 90, y: 1365, w: 185, h: 145, doorX: 182, doorY: 1525, roofColor: "#ec4899", wallColor: "#fdf2f8", trimColor: "#f9a8d4", icon: "🏠", name: { bn: "বেলী কুটির", en: "Lily Cottage" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_16", type: "house", x: 470, y: 1365, w: 185, h: 145, doorX: 562, doorY: 1525, roofColor: "#059669", wallColor: "#ecfdf5", trimColor: "#6ee7b7", icon: "🏠", name: { bn: "শ্যামলী নিবাস", en: "Emerald Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_17", type: "house", x: 780, y: 1365, w: 185, h: 145, doorX: 872, doorY: 1525, roofColor: "#9333ea", wallColor: "#faf5ff", trimColor: "#d8b4fe", icon: "🏠", name: { bn: "স্বপ্নপুরী", en: "Dream House" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_18", type: "house", x: 1330, y: 1365, w: 190, h: 145, doorX: 1425, doorY: 1525, roofColor: "#2563eb", wallColor: "#eff6ff", trimColor: "#93c5fd", icon: "🏠", name: { bn: "লেকভিউ বাড়ি", en: "Lakeview Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_19", type: "house", x: 1880, y: 1365, w: 190, h: 145, doorX: 1975, doorY: 1525, roofColor: "#db2777", wallColor: "#fdf2f8", trimColor: "#f472b6", icon: "🏠", name: { bn: "সাকুরা হোম", en: "Sakura Villa" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } },
    { id: "house_20", type: "house", x: 2450, y: 1365, w: 195, h: 145, doorX: 2547, doorY: 1525, roofColor: "#ca8a04", wallColor: "#fefce8", trimColor: "#fde047", icon: "🏠", name: { bn: "গোল্ডেন ম্যানর", en: "Golden Manor" }, actionText: { bn: "বাড়িতে নক করো", en: "Knock on Door" } }
  ],

  photoSpots: [
    {
      id: "fountain_spot",
      x: 1700,
      y: 1050,
      icon: "⛲",
      name: { bn: "গ্র্যান্ড সোনালি ফোয়ারা", en: "Grand Golden Fountain" },
      note: { bn: "বিশাল সোনালি ফোয়ারার সামনে দারুণ বিকেল!", en: "Sparkling afternoon by the Grand Golden Fountain!" }
    },
    {
      id: "sakura_spot",
      x: 3180,
      y: 1020,
      icon: "🌸",
      name: { bn: "চেরি ব্লসম গার্ডেন", en: "Cherry Blossom Garden" },
      note: { bn: "গোলাপি চেরি ফুলের নিচে মিষ্টি স্মৃতি!", en: "Dreamy photos under pink cherry blossoms!" }
    },
    {
      id: "lake_pier",
      x: 1700,
      y: 1790,
      icon: "🏖️",
      name: { bn: "গ্র্যান্ড লেকসাইড পিয়ার", en: "Grand Lakeside Pier" },
      note: { bn: "বিশাল লেকের ধারে সাইকেল রাইড ও সানসেট!", en: "Breezy golden sunset & cycle ride by the Lake!" }
    }
  ],

  shops: {
    gold_shop: {
      badge: { bn: "২৪ ক্যারেট সোনার শোরুম", en: "24K Luxury Showroom" },
      title: { bn: "💛 মায়ার গোল্ড প্যালেস", en: "💛 Maya's Gold Palace" },
      greeting: {
        bn: "\"স্বাগতম মায়া! আজ তোমার জন্য খাঁটি ২৪ ক্যারেট সোনার গহনা সাজিয়ে রেখেছি।\"",
        en: "\"Welcome Maya! Look at these gleaming 24K gold treasures waiting for you!\""
      },
      categories: ["jewelry"]
    },
    fashion_shop: {
      badge: { bn: "ট্রেন্ডি ফ্যাশন ও ব্যাগ", en: "Chic Dresses & Bags" },
      title: { bn: "👗 সাকুরা ফ্যাশন বুটিক", en: "👗 Sakura Fashion Boutique" },
      greeting: {
        bn: "\"হাই মায়া! নতুন শাড়ি, গাউন আর ডিজাইনার হ্যান্ডব্যাগ এসেছে—ট্রাই করে দেখো!\"",
        en: "\"Hi Maya! Fresh dresses, sarees, and designer bags just arrived!\""
      },
      categories: ["outfit", "bag"]
    },
    cafe_shop: {
      badge: { bn: "ক্যাফে ও স্টাইল স্টোর", en: "Café & Lifestyle" },
      title: { bn: "☕ হ্যাপি ফ্রেন্ডস ক্যাফে", en: "☕ Happy Friends Café" },
      greeting: {
        bn: "\"চলো কফি খাও আর ঘোরার জন্য কিউট সানগ্লাস ও অ্যাক্সেসরিজ দেখে নাও!\"",
        en: "\"Grab a latte and check out our cute travel sunglasses & treats!\""
      },
      categories: ["glasses", "treat"]
    },
    royal_shop: {
      badge: { bn: "এক্সক্লুসিভ ভিআইপি শোরুম", en: "Exclusive VIP Showroom" },
      title: { bn: "💎 রয়েল লাক্সারি মল", en: "💎 Royal Luxury Mall" },
      greeting: {
        bn: "\"রয়েল মলে স্বাগতম মায়া! এখানে আছে স্পেশাল প্রিন্সেস গাউন ও ২৪ ক্যারেট রাজকীয় কালেকশন!\"",
        en: "\"Welcome to Royal Mall, Maya! Explore our exclusive VIP gowns & 24K treasures!\""
      },
      itemIds: ["outfit_royal", "rani_haar", "tiara_gold", "bag_gold_clutch", "outfit_emerald", "gold_choker"]
    }
  },

  items: [
    // Outfits
    {
      id: "outfit_pink",
      category: "outfit",
      slot: "outfit",
      emoji: "👗",
      price: 0,
      style: 10,
      rarity: "Classic",
      color: "#f472b6",
      accent: "#fbcfe8",
      name: { bn: "গোলাপি সামার ড্রেস", en: "Pink Summer Dress" },
      desc: { bn: "প্রতিদিন ঘোরার জন্য মিষ্টি ড্রেস।", en: "Sweet everyday dress for strolling around." }
    },
    {
      id: "outfit_jamdani",
      category: "outfit",
      slot: "outfit",
      emoji: "👘",
      price: 180,
      style: 20,
      rarity: "Heritage",
      color: "#be123c",
      accent: "#fbbf24",
      name: { bn: "সোনালি পাড় জামদানি", en: "Golden Jamdani Saree" },
      desc: { bn: "সোনালি পাড়ের লাল জামদানি শাড়ি!", en: "Crimson Jamdani with gleaming gold border!" }
    },
    {
      id: "outfit_paris",
      category: "outfit",
      slot: "outfit",
      emoji: "🧥",
      price: 260,
      style: 28,
      rarity: "Chic",
      color: "#8b5cf6",
      accent: "#fde68a",
      name: { bn: "ল্যাভেন্ডার পার্টি ড্রেস", en: "Lavender Chic Dress" },
      desc: { bn: "শপিং আর ক্যাফে ডেটের জন্য দারুণ লুক।", en: "Stylish lavender dress for café & mall hangs." }
    },
    {
      id: "outfit_royal",
      category: "outfit",
      slot: "outfit",
      emoji: "✨",
      price: 480,
      style: 45,
      rarity: "24K Luxury",
      color: "#d97706",
      accent: "#fef08a",
      name: { bn: "গোল্ডেন প্রিন্সেস গাউন", en: "Golden Princess Gown" },
      desc: { bn: "সোনালি ঝলমলে রাজকীয় গাউন!", en: "Shimmering golden ballgown made for Maya!" }
    },
    {
      id: "outfit_emerald",
      category: "outfit",
      slot: "outfit",
      emoji: "🦚",
      price: 420,
      style: 38,
      rarity: "VIP Silk",
      color: "#059669",
      accent: "#fde047",
      name: { bn: "এমেরাল্ড গোল্ড গাউন", en: "Emerald Gold Silk Gown" },
      desc: { bn: "সবুজ ও সোনার পাড়ের এলিগ্যান্ট গাউন।", en: "Rich emerald silk gown with 24K gold trim." }
    },

    // 24K Gold Jewelry
    {
      id: "jhumka_gold",
      category: "jewelry",
      slot: "earrings",
      emoji: "🪙",
      price: 110,
      style: 15,
      rarity: "22K Gold",
      name: { bn: "সোনার ঝুমকা দুল", en: "22K Gold Jhumka" },
      desc: { bn: "খাঁটি সোনার কারুকাজ করা ঝুমকা।", en: "Handcrafted traditional gold jhumka earrings." }
    },
    {
      id: "bangles_gold",
      category: "jewelry",
      slot: "bangles",
      emoji: "⭕",
      price: 150,
      style: 18,
      rarity: "22K Gold",
      name: { bn: "সোনার বালা ও চুড়ি", en: "Golden Bangles Set" },
      desc: { bn: "দুই হাতে ঝনঝনে সোনার চুড়ি।", en: "Stack of gleaming pure gold wrist bangles." }
    },
    {
      id: "necklace_gold",
      category: "jewelry",
      slot: "necklace",
      emoji: "📿",
      price: 220,
      style: 24,
      rarity: "24K Gold",
      name: { bn: "২৪ ক্যারেট সোনার হার", en: "24K Gold Necklace" },
      desc: { bn: "লকেটসহ ঝকঝকে সোনার নেকলেস।", en: "Radiant 24K gold pendant necklace." }
    },
    {
      id: "gold_choker",
      category: "jewelry",
      slot: "necklace",
      emoji: "💎",
      price: 340,
      style: 32,
      rarity: "24K VIP",
      name: { bn: "হীরা-সোনার চোকার হার", en: "Diamond Gold Choker" },
      desc: { bn: "হীরা বসানো রাজকীয় সোনার চোকার!", en: "Sparkling diamond-studded 24K gold choker!" }
    },
    {
      id: "rani_haar",
      category: "jewelry",
      slot: "necklace",
      emoji: "💛",
      price: 380,
      style: 36,
      rarity: "24K Royal",
      name: { bn: "রাজকীয় রানী হার", en: "Royal Gold Rani Haar" },
      desc: { bn: "স্তরে স্তরে সাজানো রানী হার!", en: "Layered heritage 24K gold necklace." }
    },
    {
      id: "tiara_gold",
      category: "jewelry",
      slot: "crown",
      emoji: "👑",
      price: 550,
      style: 50,
      rarity: "24K Crown",
      name: { bn: "সোনার কুইন টিয়ারা", en: "24K Gold Queen Tiara" },
      desc: { bn: "মায়ার সবচেয়ে প্রিয় সোনার মুকুট!", en: "Maya's ultimate sparkling 24K gold crown!" }
    },
    {
      id: "gold_hoops",
      category: "jewelry",
      slot: "earrings",
      emoji: "✨",
      price: 185,
      style: 20,
      rarity: "24K Gold",
      name: { bn: "গোল্ড স্টার ড্রপ দুল", en: "Gold Star Earrings" },
      desc: { bn: "তারার মতো ঝলমলে সোনার দুল।", en: "Shimmering gold star-drop earrings." }
    },

    // Bags
    {
      id: "bag_pink_gold",
      category: "bag",
      slot: "bag",
      emoji: "👜",
      price: 140,
      style: 16,
      rarity: "Boutique",
      name: { bn: "গোল্ড-চেইন পিঙ্ক ব্যাগ", en: "Gold-Chain Pink Bag" },
      desc: { bn: "সোনালি চেইন দেওয়া শপিং হ্যান্ডব্যাগ।", en: "Cute designer pink handbag with gold strap." }
    },
    {
      id: "bag_gold_clutch",
      category: "bag",
      slot: "bag",
      emoji: "👝",
      price: 310,
      style: 30,
      rarity: "24K Luxury",
      name: { bn: "গোল্ডেন লাক্সারি ক্লাচ", en: "Golden Luxury Clutch" },
      desc: { bn: "পার্টির জন্য ঝলমলে গোল্ডেন ব্যাগ।", en: "Dazzling metallic gold clutch bag." }
    },

    // Sunglasses & Treats
    {
      id: "sunglass_heart",
      category: "glasses",
      slot: "glasses",
      emoji: "🕶️",
      price: 120,
      style: 14,
      rarity: "Trendy",
      name: { bn: "হার্ট ফ্রেম সানগ্লাস", en: "Heart Sunglasses" },
      desc: { bn: "ছবি তোলার জন্য একদম কিউট চশমা!", en: "Playful heart sunglasses for society walks!" }
    },
    {
      id: "sunglass_gold",
      category: "glasses",
      slot: "glasses",
      emoji: "😎",
      price: 230,
      style: 24,
      rarity: "VIP",
      name: { bn: "গোল্ড অ্যাভিয়েটর চশমা", en: "Gold Aviator Shades" },
      desc: { bn: "সোনালি ফ্রেমের সুপারস্টার চশমা।", en: "Sleek gold-rimmed VIP shades." }
    },
    {
      id: "cafe_latte",
      category: "treat",
      slot: null,
      consumable: true,
      emoji: "🧋",
      price: 40,
      style: 5,
      rarity: "Sweet",
      name: { bn: "গোল্ডেন ক্যারামেল লাতে", en: "Golden Caramel Latte" },
      desc: { bn: "পান করলেই মায়ার হাঁটার স্পিড বাড়বে ও +৬০ সোনা বোনাস!", en: "Boosts Maya's walking speed & gives +60 Gold joy!" }
    }
  ],

  friends: [
    {
      id: "raisa",
      name: { bn: "রাইসা", en: "Raisa" },
      role: { bn: "বেস্ট ফ্রেন্ড", en: "Best Friend" },
      avatarEmoji: "👧🏽",
      dressColor: "#0ea5e9",
      hairColor: "#2c1921",
      homeX: 1560,
      homeY: 1030,
      questReward: 140,
      greetings: {
        bn: [
          "হ্যালো মায়া! বড় পার্কের চারপাশে সোনার কয়েন চিকচিক করছে, চলো সাইকেলে ঘুরে কুড়িয়ে নিই!",
          "আজকে তো তোমাকে একদম পরী লাগছে! চলো গোল্ড প্যালেস ঘুরে আসি!"
        ],
        en: [
          "Hey Maya! Gold coins are sparkling all across the Grand Park—let's grab them!",
          "You look gorgeous today! Let's ride over to the Gold Palace!"
        ]
      },
      questText: {
        bn: "পার্কের পাশে পড়ে থাকা ৫টি সোনার কয়েন কুড়িয়ে নাও! (+১৪০ 🪙 বোনাস)",
        en: "Collect 5 sparkling coins in the Society! (+140 🪙 Bonus)"
      }
    },
    {
      id: "nabila",
      name: { bn: "নাবিলা", en: "Nabila" },
      role: { bn: "গোল্ড বাডি", en: "Gold Buddy" },
      avatarEmoji: "👩🏽",
      dressColor: "#f59e0b",
      hairColor: "#3f2018",
      homeX: 1530,
      homeY: 685,
      questReward: 180,
      greetings: {
        bn: [
          "মায়া! গোল্ড প্যালেসে আজ নতুন ২৪ ক্যারেট রানী হার এসেছে, দেখেছো?",
          "সোনার গহনা পরলে তোমার স্টাইল স্কোর অনেক বেড়ে যায়!"
        ],
        en: [
          "Maya! The Gold Palace just got a new 24K Rani Haar!",
          "Wearing gold jewelry makes your Style shine so bright!"
        ]
      },
      questText: {
        bn: "গোল্ড প্যালেস থেকে যেকোনো একটি সোনার গহনা কিনে পরো! (+১৮০ 🪙)",
        en: "Buy and wear any Gold Jewelry from the Gold Palace! (+180 🪙)"
      }
    },
    {
      id: "tasnia",
      name: { bn: "তাসনিয়া", en: "Tasnia" },
      role: { bn: "শপিং পার্টনার", en: "Shopping Buddy" },
      avatarEmoji: "👱🏽‍♀️",
      dressColor: "#a855f7",
      hairColor: "#4a2511",
      homeX: 2070,
      homeY: 685,
      questReward: 160,
      greetings: {
        bn: [
          "শপিং টাইম মায়া! সাকুরা বুটিকের নতুন ড্রেস আর ব্যাগ দারুণ!",
          "দক্ষিণে রয়েল লাক্সারি মলও ঘুরে এসো, দারুণ কালেকশন!"
        ],
        en: [
          "Shopping time Maya! Sakura Boutique has gorgeous new dresses & bags!",
          "Have you visited Royal Luxury Mall down East Boulevard?"
        ]
      },
      questText: {
        bn: "ফ্যাশন বুটিক বা রয়েল মল থেকে যেকোনো জিনিস শপিং করো! (+১৬০ 🪙)",
        en: "Buy any outfit, bag, or shades from the boutiques! (+160 🪙)"
      }
    },
    {
      id: "mimi",
      name: { bn: "মিমি", en: "Mimi" },
      role: { bn: "ক্যাফে ও ফটো বাডি", en: "Café & Photo Buddy" },
      avatarEmoji: "🧑🏽‍🦱",
      dressColor: "#10b981",
      hairColor: "#1f1419",
      homeX: 280,
      homeY: 1110,
      questReward: 150,
      greetings: {
        bn: [
          "লেকসাইড বা ফোয়ারার সামনে চলো না—একসাথে দারুণ একটা ছবি তুলি!",
          "হ্যাপি ফ্রেন্ডস ক্যাফের ক্যারামেল লাতে খেয়েছো? খেলে স্পিড বেড়ে যাবে!"
        ],
        en: [
          "Let's head to the Fountain, Cherry Garden, or Lakeside Pier and snap a photo!",
          "Have you tried the Golden Caramel Latte at the Café?"
        ]
      },
      questText: {
        bn: "ফোয়ারা, চেরি গার্ডেন বা লেকসাইডে গিয়ে ডায়েরির জন্য ছবি তোলো! (+১৫০ 🪙)",
        en: "Snap a Diary Photo at any Photo Spot! (+150 🪙)"
      }
    },
    {
      id: "zara",
      name: { bn: "জারা", en: "Zara" },
      role: { bn: "ভিআইপি স্টাইলিস্ট", en: "VIP Stylist" },
      avatarEmoji: "👩🏻‍🎤",
      dressColor: "#ec4899",
      hairColor: "#4c1d95",
      homeX: 2580,
      homeY: 1115,
      questReward: 220,
      greetings: {
        bn: [
          "হাই মায়া! নতুন রয়েল লাক্সারি মল আর চেরি ব্লসম গার্ডেন কেমন লাগছে?",
          "তোমার গোলাপি সাইকেলে করে পুরো সোসাইটি ঘুরতে দারুণ লাগে তাই না?"
        ],
        en: [
          "Hey Maya! Loving the new Royal Luxury Mall and Cherry Blossom Garden?",
          "Cruising this big society on your pink cycle looks so fun!"
        ]
      },
      questText: {
        bn: "রয়েল লাক্সারি মল থেকে কোনো ভিআইপি আইটেম কিনো! (+২২০ 🪙)",
        en: "Shop any VIP item from Royal Luxury Mall! (+220 🪙)"
      }
    }
  ],

  badges: [
    { id: "b_friend", icon: "👯‍♀️", name: { bn: "বেস্ট ফ্রেন্ডস", en: "Besties Forever" }, desc: { bn: "যেকোনো বন্ধুর সাথে ঘুরতে বের হওয়া", en: "Invite a friend to hang out" } },
    { id: "b_gold_lover", icon: "💛", name: { bn: "সোনা পাগল মায়া", en: "Gold Lover" }, desc: { bn: "৩টি সোনার গহনা সংগ্রহ করা", en: "Collect 3 Gold Jewelry pieces" } },
    { id: "b_shopaholic", icon: "🛍️", name: { bn: "শপিং কুইন", en: "Shopping Queen" }, desc: { bn: "দোকান থেকে ৫টি আইটেম কেনা", en: "Own 5 boutique items" } },
    { id: "b_photo", icon: "📸", name: { bn: "ডায়েরি স্মৃতি", en: "Memory Keeper" }, desc: { bn: "সোসাইটিতে ২টি ছবি তোলা", en: "Snap 2 photos in the Society" } },
    { id: "b_24k_queen", icon: "👑", name: { bn: "২৪ ক্যারেট রানী", en: "24K Gold Queen" }, desc: { bn: "সোনার কুইন টিয়ারা কেনা", en: "Own the 24K Gold Queen Tiara" } }
  ]
};
