window.MayaWorld = (() => {
  const D = window.MAYA_DATA;
  const W = D.worldWidth;
  const H = D.worldHeight;

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let time = 0;

  let stateRef = null;
  let callbacks = {};
  let paused = false;

  const keys = { up: false, down: false, left: false, right: false };
  let clickTarget = null;
  let speedBoostTimer = 0;

  const maya = {
    x: 690,
    y: 520,
    r: 18,
    baseSpeed: 235,
    facing: 1,
    walking: false,
    stepPhase: 0
  };

  const camera = { x: 0, y: 0 };
  const friendStates = {};
  const pickups = [];
  const sparkles = [];
  const trees = [
    [430, 140], [450, 320], [560, 440], [1040, 420], [1030, 620],
    [560, 630], [1480, 380], [1490, 560], [450, 820], [600, 820],
    [1380, 740], [100, 380], [95, 860]
  ];
  const flowers = [
    [630, 390, "#ec4899"], [660, 405, "#fbbf24"], [950, 390, "#a855f7"],
    [970, 620, "#ec4899"], [635, 625, "#fbbf24"], [320, 320, "#ec4899"],
    [760, 670, "#fbbf24"], [850, 668, "#f472b6"], [1280, 780, "#fbbf24"]
  ];

  let currentPrompt = null;
  let currentZoneId = "park";

  function init(canvasEl, getStateFn, cb) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    stateRef = getStateFn;
    callbacks = cb || {};

    D.friends.forEach((f) => {
      friendStates[f.id] = {
        x: f.homeX,
        y: f.homeY,
        targetX: f.homeX,
        targetY: f.homeY,
        wait: Math.random() * 2,
        stepPhase: 0,
        facing: 1
      };
    });

    spawnInitialPickups();
    resizeCanvas();
    bindInputs();
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(320, Math.floor(rect.width));
    canvas.height = Math.max(280, Math.floor(rect.height));
  }

  function bindInputs() {
    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("keydown", (e) => {
      if (paused) return;
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") { keys.up = true; clickTarget = null; }
      if (k === "s" || e.key === "ArrowDown") { keys.down = true; clickTarget = null; }
      if (k === "a" || e.key === "ArrowLeft") { keys.left = true; clickTarget = null; }
      if (k === "d" || e.key === "ArrowRight") { keys.right = true; clickTarget = null; }
      if ((k === "e" || e.key === " ") && currentPrompt) {
        e.preventDefault();
        if (callbacks.onInteract) callbacks.onInteract(currentPrompt);
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keys.up = false;
      if (k === "s" || e.key === "ArrowDown") keys.down = false;
      if (k === "a" || e.key === "ArrowLeft") keys.left = false;
      if (k === "d" || e.key === "ArrowRight") keys.right = false;
    });

    canvas.addEventListener("click", (e) => {
      if (paused) return;
      const rect = canvas.getBoundingClientRect();
      const wx = e.clientX - rect.left + camera.x;
      const wy = e.clientY - rect.top + camera.y;
      clickTarget = {
        x: Math.max(30, Math.min(W - 30, wx)),
        y: Math.max(30, Math.min(H - 30, wy))
      };
    });
  }

  function setDir(dir, active) {
    if (dir in keys) {
      keys[dir] = active;
      if (active) clickTarget = null;
    }
  }

  function setPaused(val) {
    paused = val;
    if (val) {
      keys.up = keys.down = keys.left = keys.right = false;
    }
  }

  function boostSpeed(seconds = 20) {
    speedBoostTimer = Math.max(speedBoostTimer, seconds);
  }

  function spawnInitialPickups() {
    const spots = [
      [590, 480, "coin"], [610, 560, "coin"], [980, 470, "coin"], [960, 580, "coin"],
      [780, 370, "goldbar"], [830, 640, "coin"], [470, 520, "coin"], [390, 420, "coin"],
      [1130, 520, "coin"], [1360, 500, "goldbar"], [1390, 670, "coin"], [740, 820, "coin"],
      [920, 845, "goldbar"], [1220, 860, "coin"], [320, 860, "coin"], [560, 260, "coin"],
      [1040, 240, "coin"], [230, 380, "coin"]
    ];
    spots.forEach(([x, y, kind], idx) => {
      pickups.push({ id: idx, x, y, kind, collected: false, respawn: 0 });
    });
  }

  function collidesWithWorld(nx, ny) {
    if (nx < 26 || nx > W - 26 || ny < 36 || ny > H - 26) return true;
    // Lake water boundary (except wooden pier)
    const onPier = nx >= 1110 && nx <= 1210 && ny >= 820 && ny <= 945;
    if (nx > 680 && ny > 895 && !onPier) return true;

    for (const b of D.buildings) {
      if (nx > b.x - 14 && nx < b.x + b.w + 14 && ny > b.y - 10 && ny < b.y + b.h + 12) {
        return true;
      }
    }
    // Fountain center collision
    const fx = 800, fy = 515;
    if (Math.hypot(nx - fx, ny - fy) < 48) return true;
    return false;
  }

  function moveEntity(ent, dx, dy) {
    if (!collidesWithWorld(ent.x + dx, ent.y)) ent.x += dx;
    if (!collidesWithWorld(ent.x, ent.y + dy)) ent.y += dy;
  }

  function addSparkles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 75;
      sparkles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0.55,
        color
      });
    }
  }

  function update(dt) {
    time += dt;
    if (speedBoostTimer > 0) speedBoostTimer = Math.max(0, speedBoostTimer - dt);

    const state = stateRef();
    let vx = 0;
    let vy = 0;
    if (keys.left) vx -= 1;
    if (keys.right) vx += 1;
    if (keys.up) vy -= 1;
    if (keys.down) vy += 1;

    if (vx === 0 && vy === 0 && clickTarget && !paused) {
      const dx = clickTarget.x - maya.x;
      const dy = clickTarget.y - maya.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        vx = dx / dist;
        vy = dy / dist;
      } else {
        clickTarget = null;
      }
    } else if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
    }

    const speed = maya.baseSpeed * (speedBoostTimer > 0 ? 1.38 : 1);
    maya.walking = !paused && (vx !== 0 || vy !== 0);
    if (maya.walking) {
      if (Math.abs(vx) > 0.1) maya.facing = vx > 0 ? 1 : -1;
      maya.stepPhase += dt * 11;
      moveEntity(maya, vx * speed * dt, vy * speed * dt);
    }

    // Update Friends AI
    D.friends.forEach((f) => {
      const fs = friendStates[f.id];
      const isCompanion = state.companionId === f.id;
      if (isCompanion) {
        const followX = maya.x - maya.facing * 42;
        const followY = maya.y + 10;
        const dx = followX - fs.x;
        const dy = followY - fs.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const spd = Math.min(speed * 0.96, dist * 4.2);
          fs.x += (dx / dist) * spd * dt;
          fs.y += (dy / dist) * spd * dt;
          fs.facing = dx >= 0 ? 1 : -1;
          fs.stepPhase += dt * 10;
          fs.walking = true;
        } else {
          fs.walking = false;
        }
      } else {
        const dx = fs.targetX - fs.x;
        const dy = fs.targetY - fs.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          fs.x += (dx / dist) * 58 * dt;
          fs.y += (dy / dist) * 58 * dt;
          fs.facing = dx >= 0 ? 1 : -1;
          fs.stepPhase += dt * 7;
          fs.walking = true;
        } else {
          fs.walking = false;
          fs.wait -= dt;
          if (fs.wait <= 0) {
            fs.targetX = f.homeX + (Math.random() - 0.5) * 90;
            fs.targetY = f.homeY + (Math.random() - 0.5) * 70;
            fs.wait = 2 + Math.random() * 2.5;
          }
        }
      }
    });

    // Pickups
    for (const p of pickups) {
      if (p.collected) {
        p.respawn -= dt;
        if (p.respawn <= 0) p.collected = false;
        continue;
      }
      if (Math.hypot(maya.x - p.x, maya.y - p.y) < 32) {
        p.collected = true;
        p.respawn = 18;
        const value = p.kind === "goldbar" ? 45 : 15;
        addSparkles(p.x, p.y, "#fbbf24", 10);
        if (p.kind === "goldbar") window.MayaAudio.goldBar();
        else window.MayaAudio.coin();
        if (callbacks.onCollectGold) callbacks.onCollectGold(value, p.kind);
      }
    }

    // Sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) sparkles.splice(i, 1);
    }

    // Camera smooth follow
    const targetCamX = Math.max(0, Math.min(W - canvas.width, maya.x - canvas.width / 2));
    const targetCamY = Math.max(0, Math.min(H - canvas.height, maya.y - canvas.height / 2));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);

    // Zone check
    const zone = D.zones.find((z) => maya.x >= z.x1 && maya.x <= z.x2 && maya.y >= z.y1 && maya.y <= z.y2) || D.zones[0];
    if (zone.id !== currentZoneId) {
      currentZoneId = zone.id;
      if (callbacks.onZoneChange) callbacks.onZoneChange(zone);
    }

    // Nearest interaction prompt
    let best = null;
    let bestDist = 72;

    for (const b of D.buildings) {
      const d = Math.hypot(maya.x - b.doorX, maya.y - b.doorY);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: "building", data: b };
      }
    }

    for (const f of D.friends) {
      const fs = friendStates[f.id];
      const d = Math.hypot(maya.x - fs.x, maya.y - fs.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: "friend", data: f };
      }
    }

    for (const ps of D.photoSpots) {
      const d = Math.hypot(maya.x - ps.x, maya.y - ps.y);
      if (d < 85 && d < bestDist + 10) {
        bestDist = d;
        best = { kind: "photo", data: ps };
      }
    }

    currentPrompt = best;
    if (callbacks.onPromptChange) callbacks.onPromptChange(currentPrompt);
  }

  function drawWorld() {
    const state = stateRef();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    // Grass base
    ctx.fillStyle = "#b7efc5";
    ctx.fillRect(0, 0, W, H);

    // Subtle grass pattern
    ctx.fillStyle = "#a3e6b4";
    for (let gx = 40; gx < W; gx += 120) {
      for (let gy = 40; gy < H; gy += 110) {
        ctx.beginPath();
        ctx.arc(gx, gy, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sandy beach & Sunset Lake (bottom right)
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(620, 825, W - 620, H - 825);
    const lakeGrad = ctx.createLinearGradient(0, 895, 0, H);
    lakeGrad.addColorStop(0, "#38bdf8");
    lakeGrad.addColorStop(1, "#0284c7");
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(680, 895, W - 680, H - 895);

    // Water shimmer waves
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    for (let wx = 720; wx < W - 40; wx += 95) {
      const shift = Math.sin(time * 2 + wx) * 6;
      ctx.beginPath();
      ctx.moveTo(wx + shift, 945);
      ctx.quadraticCurveTo(wx + 22 + shift, 938, wx + 44 + shift, 945);
      ctx.stroke();
    }

    // Wooden Pier
    ctx.fillStyle = "#b45309";
    ctx.fillRect(1115, 830, 90, 115);
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 2;
    for (let py = 845; py < 940; py += 16) {
      ctx.beginPath();
      ctx.moveTo(1115, py);
      ctx.lineTo(1205, py);
      ctx.stroke();
    }

    // Society Roads / Paved Sidewalks
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(210, 275, 1160, 74); // Top Avenue
    ctx.fillRect(210, 275, 76, 560); // Left Avenue
    ctx.fillRect(765, 275, 76, 590); // Center Boulevard
    ctx.fillRect(1265, 275, 76, 590); // East Boulevard
    ctx.fillRect(210, 770, 1130, 68); // Lakeside Road

    // Central Golden Park Plaza
    ctx.fillStyle = "#fff7ed";
    ctx.beginPath();
    ctx.roundRect(620, 395, 360, 240, 36);
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Central Golden Fountain
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(800, 515, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(800, 515, 16 + Math.sin(time * 4) * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Flowers
    flowers.forEach(([fx, fy, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Click-to-walk target indicator
    if (clickTarget) {
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(clickTarget.x, clickTarget.y, 10 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Photo Spots
    D.photoSpots.forEach((ps) => {
      ctx.fillStyle = "rgba(236, 72, 153, 0.18)";
      ctx.beginPath();
      ctx.arc(ps.x, ps.y + 42, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("📸", ps.x, ps.y + 48);
    });

    // Buildings
    D.buildings.forEach((b) => {
      // Shadow
      ctx.fillStyle = "rgba(43,29,38,0.16)";
      ctx.beginPath();
      ctx.roundRect(b.x + 8, b.y + 10, b.w, b.h, 16);
      ctx.fill();

      // Walls
      ctx.fillStyle = b.wallColor;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y + 44, b.w, b.h - 44, 14);
      ctx.fill();
      ctx.strokeStyle = b.trimColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Roof
      ctx.fillStyle = b.roofColor;
      ctx.beginPath();
      ctx.roundRect(b.x - 8, b.y, b.w + 16, 60, 16);
      ctx.fill();

      // Windows
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(b.x + 24, b.y + 82, 42, 36);
      ctx.fillRect(b.x + b.w - 66, b.y + 82, 42, 36);

      // Door
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.roundRect(b.doorX - 20, b.y + b.h - 54, 40, 54, [12, 12, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(b.doorX + 10, b.y + b.h - 26, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Door Mat
      ctx.fillStyle = "rgba(251, 191, 36, 0.45)";
      ctx.beginPath();
      ctx.ellipse(b.doorX, b.doorY + 4, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Building Signboard
      ctx.fillStyle = "rgba(255,255,255,0.94)";
      ctx.beginPath();
      ctx.roundRect(b.x + 14, b.y + 14, b.w - 28, 32, 10);
      ctx.fill();
      ctx.fillStyle = "#2b1d26";
      ctx.font = "bold 14px 'Hind Siliguri', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${b.icon} ${b.name[state.lang]}`, b.x + b.w / 2, b.y + 35);
    });

    // Pickups (Gold Coins & Gold Bars)
    pickups.forEach((p) => {
      if (p.collected) return;
      const bob = Math.sin(time * 4 + p.id) * 3;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      if (p.kind === "goldbar") {
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(-13, -8, 26, 16);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(-9, -5, 18, 6);
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-13, -8, 26, 16);
      } else {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "#92400e";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("৳", 0, 4);
      }
      ctx.restore();
    });

    // Trees
    trees.forEach(([tx, ty]) => {
      ctx.fillStyle = "rgba(43,29,38,0.14)";
      ctx.beginPath();
      ctx.ellipse(tx, ty + 26, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(tx - 6, ty + 4, 12, 22);
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(tx, ty - 8, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(tx - 7, ty - 14, 16, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sort Maya and Friends by Y for natural depth
    const actors = [
      { type: "maya", y: maya.y },
      ...D.friends.map((f) => ({ type: "friend", f, y: friendStates[f.id].y }))
    ].sort((a, b) => a.y - b.y);

    actors.forEach((act) => {
      if (act.type === "maya") drawMaya(state);
      else drawFriend(act.f, friendStates[act.f.id], state);
    });

    // Sparkles
    sparkles.forEach((s) => {
      ctx.globalAlpha = Math.max(0, s.life * 1.8);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawCharacterBase({ x, y, dressColor, hairColor, stepPhase, walking, label, hasCrown, hasBag, hasShades, badgeIcon }) {
    const bob = walking ? Math.abs(Math.sin(stepPhase)) * 3.5 : 0;
    ctx.save();
    ctx.translate(x, y - bob);

    // Shadow
    ctx.fillStyle = "rgba(43,29,38,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 22 + bob, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair back
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -10, 15, 0, Math.PI * 2);
    ctx.fill();

    // Dress
    ctx.fillStyle = dressColor;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(16, 20);
    ctx.lineTo(-16, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f7cbb0";
    ctx.beginPath();
    ctx.arc(0, -11, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes / Shades
    if (hasShades) {
      ctx.fillStyle = "#2b1d26";
      ctx.fillRect(-9, -15, 8, 5);
      ctx.fillRect(1, -15, 8, 5);
      ctx.fillRect(-2, -13, 4, 1.5);
    } else {
      ctx.fillStyle = "#2b1d26";
      ctx.beginPath();
      ctx.arc(-4.5, -12, 1.8, 0, Math.PI * 2);
      ctx.arc(4.5, -12, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smile
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Crown
    if (hasCrown) {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(-8, -22);
      ctx.lineTo(-9, -30);
      ctx.lineTo(-3, -25);
      ctx.lineTo(0, -32);
      ctx.lineTo(3, -25);
      ctx.lineTo(9, -30);
      ctx.lineTo(8, -22);
      ctx.closePath();
      ctx.fill();
    }

    // Bag
    if (hasBag) {
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(11, 4, 9, 10);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(11, 4, 9, 10);
    }

    // Name tag
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.roundRect(-34, -48, 68, 18, 9);
    ctx.fill();
    ctx.fillStyle = "#2b1d26";
    ctx.font = "bold 11px 'Hind Siliguri', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${badgeIcon ? badgeIcon + " " : ""}${label}`, 0, -35);

    ctx.restore();
  }

  function drawMaya(state) {
    const outfit = D.items.find((i) => i.id === state.equipped.outfit);
    drawCharacterBase({
      x: maya.x,
      y: maya.y,
      dressColor: (outfit && outfit.color) || "#f472b6",
      hairColor: "#2c1921",
      stepPhase: maya.stepPhase,
      walking: maya.walking,
      label: state.lang === "bn" ? "মায়া" : "Maya",
      hasCrown: state.equipped.crown === "tiara_gold",
      hasBag: Boolean(state.equipped.bag),
      hasShades: Boolean(state.equipped.glasses),
      badgeIcon: "👑"
    });
  }

  function drawFriend(f, fs, state) {
    const near = Math.hypot(maya.x - fs.x, maya.y - fs.y) < 75;
    drawCharacterBase({
      x: fs.x,
      y: fs.y,
      dressColor: f.dressColor,
      hairColor: f.hairColor,
      stepPhase: fs.stepPhase,
      walking: fs.walking,
      label: f.name[state.lang],
      hasCrown: false,
      hasBag: false,
      hasShades: false,
      badgeIcon: state.companionId === f.id ? "💖" : near ? "💬" : ""
    });
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    drawWorld();
    rafId = requestAnimationFrame(loop);
  }

  function getMayaPosition() {
    return { x: maya.x, y: maya.y };
  }

  return { init, setDir, setPaused, boostSpeed, getMayaPosition };
})();
