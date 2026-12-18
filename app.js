(() => {
  const STORAGE_KEY = "mayas_golden_society_v1";
  const D = window.MAYA_DATA;

  const defaultState = () => ({
    lang: "bn",
    gold: 300,
    totalGoldEarned: 300,
    coinsPickedCount: 0,
    owned: ["outfit_pink"],
    equipped: {
      outfit: "outfit_pink",
      earrings: null,
      necklace: null,
      bangles: null,
      crown: null,
      glasses: null,
      bag: null
    },
    companionId: null,
    activeFriendQuest: "raisa",
    questProgressCoins: 0,
    completedQuests: [],
    diary: [],
    unlockedBadges: []
  });

  let state = loadState();
  let currentShopId = null;
  let activePrompt = null;
  let activeHouseInfo = null;
  let currentZone = D.zones[0];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        equipped: { ...defaultState().equipped, ...(parsed.equipped || {}) }
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.bn || "";
  }

  function getStyleScore() {
    return state.owned.reduce((sum, id) => {
      const item = D.items.find((x) => x.id === id);
      return sum + (item ? item.style : 0);
    }, 0);
  }

  function showToast(msg) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function launchConfetti(count = 24) {
    const layer = document.getElementById("confetti-layer");
    const colors = ["#fbbf24", "#ec4899", "#f472b6", "#fde047", "#a855f7"];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = "-10px";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.35}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1650);
    }
  }

  function checkBadges() {
    const jewelryOwned = D.items.filter((i) => i.category === "jewelry" && state.owned.includes(i.id)).length;
    const rules = [
      ["b_friend", Boolean(state.companionId)],
      ["b_gold_lover", jewelryOwned >= 3],
      ["b_shopaholic", state.owned.length >= 5],
      ["b_photo", state.diary.length >= 2],
      ["b_24k_queen", state.owned.includes("tiara_gold")]
    ];
    for (const [id, ok] of rules) {
      if (ok && !state.unlockedBadges.includes(id)) {
        state.unlockedBadges.push(id);
        const b = D.badges.find((x) => x.id === id);
        if (b) {
          showToast(`🏆 ${state.lang === "bn" ? "নতুন ব্যাজ:" : "New Badge:"} ${t(b.name)}!`);
          launchConfetti(20);
        }
      }
    }
  }

  function applyLanguage() {
    const dict = D.i18n[state.lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.getElementById("hud-title").textContent = dict.hudTitle;
    document.getElementById("controls-hint").textContent = dict.controlsHint;
  }

  function renderHud() {
    document.getElementById("hud-gold").textContent = state.gold.toLocaleString();
    document.getElementById("hud-style").textContent = getStyleScore();
    document.getElementById("hud-zone").textContent = activeHouseInfo && activeHouseInfo.inside
      ? `📍 🏠 ${t(activeHouseInfo.name)} (${state.lang === "bn" ? "ভেতরে" : "Inside"})`
      : `📍 ${t(currentZone.name)}`;
    document.getElementById("mini-avatar-box").innerHTML = window.MayaAvatar.render(state.equipped);

    const compPill = document.getElementById("hud-companion");
    if (state.companionId) {
      const f = D.friends.find((x) => x.id === state.companionId);
      compPill.hidden = false;
      compPill.textContent = state.lang === "bn"
        ? `👯‍♀️ ${t(f.name)} সাথে আছে`
        : `👯‍♀️ With ${t(f.name)}`;
    } else {
      compPill.hidden = true;
    }

    const qHud = document.getElementById("hud-quest");
    if (state.activeFriendQuest) {
      const f = D.friends.find((x) => x.id === state.activeFriendQuest);
      if (f.id === "raisa") {
        qHud.textContent = state.lang === "bn"
          ? `কয়েন কুড়াও (${Math.min(5, state.questProgressCoins)}/5)`
          : `Pick Coins (${Math.min(5, state.questProgressCoins)}/5)`;
      } else {
        qHud.textContent = state.lang === "bn"
          ? `${t(f.name)}-এর মিশন`
          : `${t(f.name)}'s Mission`;
      }
    } else {
      qHud.textContent = state.lang === "bn" ? "ঘুরে বেড়াও ও শপিং করো ✨" : "Explore & Shop ✨";
    }
  }

  function renderHouseControls() {
    const bar = document.getElementById("house-controls");
    if (!bar) return;
    const dlgOpen = !document.getElementById("dialogue-box").hidden;
    if (!activeHouseInfo || dlgOpen) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const doorBtn = document.getElementById("btn-toggle-door");
    const winBtn = document.getElementById("btn-toggle-window");
    const doorLbl = document.getElementById("door-btn-label");
    const winLbl = document.getElementById("win-btn-label");

    doorBtn.classList.toggle("is-open", activeHouseInfo.doorOpen);
    winBtn.classList.toggle("is-open", activeHouseInfo.winOpen);

    doorLbl.textContent = activeHouseInfo.doorOpen
      ? (state.lang === "bn" ? "🚪 দরজা বন্ধ করো" : "🚪 Close Door")
      : (state.lang === "bn" ? "🚪 দরজা খুলো" : "🚪 Open Door");
    winLbl.textContent = activeHouseInfo.winOpen
      ? (state.lang === "bn" ? "🪟 জানালা বন্ধ করো" : "🪟 Close Windows")
      : (state.lang === "bn" ? "🪟 জানালা খুলো" : "🪟 Open Windows");
  }

  function renderPrompt() {
    renderHouseControls();
    const pill = document.getElementById("interact-pill");
    const label = document.getElementById("interact-label");
    if (!activePrompt || !document.getElementById("dialogue-box").hidden) {
      pill.hidden = true;
      return;
    }
    pill.hidden = false;
    if (activePrompt.kind === "building") {
      label.textContent = t(activePrompt.data.actionText);
    } else if (activePrompt.kind === "friend") {
      label.textContent = state.lang === "bn"
        ? `${t(activePrompt.data.name)}-এর সাথে কথা বলো`
        : `Talk to ${t(activePrompt.data.name)}`;
    } else if (activePrompt.kind === "photo") {
      label.textContent = state.lang === "bn"
        ? `${t(activePrompt.data.name)}-এ ছবি তোলো 📸`
        : `Snap Photo at ${t(activePrompt.data.name)} 📸`;
    } else if (activePrompt.kind === "cycle") {
      label.textContent = state.lang === "bn" ? "সাইকেলে চড়ো 🚲" : "Ride Bicycle 🚲";
    }
  }

  function completeFriendQuest(friendId) {
    if (state.completedQuests.includes(friendId)) return;
    const f = D.friends.find((x) => x.id === friendId);
    if (!f) return;
    state.completedQuests.push(friendId);
    state.gold += f.questReward;
    state.totalGoldEarned += f.questReward;
    if (state.activeFriendQuest === friendId) {
      const next = D.friends.find((x) => !state.completedQuests.includes(x.id));
      state.activeFriendQuest = next ? next.id : null;
    }
    window.MayaAudio.fanfare();
    launchConfetti(28);
    showToast(
      state.lang === "bn"
        ? `🎉 ${t(f.name)}-এর মিশন সম্পন্ন! +${f.questReward} সোনা!`
        : `🎉 ${t(f.name)}'s Mission Done! +${f.questReward} Gold!`
    );
    saveState();
    renderHud();
  }

  function openFriendDialogue(friend) {
    window.MayaWorld.setPaused(true);
    const box = document.getElementById("dialogue-box");
    box.hidden = false;
    renderPrompt();

    document.getElementById("dialogue-avatar").textContent = friend.avatarEmoji;
    document.getElementById("dialogue-speaker").textContent = t(friend.name);
    document.getElementById("dialogue-role").textContent = t(friend.role);

    const greets = friend.greetings[state.lang];
    const greetText = greets[Math.floor(Math.random() * greets.length)];
    const questDone = state.completedQuests.includes(friend.id);
    const bodyText = questDone
      ? greetText
      : `${greetText}\n\n🎯 ${t(friend.questText)}`;
    document.getElementById("dialogue-text").textContent = bodyText;

    const actions = document.getElementById("dialogue-actions");
    actions.innerHTML = "";

    // Hang out / Leave button
    const isCompanion = state.companionId === friend.id;
    const hangBtn = document.createElement("button");
    hangBtn.className = "dlg-btn gold";
    hangBtn.type = "button";
    hangBtn.textContent = isCompanion
      ? (state.lang === "bn" ? "👋 এখন আলাদা হই" : "👋 Stop Hanging Out")
      : (state.lang === "bn" ? "👯‍♀️ সাথে ঘুরতে চলো!" : "👯‍♀️ Walk With Me!");
    hangBtn.addEventListener("click", () => {
      state.companionId = isCompanion ? null : friend.id;
      if (!isCompanion) {
        window.MayaAudio.sparkle();
        showToast(state.lang === "bn" ? `💖 ${t(friend.name)} এখন তোমার সাথে ঘুরছে!` : `💖 ${t(friend.name)} is walking with you!`);
      }
      checkBadges();
      saveState();
      renderHud();
      closeDialogue();
    });
    actions.appendChild(hangBtn);

    // Activate Quest button if not done
    if (!questDone) {
      const qBtn = document.createElement("button");
      qBtn.className = "dlg-btn";
      qBtn.type = "button";
      qBtn.textContent = state.activeFriendQuest === friend.id
        ? (state.lang === "bn" ? "✓ মিশন চলছে" : "✓ Mission Active")
        : (state.lang === "bn" ? "🎯 মিশন নাও" : "🎯 Accept Mission");
      qBtn.addEventListener("click", () => {
        state.activeFriendQuest = friend.id;
        if (friend.id === "raisa" && state.questProgressCoins >= 5) {
          completeFriendQuest("raisa");
        } else {
          showToast(state.lang === "bn" ? `🎯 ${t(friend.name)}-এর মিশন শুরু হয়েছে!` : `🎯 Started ${t(friend.name)}'s mission!`);
        }
        saveState();
        renderHud();
        closeDialogue();
      });
      actions.appendChild(qBtn);
    }

    // Selfie with friend button
    const photoBtn = document.createElement("button");
    photoBtn.className = "dlg-btn";
    photoBtn.type = "button";
    photoBtn.textContent = state.lang === "bn" ? "📸 একসাথে সেলফি তোলো" : "📸 Snap Selfie";
    photoBtn.addEventListener("click", () => {
      saveDiaryPhoto({
        spotName: currentZone.name,
        note: {
          bn: `${t(friend.name)}-এর সাথে সোসাইটিতে দারুণ আড্ডা ও ঘোরাঘুরি!`,
          en: `Fun hangout around the Society with ${t(friend.name)}!`
        },
        friendName: friend.name
      });
      if (!state.completedQuests.includes("mimi") && friend.id === "mimi") {
        completeFriendQuest("mimi");
      }
      closeDialogue();
    });
    actions.appendChild(photoBtn);
  }

  function closeDialogue() {
    document.getElementById("dialogue-box").hidden = true;
    window.MayaWorld.setPaused(false);
    renderPrompt();
  }

  function saveDiaryPhoto({ spotName, note, friendName }) {
    const dateStr = new Date().toLocaleDateString(state.lang === "bn" ? "bn-BD" : "en-US", {
      month: "short",
      day: "numeric"
    });
    state.diary.push({
      spotName,
      note,
      friendName: friendName || (state.companionId ? D.friends.find((f) => f.id === state.companionId).name : null),
      outfitId: state.equipped.outfit,
      styleScore: getStyleScore(),
      date: dateStr
    });
    window.MayaAudio.camera();
    launchConfetti(22);
    showToast(state.lang === "bn" ? "📸 ডায়েরিতে ছবি সেভ হয়েছে!" : "📸 Photo saved to Maya's Diary!");
    checkBadges();
    saveState();
  }

  function openShop(shopId) {
    currentShopId = shopId;
    const shop = D.shops[shopId];
    if (!shop) return;
    window.MayaWorld.setPaused(true);

    document.getElementById("shop-badge").textContent = t(shop.badge);
    document.getElementById("shop-title").textContent = t(shop.title);
    document.getElementById("shop-greeting").textContent = t(shop.greeting);
    renderShopItems();
    document.getElementById("shop-modal").hidden = false;
  }

  function renderShopItems() {
    if (!currentShopId) return;
    const shop = D.shops[currentShopId];
    document.getElementById("shop-gold-display").textContent = state.gold.toLocaleString();
    document.getElementById("shop-maya-preview").innerHTML = window.MayaAvatar.render(state.equipped);

    const grid = document.getElementById("shop-items-grid");
    grid.innerHTML = "";
    const list = shop.itemIds
      ? D.items.filter((it) => shop.itemIds.includes(it.id))
      : D.items.filter((it) => shop.categories.includes(it.category));

    list.forEach((item) => {
      const owned = !item.consumable && state.owned.includes(item.id);
      const equipped = item.slot && state.equipped[item.slot] === item.id;
      const isGold = item.category === "jewelry" || item.rarity.includes("24K");

      const card = document.createElement("article");
      card.className = `item-card ${isGold ? "is-gold" : ""} ${equipped ? "is-equipped" : ""}`;
      card.innerHTML = `
        <div class="item-top">
          <div class="item-icon">${item.emoji}</div>
          <span class="rarity-tag ${isGold ? "gold" : ""}">${item.rarity}</span>
        </div>
        <h4>${t(item.name)}</h4>
        <p>${t(item.desc)}</p>
        <div class="item-meta">
          <span>✨ +${item.style}</span>
          <span>${owned ? (state.lang === "bn" ? "কেনা আছে" : "Owned") : `🪙 ${item.price}`}</span>
        </div>
        <button class="buy-btn ${equipped ? "equipped" : owned ? "equip" : "buy"}" type="button">
          ${equipped
            ? (state.lang === "bn" ? "✓ পরা আছে" : "✓ Equipped")
            : owned
              ? (state.lang === "bn" ? "পরে দেখো ✨" : "Wear Now ✨")
              : (state.lang === "bn" ? `কিনো • ${item.price} 🪙` : `Buy • ${item.price} 🪙`)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleItemAction(item, true));
      grid.appendChild(card);
    });
  }

  function handleItemAction(item, fromShop) {
    if (item.consumable) {
      if (state.gold < item.price) {
        showToast(state.lang === "bn" ? "সোনা কম আছে! পার্কে ঘুরে সোনা কুড়াও 🪙" : "Not enough Gold! Pick up coins in the Society 🪙");
        window.MayaAudio.hit();
        return;
      }
      state.gold -= item.price;
      state.gold += 60;
      state.totalGoldEarned += 60;
      window.MayaWorld.boostSpeed(25);
      window.MayaAudio.purchase();
      launchConfetti(18);
      showToast(state.lang === "bn" ? "🧋 ইয়াম্মি! স্পিড বেড়েছে ও +৬০ সোনা বোনাস!" : "🧋 Yummy! Speed boosted +60 Gold joy!");
      saveState();
      renderHud();
      if (fromShop) renderShopItems();
      return;
    }

    const owned = state.owned.includes(item.id);
    if (!owned) {
      if (state.gold < item.price) {
        showToast(state.lang === "bn" ? "আরও সোনা লাগবে! সোসাইটিতে ঘুরে কয়েন কুড়াও 🪙" : "Need more Gold! Explore the Society for coins 🪙");
        window.MayaAudio.hit();
        return;
      }
      state.gold -= item.price;
      state.owned.push(item.id);
      state.equipped[item.slot] = item.id;
      window.MayaAudio.purchase();
      launchConfetti(24);
      showToast(state.lang === "bn" ? `🛍️ দারুণ! ${t(item.name)} কেনা হলো!` : `🛍️ Bought ${t(item.name)}!`);

      if (item.category === "jewelry" && !state.completedQuests.includes("nabila")) {
        completeFriendQuest("nabila");
      }
      if ((item.category === "outfit" || item.category === "bag" || item.category === "glasses") && !state.completedQuests.includes("tasnia")) {
        completeFriendQuest("tasnia");
      }
      if (currentShopId === "royal_shop" && !state.completedQuests.includes("zara")) {
        completeFriendQuest("zara");
      }
    } else {
      if (state.equipped[item.slot] === item.id) {
        if (item.slot === "outfit") {
          showToast(state.lang === "bn" ? "অন্য পোশাক পরে পরিবর্তন করো 👗" : "Pick another outfit to swap 👗");
          return;
        }
        state.equipped[item.slot] = null;
      } else {
        state.equipped[item.slot] = item.id;
        window.MayaAudio.sparkle();
      }
    }

    checkBadges();
    saveState();
    renderHud();
    if (fromShop) renderShopItems();
    renderWardrobe();
  }

  function renderWardrobe() {
    document.getElementById("wardrobe-style-display").textContent = getStyleScore();
    document.getElementById("wardrobe-maya-preview").innerHTML = window.MayaAvatar.render(state.equipped);
    document.getElementById("wardrobe-owned-count").textContent = state.lang === "bn"
      ? `${state.owned.length}টি আইটেম কেনা আছে`
      : `${state.owned.length} items owned`;

    const grid = document.getElementById("wardrobe-items-grid");
    grid.innerHTML = "";
    const ownedItems = D.items.filter((it) => !it.consumable && state.owned.includes(it.id));

    ownedItems.forEach((item) => {
      const equipped = state.equipped[item.slot] === item.id;
      const isGold = item.category === "jewelry" || item.rarity.includes("24K");
      const card = document.createElement("article");
      card.className = `item-card ${isGold ? "is-gold" : ""} ${equipped ? "is-equipped" : ""}`;
      card.innerHTML = `
        <div class="item-top">
          <div class="item-icon">${item.emoji}</div>
          <span class="rarity-tag ${isGold ? "gold" : ""}">${item.rarity}</span>
        </div>
        <h4>${t(item.name)}</h4>
        <p>${t(item.desc)}</p>
        <button class="buy-btn ${equipped ? "equipped" : "equip"}" type="button">
          ${equipped
            ? (state.lang === "bn" ? "✓ পরা আছে" : "✓ Wearing")
            : (state.lang === "bn" ? "পরে দেখো ✨" : "Wear It ✨")}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleItemAction(item, false));
      grid.appendChild(card);
    });
  }

  function renderDiaryModal() {
    const bGrid = document.getElementById("diary-badges-grid");
    bGrid.innerHTML = "";
    D.badges.forEach((b) => {
      const unlocked = state.unlockedBadges.includes(b.id);
      const card = document.createElement("div");
      card.className = `badge-card ${unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <span>${b.icon}</span>
        <div>
          <h4>${t(b.name)}</h4>
          <p>${t(b.desc)}</p>
        </div>
      `;
      bGrid.appendChild(card);
    });

    const pGrid = document.getElementById("diary-photos-grid");
    pGrid.innerHTML = "";
    if (state.diary.length === 0) {
      pGrid.innerHTML = `<div class="empty-state">${
        state.lang === "bn"
          ? "এখনো কোনো ছবি তোলা হয়নি! ফোয়ারা, লেকসাইড পিয়ার বা বন্ধুদের পাশে গিয়ে ছবি তোলো 📸"
          : "No photos yet! Walk to the Fountain, Lakeside Pier, or a friend to snap one 📸"
      }</div>`;
      return;
    }

    [...state.diary].reverse().forEach((entry) => {
      const outfit = D.items.find((i) => i.id === entry.outfitId);
      const card = document.createElement("article");
      card.className = "photo-card";
      card.innerHTML = `
        <div class="photo-top">
          <span class="photo-pill">📸 ${t(entry.spotName)}</span>
          <span class="photo-date">${entry.date}</span>
        </div>
        <p>"${t(entry.note)}"</p>
        <div class="photo-meta">
          👗 ${outfit ? t(outfit.name) : ""}
          ${entry.friendName ? ` • 👯‍♀️ ${t(entry.friendName)}` : ""}
          • ✨ ${entry.styleScore}
        </div>
      `;
      pGrid.appendChild(card);
    });
  }

  const visitedPlaces = new Set();

  function openPlaceDialogue(building) {
    window.MayaWorld.setPaused(true);
    const box = document.getElementById("dialogue-box");
    box.hidden = false;
    renderPrompt();

    const firstVisit = !visitedPlaces.has(building.id);
    visitedPlaces.add(building.id);

    let roleBn = "প্রতিবেশী";
    let roleEn = "Neighbor";
    let msgBn = `হ্যালো মায়া! ${building.name.bn}-এ আসার জন্য ধন্যবাদ!`;
    let msgEn = `Hello Maya! So lovely of you to visit ${building.name.en}!`;
    let gift = 20;

    if (building.civicKind === "school") {
      roleBn = "প্রিন্সিপাল ম্যাম";
      roleEn = "School Principal";
      gift = 50;
      msgBn = firstVisit
        ? "স্বাগতম মায়া! আজকের ক্লাস আর কুইজে দারুণ করেছো—তোমার জন্য +৫০ সোনা স্কলারশিপ!"
        : "আবার স্কুলে এসেছো মায়া! মন দিয়ে পড়াশোনা আর বন্ধুদের সাথে আনন্দ করো!";
      msgEn = firstVisit
        ? "Welcome Maya! Great job in class today—here is a +50 Gold scholarship!"
        : "Great to see you back at Maya Model School!";
    } else if (building.civicKind === "college") {
      roleBn = "ক্যাম্পাস গাইড";
      roleEn = "Campus Guide";
      gift = 60;
      msgBn = firstVisit
        ? "গোল্ডেন সিটি কলেজে স্বাগতম! লাইব্রেরি ও ক্যাম্পাস ঘুরে +৬০ সোনা বোনাস পেলে!"
        : "কলেজ ক্যাম্পাসটা সবসময়ই প্রাণবন্ত তাই না মায়া?";
      msgEn = firstVisit
        ? "Welcome to Golden City College! Enjoy a +60 Gold campus bonus!"
        : "The college campus is always buzzing with energy!";
    } else if (building.civicKind === "hospital") {
      roleBn = "ডাক্তার আপা";
      roleEn = "City Doctor";
      gift = 40;
      window.MayaWorld.boostSpeed(25);
      msgBn = firstVisit
        ? "হ্যালো মায়া! চেক-আপ একদম পারফেক্ট! এনার্জি বুস্ট আর +৪০ সোনা নাও!"
        : "সুস্থ থাকো আর আনন্দ নিয়ে সোসাইটিতে ঘুরে বেড়াও মায়া! (এনার্জি বুস্ট!)";
      msgEn = firstVisit
        ? "Hi Maya! Health checkup is 100% great! Take an energy boost +40 Gold!"
        : "Stay healthy and happy exploring the Society! (Energy Boost!)";
    } else if (firstVisit) {
      msgBn = `হ্যালো মায়া! ${building.name.bn}-এ স্বাগতম! আমাদের মিষ্টি উপহার +২০ সোনা নাও!`;
      msgEn = `Welcome to ${building.name.en}, Maya! Here is a sweet +20 Gold gift!`;
    }

    if (firstVisit) {
      state.gold += gift;
      state.totalGoldEarned += gift;
      window.MayaAudio.coin();
      launchConfetti(14);
      saveState();
      renderHud();
      showToast(`🪙 +${gift} ${state.lang === "bn" ? "সোনা উপহার!" : "Gold Gift!"}`);
    }

    document.getElementById("dialogue-avatar").textContent = building.icon;
    document.getElementById("dialogue-speaker").textContent = t(building.name);
    document.getElementById("dialogue-role").textContent = state.lang === "bn" ? roleBn : roleEn;
    document.getElementById("dialogue-text").textContent = state.lang === "bn" ? msgBn : msgEn;

    const actions = document.getElementById("dialogue-actions");
    actions.innerHTML = "";

    const photoBtn = document.createElement("button");
    photoBtn.className = "dlg-btn";
    photoBtn.type = "button";
    photoBtn.textContent = state.lang === "bn" ? "📸 এখানে ছবি তোলো" : "📸 Snap Photo Here";
    photoBtn.addEventListener("click", () => {
      saveDiaryPhoto({
        spotName: building.name,
        note: {
          bn: `${building.name.bn}-এ দারুণ একটা মুহূর্ত!`,
          en: `Lovely visit at ${building.name.en}!`
        }
      });
      closeDialogue();
    });
    actions.appendChild(photoBtn);

    const okBtn = document.createElement("button");
    okBtn.className = "dlg-btn gold";
    okBtn.type = "button";
    okBtn.textContent = state.lang === "bn" ? "ধন্যবাদ! 😊" : "Thank You! 😊";
    okBtn.addEventListener("click", closeDialogue);
    actions.appendChild(okBtn);
  }

  function handleInteract(prompt) {
    if (!prompt) return;
    if (prompt.kind === "building") {
      if (window.MayaWorld.isOnCycle && window.MayaWorld.isOnCycle()) {
        window.MayaWorld.toggleCycle(false);
      }
      if (prompt.data.type === "wardrobe") {
        window.MayaWorld.setPaused(true);
        renderWardrobe();
        document.getElementById("wardrobe-modal").hidden = false;
      } else if (prompt.data.type === "shop") {
        openShop(prompt.data.shopId);
      } else {
        openPlaceDialogue(prompt.data);
      }
    } else if (prompt.kind === "friend") {
      openFriendDialogue(prompt.data);
    } else if (prompt.kind === "photo") {
      saveDiaryPhoto({ spotName: prompt.data.name, note: prompt.data.note });
      if (!state.completedQuests.includes("mimi")) {
        completeFriendQuest("mimi");
      }
    } else if (prompt.kind === "cycle") {
      window.MayaWorld.toggleCycle(true);
    }
  }

  function bindUiEvents() {
    document.getElementById("interact-pill").addEventListener("click", () => handleInteract(activePrompt));
    document.getElementById("btn-close-dialogue").addEventListener("click", closeDialogue);

    document.getElementById("btn-toggle-door").addEventListener("click", () => {
      if (window.MayaWorld.toggleHouseDoor) window.MayaWorld.toggleHouseDoor();
    });
    document.getElementById("btn-toggle-window").addEventListener("click", () => {
      if (window.MayaWorld.toggleHouseWindow) window.MayaWorld.toggleHouseWindow();
    });

    document.getElementById("btn-cycle").addEventListener("click", () => {
      if (window.MayaWorld.toggleCycle) {
        window.MayaWorld.toggleCycle();
      }
    });

    document.getElementById("btn-cam").addEventListener("click", () => {
      if (window.MayaWorld.cycleCamera) {
        const modeIdx = window.MayaWorld.cycleCamera();
        const namesBn = ["নরমাল ৩ডি ভিউ", "ওয়াইড সিটি ভিউ", "হিরো ক্লোজ-আপ ভিউ ✨"];
        const namesEn = ["Normal 3D View", "Wide City View", "Hero Close-Up ✨"];
        showToast(`🎥 ${state.lang === "bn" ? namesBn[modeIdx] : namesEn[modeIdx]}`);
      }
    });

    document.getElementById("btn-wardrobe").addEventListener("click", () => {
      window.MayaWorld.setPaused(true);
      renderWardrobe();
      document.getElementById("wardrobe-modal").hidden = false;
    });

    document.getElementById("btn-diary").addEventListener("click", () => {
      window.MayaWorld.setPaused(true);
      renderDiaryModal();
      document.getElementById("diary-modal").hidden = false;
    });

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close");
        document.getElementById(id).hidden = true;
        window.MayaWorld.setPaused(false);
      });
    });

    document.getElementById("btn-lang").addEventListener("click", () => {
      state.lang = state.lang === "bn" ? "en" : "bn";
      saveState();
      applyLanguage();
      renderHud();
      renderPrompt();
      updateCycleButton(window.MayaWorld.isOnCycle && window.MayaWorld.isOnCycle());
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      const muted = window.MayaAudio.toggleMute();
      e.currentTarget.textContent = muted ? "🔇" : "🔊";
    });

    document.getElementById("btn-reset-game").addEventListener("click", () => {
      const msg = state.lang === "bn"
        ? "সত্যিই সব কিছু নতুন করে শুরু করতে চাও?"
        : "Reset all gold, items, and diary memories?";
      if (window.confirm(msg)) {
        state = defaultState();
        saveState();
        applyLanguage();
        renderHud();
        renderDiaryModal();
        showToast(state.lang === "bn" ? "নতুন করে শুরু হলো ✨" : "Game reset ✨");
      }
    });

    // D-Pad controls
    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.getAttribute("data-dir");
      const start = (e) => { e.preventDefault(); window.MayaWorld.setDir(dir, true); };
      const stop = () => window.MayaWorld.setDir(dir, false);
      btn.addEventListener("mousedown", start);
      btn.addEventListener("mouseup", stop);
      btn.addEventListener("mouseleave", stop);
      btn.addEventListener("touchstart", start);
      btn.addEventListener("touchend", stop);
    });
  }

  function updateCycleButton(riding) {
    const btn = document.getElementById("btn-cycle");
    if (!btn) return;
    btn.classList.toggle("riding", riding);
    const span = btn.querySelector("span");
    if (span) {
      span.textContent = riding
        ? (state.lang === "bn" ? "নামো" : "Park")
        : D.i18n[state.lang].cycleBtn;
    }
  }

  function init() {
    applyLanguage();
    renderHud();
    bindUiEvents();

    window.MayaWorld.init(document.getElementById("world-canvas"), () => state, {
      onZoneChange(zone) {
        currentZone = zone;
        renderHud();
      },
      onPromptChange(prompt) {
        activePrompt = prompt;
        renderPrompt();
      },
      onInteract(prompt) {
        handleInteract(prompt);
      },
      onHouseNearby(info) {
        activeHouseInfo = info;
        renderHud();
        renderHouseControls();
      },
      onCycleChange(riding) {
        updateCycleButton(riding);
        showToast(
          riding
            ? (state.lang === "bn" ? "🚲 ট্রিং-ট্রিং! মায়া সাইকেলে উঠেছে!" : "🚲 Ring-ring! Maya hopped on her cycle!")
            : (state.lang === "bn" ? "🚲 সাইকেল পার্ক করা হয়েছে" : "🚲 Bicycle parked")
        );
      },
      onCollectGold(amount, kind) {
        state.gold += amount;
        state.totalGoldEarned += amount;
        state.coinsPickedCount += 1;
        if (state.activeFriendQuest === "raisa" && !state.completedQuests.includes("raisa")) {
          state.questProgressCoins += 1;
          if (state.questProgressCoins >= 5) {
            completeFriendQuest("raisa");
          }
        }
        saveState();
        renderHud();
        showToast(
          kind === "goldbar"
            ? (state.lang === "bn" ? `✨ সোনার বার পেলে! +${amount} 🪙` : `✨ Found Gold Bar! +${amount} 🪙`)
            : `+${amount} 🪙`
        );
      }
    });
  }

  init();
})();
