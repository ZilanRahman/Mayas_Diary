window.MAYA_DATA = {
  worldWidth: 1600,
  worldHeight: 1080,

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
    { id: "park", x1: 520, y1: 300, x2: 1080, y2: 720, name: { bn: "⛲ সোনালি পার্ক", en: "⛲ Golden Park" } },
    { id: "home", x1: 0, y1: 0, x2: 520, y2: 460, name: { bn: "🏡 মায়ার বাড়ি", en: "🏡 Maya's Villa" } },
    { id: "gold_street", x1: 520, y1: 0, x2: 1120, y2: 320, name: { bn: "💛 গোল্ড স্ট্রিট", en: "💛 Gold Street" } },
    { id: "fashion_street", x1: 1080, y1: 0, x2: 1600, y2: 460, name: { bn: "🛍️ ফ্যাশন শপ এলাকা", en: "🛍️ Boutique Plaza" } },
    { id: "cafe_zone", x1: 0, y1: 460, x2: 520, y2: 1080, name: { bn: "☕ বন্ধুদের ক্যাফে", en: "☕ Friends Café" } },
    { id: "lakeside", x1: 520, y1: 720, x2: 1600, y2: 1080, name: { bn: "🏖️ সানসেট লেকসাইড", en: "🏖️ Sunset Lakeside" } }
  ],

  buildings: [
    {
      id: "maya_house",
      type: "wardrobe",
      x: 110,
      y: 110,
      w: 220,
      h: 160,
      doorX: 220,
      doorY: 280,
      roofColor: "#ec4899",
      wallColor: "#fff1f2",
      trimColor: "#f59e0b",
      icon: "🏡",
      name: { bn: "মায়ার বাড়ি", en: "Maya's Villa" },
      actionText: { bn: "আলমারি ও সাজগোজ খুলো", en: "Open Wardrobe" }
    },
    {
      id: "gold_palace",
      type: "shop",
      shopId: "gold_shop",
      x: 680,
      y: 80,
      w: 250,
      h: 165,
      doorX: 805,
      doorY: 255,
      roofColor: "#d97706",
      wallColor: "#fffbeb",
      trimColor: "#fbbf24",
      icon: "💛",
      name: { bn: "মায়ার গোল্ড প্যালেস", en: "Maya's Gold Palace" },
      actionText: { bn: "সোনার দোকানে ঢুকো", en: "Enter Gold Shop" }
    },
    {
      id: "fashion_boutique",
      type: "shop",
      shopId: "fashion_shop",
      x: 1180,
      y: 110,
      w: 245,
      h: 165,
      doorX: 1302,
      doorY: 285,
      roofColor: "#8b5cf6",
      wallColor: "#faf5ff",
      trimColor: "#f472b6",
      icon: "👗",
      name: { bn: "সাকুরা ফ্যাশন বুটিক", en: "Sakura Fashion Boutique" },
      actionText: { bn: "ফ্যাশন দোকানে ঢুকো", en: "Enter Fashion Shop" }
    },
    {
      id: "friends_cafe",
      type: "shop",
      shopId: "cafe_shop",
      x: 130,
      y: 590,
      w: 230,
      h: 160,
      doorX: 245,
      doorY: 760,
      roofColor: "#0ea5e9",
      wallColor: "#f0f9ff",
      trimColor: "#fb923c",
      icon: "☕",
      name: { bn: "হ্যাপি ফ্রেন্ডস ক্যাফে", en: "Happy Friends Café" },
      actionText: { bn: "ক্যাফে ও চশমা শপে ঢুকো", en: "Enter Café & Shades" }
    }
  ],

  photoSpots: [
    {
      id: "fountain_spot",
      x: 800,
      y: 515,
      icon: "⛲",
      name: { bn: "সোনালি ফোয়ারা", en: "Golden Fountain" },
      note: { bn: "সোনালি ফোয়ারার সামনে বন্ধুদের সাথে দারুণ সময়!", en: "Sparkling afternoon by the Golden Fountain!" }
    },
    {
      id: "lake_pier",
      x: 1160,
      y: 865,
      icon: "🏖️",
      name: { bn: "লেকসাইড পিয়ার", en: "Lakeside Pier" },
      note: { bn: "লেকের ধারে মিষ্টি বাতাস আর গোল্ডেন সানসেট!", en: "Breezy golden sunset walk on the Lakeside Pier!" }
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
      homeX: 740,
      homeY: 560,
      questReward: 140,
      greetings: {
        bn: [
          "হ্যালো মায়া! পার্কের চারপাশে সোনার কয়েন চিকচিক করছে, চলো কুড়িয়ে নিই!",
          "আজকে তো তোমাকে একদম পরী লাগছে! চলো গোল্ড প্যালেস ঘুরে আসি!"
        ],
        en: [
          "Hey Maya! Gold coins are sparkling around the park—let's grab them!",
          "You look gorgeous today! Let's walk over to the Gold Palace!"
        ]
      },
      questText: {
        bn: "পার্কের পাশে পড়ে থাকা সোনার কয়েন কুড়িয়ে নাও! (+১৪০ 🪙 বোনাস)",
        en: "Collect sparkling coins in the Society! (+140 🪙 Bonus)"
      }
    },
    {
      id: "nabila",
      name: { bn: "নাবিলা", en: "Nabila" },
      role: { bn: "গোল্ড বাডি", en: "Gold Buddy" },
      avatarEmoji: "👩🏽",
      dressColor: "#f59e0b",
      hairColor: "#3f2018",
      homeX: 900,
      homeY: 285,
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
      homeX: 1210,
      homeY: 325,
      questReward: 160,
      greetings: {
        bn: [
          "শপিং টাইম মায়া! সাকুরা বুটিকের নতুন ড্রেস আর ব্যাগ দারুণ!",
          "আমার সাথে শপিং করলে মন এমনিতেই ভালো হয়ে যায়!"
        ],
        en: [
          "Shopping time Maya! Sakura Boutique has gorgeous new dresses & bags!",
          "Walking around the shops with you is the best!"
        ]
      },
      questText: {
        bn: "ফ্যাশন বুটিক বা ক্যাফে থেকে যেকোনো জিনিস শপিং করো! (+১৬০ 🪙)",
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
      homeX: 390,
      homeY: 790,
      questReward: 150,
      greetings: {
        bn: [
          "লেকসাইড বা ফোয়ারার সামনে চলো না—একসাথে দারুণ একটা ছবি তুলি!",
          "হ্যাপি ফ্রেন্ডস ক্যাফের ক্যারামেল লাতে খেয়েছো? খেলে দৌড়ে ঘুরতে পারবে!"
        ],
        en: [
          "Let's head to the Fountain or Lakeside Pier and snap a photo together!",
          "Have you tried the Golden Caramel Latte at the Café?"
        ]
      },
      questText: {
        bn: "ফোয়ারা বা লেকসাইড পিয়ারে গিয়ে ডায়েরির জন্য একটি ছবি তোলো! (+১৫০ 🪙)",
        en: "Snap a Diary Photo at the Fountain or Lakeside Pier! (+150 🪙)"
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
