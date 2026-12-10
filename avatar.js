window.MayaAvatar = (() => {
  function render(equipped) {
    const outfitId = equipped.outfit || "outfit_pink";
    const items = window.MAYA_DATA.items;
    const outfit = items.find((i) => i.id === outfitId) || items[0];

    const hasCrown = equipped.crown === "tiara_gold";
    const earringsId = equipped.earrings;
    const necklaceId = equipped.necklace;
    const hasBangles = equipped.bangles === "bangles_gold";
    const glassesId = equipped.glasses;
    const bagId = equipped.bag;

    const dressColor = outfit.color || "#f472b6";
    const accentColor = outfit.accent || "#fde68a";
    const isSaree = outfitId === "outfit_jamdani";
    const isRoyal = outfitId === "outfit_royal";

    return `
      <svg viewBox="0 0 220 260" width="210" height="245" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Maya Avatar">
        <defs>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff3b0"/>
            <stop offset="50%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c1921"/>
            <stop offset="100%" stop-color="#4a2835"/>
          </linearGradient>
          <linearGradient id="dressGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${dressColor}"/>
            <stop offset="100%" stop-color="${accentColor}"/>
          </linearGradient>
        </defs>

        <!-- Soft Shadow -->
        <ellipse cx="110" cy="246" rx="54" ry="9" fill="rgba(43,29,38,0.16)" />

        <!-- Back Hair -->
        <path d="M62 84 C54 135, 58 175, 76 190 L144 190 C162 175, 166 135, 158 84 Z" fill="url(#hairGrad)" />

        <!-- Legs & Shoes -->
        <rect x="92" y="198" width="11" height="36" rx="5" fill="#f3c1a0" />
        <rect x="117" y="198" width="11" height="36" rx="5" fill="#f3c1a0" />
        <ellipse cx="97" cy="236" rx="10" ry="5.5" fill="url(#goldGrad)" />
        <ellipse cx="123" cy="236" rx="10" ry="5.5" fill="url(#goldGrad)" />

        <!-- Left & Right Arms -->
        <path d="M84 128 Q62 152 68 172" stroke="#f3c1a0" stroke-width="10" stroke-linecap="round" fill="none" />
        <path d="M136 128 Q158 152 152 172" stroke="#f3c1a0" stroke-width="10" stroke-linecap="round" fill="none" />

        <!-- Gold Bangles -->
        ${hasBangles ? `
          <g stroke="url(#goldGrad)" stroke-width="3" fill="none">
            <ellipse cx="68" cy="164" rx="6" ry="2.5" />
            <ellipse cx="69" cy="168" rx="6" ry="2.5" />
            <ellipse cx="152" cy="164" rx="6" ry="2.5" />
            <ellipse cx="151" cy="168" rx="6" ry="2.5" />
          </g>
        ` : ""}

        <!-- Handbag -->
        ${bagId ? `
          <g transform="translate(${bagId === "bag_gold_clutch" ? "140,164" : "142,160"})">
            ${bagId === "bag_pink_gold" ? `
              <path d="M8 6 C8 -6, 24 -6, 24 6" stroke="url(#goldGrad)" stroke-width="2.5" fill="none" />
              <rect x="2" y="6" width="28" height="22" rx="6" fill="#ec4899" stroke="#fbcfe8" stroke-width="1.5"/>
              <circle cx="16" cy="16" r="3" fill="url(#goldGrad)" />
            ` : `
              <rect x="0" y="6" width="30" height="19" rx="5" fill="url(#goldGrad)" stroke="#78350f" stroke-width="1.2"/>
              <path d="M8 6 L15 14 L22 6" stroke="#78350f" stroke-width="1.5" fill="none"/>
            `}
          </g>
        ` : ""}

        <!-- Dress / Saree Body -->
        ${isRoyal ? `
          <path d="M84 122 L136 122 L168 220 Q110 232 52 220 Z" fill="url(#dressGrad)" stroke="url(#goldGrad)" stroke-width="2.5"/>
          <path d="M90 124 Q110 142 130 124" stroke="url(#goldGrad)" stroke-width="3" fill="none"/>
        ` : isSaree ? `
          <path d="M84 122 L136 122 L154 218 Q110 226 66 218 Z" fill="#be123c" />
          <path d="M84 122 L144 178 L136 196 L78 136 Z" fill="#e11d48" stroke="url(#goldGrad)" stroke-width="2.5" />
          <path d="M66 214 Q110 222 154 214" stroke="url(#goldGrad)" stroke-width="4" fill="none" />
        ` : `
          <path d="M85 122 L135 122 L156 206 Q110 218 64 206 Z" fill="url(#dressGrad)" />
          <path d="M88 148 Q110 154 132 148" stroke="${accentColor}" stroke-width="4" fill="none" />
        `}

        <!-- Neck -->
        <rect x="102" y="106" width="16" height="20" rx="6" fill="#f3c1a0" />

        <!-- Gold Necklace / Rani Haar / Diamond Choker -->
        ${necklaceId === "necklace_gold" ? `
          <path d="M96 122 Q110 135 124 122" stroke="url(#goldGrad)" stroke-width="3.5" fill="none" />
          <circle cx="110" cy="130" r="4" fill="url(#goldGrad)" stroke="#92400e" stroke-width="0.8"/>
        ` : ""}
        ${necklaceId === "gold_choker" ? `
          <path d="M97 119 Q110 126 123 119" stroke="url(#goldGrad)" stroke-width="4.5" fill="none" />
          <circle cx="104" cy="122" r="2.2" fill="#e0f2fe" />
          <circle cx="110" cy="123" r="2.8" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.6" />
          <circle cx="116" cy="122" r="2.2" fill="#e0f2fe" />
        ` : ""}
        ${necklaceId === "rani_haar" ? `
          <path d="M94 120 Q110 134 126 120" stroke="url(#goldGrad)" stroke-width="3" fill="none" />
          <path d="M90 123 Q110 146 130 123" stroke="url(#goldGrad)" stroke-width="3.5" fill="none" />
          <path d="M86 126 Q110 158 134 126" stroke="url(#goldGrad)" stroke-width="3.5" fill="none" />
          <circle cx="110" cy="144" r="4.5" fill="#ec4899" stroke="url(#goldGrad)" stroke-width="2" />
        ` : ""}

        <!-- Head -->
        <ellipse cx="110" cy="80" rx="33" ry="36" fill="#f7cbb0" />

        <!-- Blush -->
        <ellipse cx="89" cy="88" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.45" />
        <ellipse cx="131" cy="88" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.45" />

        <!-- Cute Bindi when wearing Jamdani or Gold Jewelry -->
        ${(isSaree || necklaceId || earringsId) ? `<circle cx="110" cy="68" r="2.3" fill="#be123c" />` : ""}

        <!-- Eyes -->
        <circle cx="96" cy="79" r="4.2" fill="#2b1d26" />
        <circle cx="124" cy="79" r="4.2" fill="#2b1d26" />
        <circle cx="97.3" cy="77.5" r="1.4" fill="#fff" />
        <circle cx="125.3" cy="77.5" r="1.4" fill="#fff" />

        <!-- Eyebrows -->
        <path d="M89 71 Q96 68 102 71" stroke="#2c1921" stroke-width="2" stroke-linecap="round" fill="none" />
        <path d="M118 71 Q124 68 131 71" stroke="#2c1921" stroke-width="2" stroke-linecap="round" fill="none" />

        <!-- Happy Smile -->
        <path d="M101 94 Q110 103 119 94" stroke="#b91c1c" stroke-width="2.6" stroke-linecap="round" fill="none" />

        <!-- Front Hair Bangs -->
        <path d="M75 76 C75 45, 145 45, 145 76 C135 58, 122 57, 110 64 C98 57, 85 58, 75 76 Z" fill="url(#hairGrad)" />

        <!-- Gold Earrings (Jhumka or Star Drops) -->
        ${earringsId === "jhumka_gold" ? `
          <g fill="url(#goldGrad)" stroke="#92400e" stroke-width="0.7">
            <circle cx="75" cy="85" r="3" />
            <path d="M70 96 L75 88 L80 96 Z" />
            <circle cx="145" cy="85" r="3" />
            <path d="M140 96 L145 88 L150 96 Z" />
          </g>
        ` : ""}
        ${earringsId === "gold_hoops" ? `
          <g stroke="url(#goldGrad)" stroke-width="2.6" fill="none">
            <circle cx="74" cy="89" r="5" />
            <circle cx="146" cy="89" r="5" />
          </g>
        ` : ""}

        <!-- Sunglasses -->
        ${glassesId === "sunglass_heart" ? `
          <g>
            <path d="M85 77 C85 71, 95 71, 96 76 C97 71, 107 71, 107 77 C107 84, 96 89, 96 89 C96 89, 85 84, 85 77 Z" fill="#ec4899" opacity="0.88" stroke="#fff" stroke-width="1.5"/>
            <path d="M113 77 C113 71, 123 71, 124 76 C125 71, 135 71, 135 77 C135 84, 124 89, 124 89 C124 89, 113 84, 113 77 Z" fill="#ec4899" opacity="0.88" stroke="#fff" stroke-width="1.5"/>
            <line x1="106" y1="77" x2="114" y2="77" stroke="#fff" stroke-width="1.8" />
          </g>
        ` : ""}
        ${glassesId === "sunglass_gold" ? `
          <g>
            <rect x="85" y="72" width="21" height="14" rx="5" fill="#451a03" opacity="0.86" stroke="url(#goldGrad)" stroke-width="2.2"/>
            <rect x="114" y="72" width="21" height="14" rx="5" fill="#451a03" opacity="0.86" stroke="url(#goldGrad)" stroke-width="2.2"/>
            <line x1="106" y1="77" x2="114" y2="77" stroke="url(#goldGrad)" stroke-width="2.2" />
          </g>
        ` : ""}

        <!-- 24K Gold Queen Tiara -->
        ${hasCrown ? `
          <g transform="translate(83, 30)">
            <path d="M4 22 L0 6 L15 14 L27 0 L39 14 L54 6 L50 22 Z" fill="url(#goldGrad)" stroke="#92400e" stroke-width="1.3" />
            <circle cx="27" cy="11" r="3" fill="#ec4899" />
            <circle cx="14" cy="16" r="2" fill="#fef08a" />
            <circle cx="40" cy="16" r="2" fill="#fef08a" />
          </g>
        ` : ""}
      </svg>
    `;
  }

  return { render };
})();
