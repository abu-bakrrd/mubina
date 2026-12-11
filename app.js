const $ = id => document.getElementById(id);
const stageBox = $("stage");
const sheep = $("sheep");
const gift = $("gift");
const panel = $("panel");
const soundBtn = $("sound-btn");
const sheepPop = $("sheep-pop");
const wait = ms => new Promise(r => setTimeout(r, ms));

let run = 0;
let busy = false;
let phase = "start";
let missIdx = 0;
let hitIdx = 0;
let petIdx = 0;
let petTimer = null;

function initAudioUnlock() {
  const unlockOnce = () => {
    SoundFX.unlock();
    document.removeEventListener("pointerdown", unlockOnce);
    document.removeEventListener("keydown", unlockOnce);
  };
  document.addEventListener("pointerdown", unlockOnce, { passive: true });
  document.addEventListener("keydown", unlockOnce);
}

initAudioUnlock();

if (soundBtn) {
  soundBtn.onclick = e => {
    e.stopPropagation();
    const isMuted = SoundFX.toggleMute();
    soundBtn.classList.toggle("muted", isMuted);
    if (!isMuted) SoundFX.playPop();
  };
}

const COUPON_ICONS = {
  icecream: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M22 30 L42 30 L33.5 56 Q32 59 30.5 56 Z" fill="#f7c88a" stroke="#b97b42" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M25 36 L39 36 M27 43 L37 43 M30 30 L32 54" stroke="#d89758" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="25" cy="25" r="9.5" fill="#ffb3c9" stroke="#c95c84" stroke-width="2.2"/>
      <circle cx="39" cy="25" r="9.5" fill="#fff6e6" stroke="#c9a581" stroke-width="2.2"/>
      <circle cx="32" cy="18" r="10" fill="#ff85ad" stroke="#c93f6d" stroke-width="2.2"/>
      <path d="M27 14 Q30 11 33 13" fill="none" stroke="#ffd4e3" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="33" cy="8.5" r="3.2" fill="#d93b68" stroke="#8f2042" stroke-width="1.6"/>
    </svg>`,
  chocolate: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-12 32 32)">
        <rect x="16" y="8" width="32" height="48" rx="4.5" fill="#6b3e2e" stroke="#45251a" stroke-width="2.4"/>
        <g fill="#7d4a38" stroke="#4f2d21" stroke-width="1.5">
          <rect x="20" y="12" width="10" height="8" rx="1.5"/>
          <rect x="34" y="12" width="10" height="8" rx="1.5"/>
          <rect x="20" y="23" width="10" height="8" rx="1.5"/>
          <rect x="34" y="23" width="10" height="8" rx="1.5"/>
        </g>
        <path d="M22 14 L26 14 M36 14 L40 14 M22 25 L26 25" stroke="#a66d57" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M14 33 L24 29 L33 35 L42 29 L50 33 L50 37 L14 37 Z" fill="#ffd166" stroke="#c98e20" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="14" y="34" width="36" height="23" rx="4" fill="#ff7fa8" stroke="#c93f6d" stroke-width="2.3"/>
        <path d="M20 41 L44 41" stroke="#ffc2d6" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="32" cy="48.5" r="3.5" fill="#fff5f8"/>
      </g>
    </svg>`,
  coffee: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M24 17 Q21 12 25 8 M33 16 Q30 11 34 7 M42 17 Q39 12 43 8" fill="none" stroke="#c98aa2" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M44 27 H49 A6 6 0 0 1 49 41 H44" fill="none" stroke="#c93f6d" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M16 24 H45 V38 A14 14 0 0 1 16 38 Z" fill="#ff9ebb" stroke="#c93f6d" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="30.5" cy="24" rx="14.5" ry="4.5" fill="#8b553e" stroke="#5a3222" stroke-width="2"/>
      <path d="M27.5 23.5 C27.5 22 30 22 30.5 23.5 C31 22 33.5 22 33.5 23.5 C33.5 25 30.5 26.5 30.5 26.5 C30.5 26.5 27.5 25 27.5 23.5 Z" fill="#fff5eb"/>
      <ellipse cx="30.5" cy="53" rx="19" ry="4" fill="#fff5f8" stroke="#e4a2b9" stroke-width="2"/>
    </svg>`,
  cake: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="52" rx="22" ry="5" fill="#fff5f8" stroke="#e4a2b9" stroke-width="2"/>
      <path d="M15 31 L49 25 L49 48 L15 48 Z" fill="#ffe1b0" stroke="#c48a52" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M15 38 L49 36 V41 L15 43 Z" fill="#ff9ebb"/>
      <path d="M14 31 Q20 36 26 31 Q32 36 38 30 Q44 35 50 28 L49 24 L15 29 Z" fill="#fffdfb" stroke="#e0b2c2" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="20" r="5.5" fill="#ff5c8a" stroke="#b82954" stroke-width="2"/>
      <path d="M32 14 Q36 10 39 13" fill="none" stroke="#7ab86b" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
  walk: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="18" ry="4.5" fill="#bfe2b2"/>
      <rect x="29" y="34" width="6" height="20" rx="2.5" fill="#8f5f48" stroke="#5e3c2c" stroke-width="2"/>
      <circle cx="22" cy="30" r="10.5" fill="#a8dba0" stroke="#6aa362" stroke-width="2.2"/>
      <circle cx="42" cy="30" r="10.5" fill="#a8dba0" stroke="#6aa362" stroke-width="2.2"/>
      <circle cx="32" cy="20" r="12.5" fill="#bde8b5" stroke="#6aa362" stroke-width="2.2"/>
      <circle cx="25" cy="23" r="2.6" fill="#ff8fb3"/>
      <circle cx="38" cy="26" r="2.6" fill="#ff8fb3"/>
      <circle cx="33" cy="15" r="2.4" fill="#ffd166"/>
    </svg>`,
  movie: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="24" cy="21" r="6" fill="#fff6d6" stroke="#d9a94e" stroke-width="2"/>
      <circle cx="32" cy="17" r="6.5" fill="#fffaf0" stroke="#d9a94e" stroke-width="2"/>
      <circle cx="40" cy="21" r="6" fill="#fff6d6" stroke="#d9a94e" stroke-width="2"/>
      <path d="M18 24 H46 L42 54 H22 Z" fill="#fffdfb" stroke="#c93f6d" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M25 25 L26.5 53 M32 25 V53 M39 25 L37.5 53" stroke="#ff7fa8" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M16 24 H48" stroke="#c93f6d" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`
};

const MINI_ICONS = {
  envelope: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.5-9A5.4 5.4 0 0 1 12 6.6a5.4 5.4 0 0 1 9.5 4.9c-2 4.3-9.5 9-9.5 9z"/></svg>`,
  replay: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`
};

function getCouponIcon(id) {
  return COUPON_ICONS[id] || COUPON_ICONS.chocolate;
}

async function say(text) {
  const id = ++run;
  const el = $("bubble");
  el.textContent = "";
  for (const ch of text) {
    if (id !== run) return;
    el.textContent += ch;
    await wait(24);
  }
}

function button(label, fn, main, iconSvg = "") {
  const b = document.createElement("button");
  b.className = "btn fade-in" + (main ? " main" : "");
  if (iconSvg) {
    b.innerHTML = iconSvg;
    const span = document.createElement("span");
    span.textContent = label;
    b.append(span);
  } else {
    b.textContent = label;
  }
  b.onclick = fn;
  panel.append(b);
  return b;
}

function act(cls) {
  sheep.classList.remove(cls);
  void sheep.offsetWidth;
  sheep.classList.add(cls);
  setTimeout(() => sheep.classList.remove(cls), 950);
}

async function move(list, duration = 1100, easing = "cubic-bezier(.42, 0, .58, 1)") {
  sheep.classList.add("walk");
  list.forEach(([el, x]) => {
    el.style.transition = `left ${duration}ms ${easing}, bottom 350ms ease`;
    el.style.left = x + "%";
  });
  await wait(duration + 40);
  sheep.classList.remove("walk");
}

function nextFrom(list, idx) {
  return list[idx % list.length];
}

function showSheepPop(text) {
  if (!sheepPop) return;
  const tag = document.createElement("span");
  tag.className = "pop-tag";
  tag.innerHTML = MINI_ICONS.heart + "<span></span>";
  tag.querySelector("span").textContent = text;
  sheepPop.append(tag);
  setTimeout(() => tag.remove(), 1100);
}

function petSheep() {
  SoundFX.unlock();
  SoundFX.playBaa(0.98 + Math.random() * 0.08);
  act("hop");
  sheep.classList.add("pet");
  clearTimeout(petTimer);
  petTimer = setTimeout(() => sheep.classList.remove("pet"), 750);

  if (sheep.classList.contains("eyes-closed")) {
    showSheepPop("Не подглядываю!");
    say("Бе-е-е! Я честно закрыла глаза и не подглядываю!");
    petIdx++;
    return;
  }

  const tags = ["Бе-е!", "Щекотно!", "Мягко!", "Ур-бе-е!"];
  showSheepPop(tags[petIdx % tags.length]);

  const replies = SHEEP_REPLIES[phase];
  if (replies && replies.length) {
    say(replies[petIdx % replies.length]);
  }
  petIdx++;
}

gift.onclick = async () => {
  SoundFX.unlock();
  if (busy) return;
  SoundFX.playPop();
  if (phase === "start") return refuse();
  if (phase === "ready") return openGift();
};

sheep.onclick = () => {
  SoundFX.unlock();
  if (busy) return;
  petSheep();
};

async function refuse() {
  busy = true;
  phase = "quiz";
  act("no");
  SoundFX.playBaa(0.94);
  await say("Э-э-э, нет! Сначала ответь на вопросы.");
  await wait(380);

  await move([[sheep, 49]], 750, "cubic-bezier(.35, 0, .4, 1)");
  sheep.classList.add("push");
  gift.classList.add("pushed-right");
  await wait(260);

  SoundFX.playBaa(0.9);
  say("Пых… пых… тяжёлый какой!");
  await move([[sheep, 114], [gift, 132]], 1900, "cubic-bezier(.32, .04, .28, 1)");

  sheep.classList.remove("push");
  gift.classList.remove("pushed-right");
  await wait(320);

  sheep.classList.add("flip");
  await move([[sheep, 50]], 1150);
  sheep.classList.remove("flip");
  busy = false;
  ask(0);
}

function ask(i) {
  panel.textContent = "";
  if (i === QUESTIONS.length) return bringBack();

  const dots = document.createElement("div");
  dots.className = "quiz-dots fade-in";
  dots.setAttribute("aria-hidden", "true");
  QUESTIONS.forEach((_, idx) => {
    const d = document.createElement("span");
    d.className = "quiz-dot" + (idx < i ? " done" : idx === i ? " current" : "");
    dots.append(d);
  });
  panel.append(dots);

  const Q = QUESTIONS[i];
  say(Q.q);
  Q.a.forEach((text, k) => button(text, async () => {
    SoundFX.unlock();
    if (busy) return;
    if (Q.ok.includes(k)) {
      busy = true;
      SoundFX.playCorrect();
      act("hop");
      const hitText = Q.hit || nextFrom(HIT_REPLIES, hitIdx++);
      await say(hitText);
      await wait(700);
      busy = false;
      ask(i + 1);
    } else {
      SoundFX.playWrong();
      SoundFX.playBaa(0.95);
      act("no");
      const missText = (Q.miss && Q.miss[k]) || nextFrom(MISS_REPLIES, missIdx++);
      say(missText);
    }
  }));
}

async function bringBack() {
  busy = true;
  await say("Ну ла-а-адно… Заслужила.");
  await move([[sheep, 118]], 1150);

  gift.style.transition = "none";
  gift.style.left = "118%";
  sheep.style.transition = "none";
  sheep.style.left = "136%";
  void gift.offsetWidth;

  sheep.classList.add("flip", "push");
  gift.classList.add("pushed-left");
  SoundFX.playBaa(1.04);
  await wait(120);

  await move([[gift, 65], [sheep, 82]], 1900, "cubic-bezier(.32, .04, .28, 1)");

  sheep.classList.remove("push");
  gift.classList.remove("pushed-left");
  await wait(240);

  sheep.style.zIndex = "1";
  sheep.style.bottom = "36px";
  await move([[sheep, 35]], 1050);
  sheep.style.bottom = "";
  sheep.style.zIndex = "";
  sheep.classList.remove("flip");

  phase = "ready";
  busy = false;
  say("Держи, " + NAME + ". Открывай!");
  button("Открыть подарок", () => gift.onclick(), true);
}

function createCouponTicket(coupon) {
  const ticket = document.createElement("article");
  ticket.className = "coupon-ticket fade-in";
  ticket.setAttribute("aria-label", "Купон: " + coupon.title);

  ticket.innerHTML = `
    <svg class="ticket-bg" viewBox="0 0 420 176" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="pinkTicketGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff0f6"/>
          <stop offset="55%" stop-color="#ffd8e8"/>
          <stop offset="100%" stop-color="#ffc3dc"/>
        </linearGradient>
      </defs>
      <path d="M18 2 H288 A10 10 0 0 0 308 2 H402 Q418 2 418 18 V158 Q418 174 402 174 H308 A10 10 0 0 0 288 174 H18 Q2 174 2 158 V18 Q2 2 18 2 Z"
            fill="url(#pinkTicketGrad)" stroke="#e586aa" stroke-width="2.4"/>
      <rect x="10" y="10" width="400" height="156" rx="11" fill="none" stroke="#fff9fc" stroke-width="1.6" stroke-dasharray="5 4" opacity=".9"/>
      <line x1="298" y1="15" x2="298" y2="161" stroke="#e281a6" stroke-width="2" stroke-dasharray="5 5"/>
    </svg>

    <div class="ticket-main">
      <span class="ticket-badge">Подарочный купон</span>
      <div class="ticket-center">
        <div class="ticket-medallion">${getCouponIcon(coupon.id)}</div>
        <div class="ticket-info">
          <h3 class="ticket-title"></h3>
          <p class="ticket-for"></p>
          <p class="ticket-desc">Плитка любимого лакомства в любой день</p>
        </div>
      </div>
      <div class="ticket-note">Действует бессрочно • При предъявлении улыбки</div>
    </div>

    <div class="ticket-stub">
      <span class="ticket-serial">№ 001</span>
      <div class="ticket-stamp">
        ${MINI_ICONS.heart}
        <span>ОДОБРЕНО<br>ОВЕЧКОЙ</span>
      </div>
      <svg class="ticket-barcode" viewBox="0 0 68 22" aria-hidden="true">
        <g fill="#6b3e58">
          <rect x="2" y="2" width="3" height="18"/>
          <rect x="8" y="2" width="1.8" height="18"/>
          <rect x="12" y="2" width="4" height="18"/>
          <rect x="19" y="2" width="2" height="18"/>
          <rect x="24" y="2" width="3.5" height="18"/>
          <rect x="30" y="2" width="1.8" height="18"/>
          <rect x="35" y="2" width="4" height="18"/>
          <rect x="42" y="2" width="2.2" height="18"/>
          <rect x="47" y="2" width="3" height="18"/>
          <rect x="53" y="2" width="1.8" height="18"/>
          <rect x="58" y="2" width="3.5" height="18"/>
          <rect x="64" y="2" width="2" height="18"/>
        </g>
      </svg>
    </div>`;

  ticket.querySelector(".ticket-title").textContent = coupon.title;
  ticket.querySelector(".ticket-for").textContent = "Для: " + NAME;
  return ticket;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawChocolateArt(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.21);

  // Плитка шоколада
  ctx.fillStyle = "#6b3e2e";
  ctx.strokeStyle = "#45251a";
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -30, -44, 60, 88, 8);
  ctx.fill();
  ctx.stroke();

  // Дольки
  ctx.fillStyle = "#7d4a38";
  ctx.strokeStyle = "#4f2d21";
  ctx.lineWidth = 2.6;
  [-22, 4].forEach(dx => {
    [-36, -15].forEach(dy => {
      drawRoundedRect(ctx, dx, dy, 18, 15, 3);
      ctx.fill();
      ctx.stroke();
    });
  });

  // Золотая фольга
  ctx.fillStyle = "#ffd166";
  ctx.strokeStyle = "#c98e20";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(-14, -3);
  ctx.lineTo(2, 8);
  ctx.lineTo(18, -3);
  ctx.lineTo(34, 4);
  ctx.lineTo(34, 14);
  ctx.lineTo(-34, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Розовая обёртка
  ctx.fillStyle = "#ff7fa8";
  ctx.strokeStyle = "#c93f6d";
  ctx.lineWidth = 3.8;
  drawRoundedRect(ctx, -34, 6, 68, 42, 7);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#ffc2d6";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, 19);
  ctx.lineTo(22, 19);
  ctx.stroke();

  ctx.fillStyle = "#fff5f8";
  ctx.beginPath();
  ctx.arc(0, 33, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

async function downloadCoupon(coupon, btn) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 920;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");

  const x = 20, y = 20, w = 880, h = 360, r = 28, perfX = 648, notch = 19;

  // Контур реального билета с вырезами
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(perfX - notch, y);
  ctx.arc(perfX, y, notch, Math.PI, 0, true);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(perfX + notch, y + h);
  ctx.arc(perfX, y + h, notch, 0, Math.PI, true);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#fff0f6");
  grad.addColorStop(0.55, "#ffd8e8");
  grad.addColorStop(1, "#ffc3dc");

  ctx.save();
  ctx.shadowColor = "rgba(164, 58, 102, 0.2)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#e586aa";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Внутренняя пунктирная рамка и линия отрыва
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "rgba(255, 249, 252, 0.92)";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x + 16, y + 16, w - 32, h - 32, 20);
  ctx.stroke();

  ctx.strokeStyle = "#e281a6";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(perfX, y + 26);
  ctx.lineTo(perfX, y + h - 26);
  ctx.stroke();
  ctx.restore();

  // Бейдж
  ctx.fillStyle = "rgba(255, 253, 251, 0.9)";
  ctx.strokeStyle = "#ef9cba";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 56, 54, 244, 34, 17);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#c93f6d";
  ctx.font = "800 16px Nunito, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ПОДАРОЧНЫЙ КУПОН", 178, 72);

  // Медальон и шоколадка
  ctx.fillStyle = "#fffdfb";
  ctx.strokeStyle = "#f09fba";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(124, 198, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawChocolateArt(ctx, 124, 198);

  // Тексты купона
  ctx.textAlign = "left";
  ctx.fillStyle = "#4a2f45";
  ctx.font = "800 34px Nunito, system-ui, sans-serif";
  ctx.fillText(coupon.title, 214, 162);

  ctx.fillStyle = "#c93f6d";
  ctx.font = "800 23px Nunito, system-ui, sans-serif";
  ctx.fillText("Для: " + NAME, 214, 204);

  ctx.fillStyle = "#7b5973";
  ctx.font = "600 18px Nunito, system-ui, sans-serif";
  ctx.fillText("Плитка любимого лакомства в любой день", 214, 240);

  ctx.fillStyle = "#8f5c78";
  ctx.font = "700 15px Nunito, system-ui, sans-serif";
  ctx.fillText("Действует бессрочно • При предъявлении улыбки", 56, 336);

  // Корешок справа
  ctx.textAlign = "center";
  ctx.fillStyle = "#c93f6d";
  ctx.font = "800 18px Nunito, system-ui, sans-serif";
  ctx.fillText("№ 001", 774, 70);

  // Круглая печать
  ctx.save();
  ctx.translate(774, 190);
  ctx.rotate(-0.18);
  ctx.fillStyle = "rgba(255, 253, 251, 0.65)";
  ctx.strokeStyle = "#c93f6d";
  ctx.lineWidth = 3.5;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#c93f6d";
  ctx.font = "800 14px Nunito, system-ui, sans-serif";
  ctx.fillText("♥", 0, -24);
  ctx.fillText("ОДОБРЕНО", 0, 2);
  ctx.fillText("ОВЕЧКОЙ", 0, 20);
  ctx.restore();

  // Штрих-код
  const bars = [5, 3, 7, 3.5, 6, 3, 7, 4, 5, 3, 6, 3.5];
  let bx = 706;
  ctx.fillStyle = "#6b3e58";
  bars.forEach((bw, idx) => {
    ctx.fillRect(bx, 304, bw, 36);
    bx += bw + (idx % 2 ? 6 : 4);
  });

  const link = document.createElement("a");
  link.download = "kupon-farangiz-shokolad.png";
  if (canvas.toBlob) {
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  } else {
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  const label = btn.querySelector("span");
  if (label) {
    const prev = label.textContent;
    label.textContent = "Сохранено!";
    setTimeout(() => {
      label.textContent = prev;
    }, 1800);
  }
}

async function openGift() {
  busy = true;
  phase = "reel";
  panel.textContent = "";
  gift.classList.add("opened");
  act("hop");
  await say("Внутри купоны! Крутить можно один раз.");

  const reel = document.createElement("div");
  reel.className = "reel fade-in";
  const strip = document.createElement("div");
  strip.className = "strip";
  reel.append(strip);
  panel.append(reel);

  // Всегда выпадает шоколадка
  const winIndex = COUPONS.findIndex(c => c.id === "chocolate" || /шоколад/i.test(c.title));
  const win = winIndex >= 0 ? winIndex : 0;
  const target = COUPONS.length * 6 + win;

  for (let i = 0; i < target + 6; i++) {
    const coupon = COUPONS[i % COUPONS.length];
    const card = document.createElement("div");
    const icon = document.createElement("div");
    const title = document.createElement("span");
    card.className = "card";
    icon.className = "card-icon";
    icon.innerHTML = getCouponIcon(coupon.id);
    title.textContent = coupon.title;
    card.append(icon, title);
    strip.append(card);
  }

  const startSlot = (win + 1) % COUPONS.length;
  const pos = i => "translateX(" + (reel.clientWidth / 2 - (i * 112 + 56)) + "px)";
  strip.style.transform = pos(startSlot);

  const spin = button("Крутить", async () => {
    spin.disabled = true;
    SoundFX.playPop();
    say("Крути-крути…");
    strip.style.transition = "transform 5s cubic-bezier(.12,.7,.15,1)";
    strip.style.transform = pos(target);

    [90, 180, 275, 380, 495, 625, 770, 940, 1135, 1360, 1620, 1920, 2270, 2680, 3160, 3720, 4360].forEach(t => {
      setTimeout(() => {
        if (phase === "reel") SoundFX.playTick();
      }, t);
    });

    await wait(5250);
    spin.remove();
    SoundFX.playWin();

    const wonCoupon = COUPONS[win];
    const ticket = createCouponTicket(wonCoupon);
    panel.append(ticket);

    const actions = document.createElement("div");
    actions.className = "ticket-actions fade-in";
    panel.append(actions);

    const dlBtn = document.createElement("button");
    dlBtn.className = "btn";
    dlBtn.innerHTML = MINI_ICONS.download + "<span>Скачать купон</span>";
    dlBtn.onclick = () => {
      SoundFX.playPop();
      downloadCoupon(wonCoupon, dlBtn);
    };

    const nextBtn = document.createElement("button");
    nextBtn.className = "btn main";
    nextBtn.textContent = "Дальше";
    nextBtn.onclick = () => {
      SoundFX.playPop();
      congratulate();
    };

    actions.append(dlBtn, nextBtn);

    act("hop");
    say("Ого, шоколадка! Можешь скачать купон или сделать скриншот.");
  }, true);

  busy = false;
}

async function congratulate() {
  panel.textContent = "";
  phase = "end";
  gift.hidden = true;
  if (stageBox) stageBox.classList.add("sunset");
  await move([[sheep, 50]], 800);
  sheep.classList.add("party");
  act("hop");
  SoundFX.playWin();
  SoundFX.playBaa(1.08);
  confetti();
  await say("С днём рождения, " + NAME + "! Загадай самое заветное желание…");
  startCake();
}

function startCake() {
  panel.textContent = "";

  const card = document.createElement("div");
  card.className = "cake-card fade-in";

  const candleXs = [82, 111, 140, 169, 198];
  const candleColors = ["#ff7fa8", "#8fb8f0", "#ffd166", "#a8dba0", "#ff9ebb"];
  const candlesSvg = candleXs.map((cx, i) => `
    <g class="candle-hit" data-candle="${i}" role="button" tabindex="0" aria-label="Свеча ${i + 1}">
      <rect x="${cx - 14}" y="-6" width="28" height="72" fill="transparent"/>
      <circle class="flame-halo" cx="${cx}" cy="18" r="18" fill="url(#flameGlow)"/>
      <rect x="${cx - 5.5}" y="30" width="11" height="33" rx="3.5" fill="${candleColors[i]}" stroke="#7b5973" stroke-width="1.8"/>
      <path d="M${cx - 4.5} 40 L${cx + 4.5} 36 M${cx - 4.5} 50 L${cx + 4.5} 46 M${cx - 4.5} 58 L${cx + 4.5} 55" stroke="#fffdfb" stroke-width="1.8" stroke-linecap="round" opacity=".82"/>
      <line x1="${cx}" y1="30" x2="${cx}" y2="23" stroke="#4a2f45" stroke-width="2" stroke-linecap="round"/>
      <g class="flame">
        <path d="M${cx} 4 C${cx - 7} 14 ${cx - 5.5} 24 ${cx} 24 C${cx + 5.5} 24 ${cx + 7} 14 ${cx} 4 Z" fill="#ff9f1c"/>
        <path d="M${cx} 11 C${cx - 3.4} 17 ${cx - 2.6} 22 ${cx} 22 C${cx + 2.6} 22 ${cx + 3.4} 17 ${cx} 11 Z" fill="#fff6bd"/>
      </g>
      <path class="smoke" d="M${cx} 23 Q${cx - 6} 14 ${cx + 3} 8 Q${cx + 7} 2 ${cx - 2} -6" fill="none" stroke="#c8b3c2" stroke-width="2.2" stroke-linecap="round"/>
      <path class="wish-star" d="M${cx} -2 L${cx + 2.2} 3.2 L${cx + 7.5} 5.4 L${cx + 2.2} 7.6 L${cx} 12.8 L${cx - 2.2} 7.6 L${cx - 7.5} 5.4 L${cx - 2.2} 3.2 Z" fill="#ffd166" stroke="#d99a26" stroke-width="1"/>
    </g>
  `).join("");

  card.innerHTML = `
    <svg class="cake-svg" viewBox="0 0 280 186" aria-label="Праздничный торт со свечами">
      <defs>
        <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffe082" stop-opacity=".85"/>
          <stop offset="55%" stop-color="#ffd166" stop-opacity=".28"/>
          <stop offset="100%" stop-color="#ffd166" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Тень и подставка -->
      <ellipse cx="140" cy="176" rx="72" ry="7" fill="#d99ab2" opacity=".32"/>
      <path d="M124 148 L156 148 L166 172 Q140 178 114 172 Z" fill="#fffdfb" stroke="#e4a2b9" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="140" cy="146" rx="108" ry="11" fill="#fffdfb" stroke="#e4a2b9" stroke-width="2.4"/>
      <ellipse cx="140" cy="146" rx="96" ry="6.5" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-dasharray="6 4"/>

      <!-- Нижний ярус торта -->
      <rect x="46" y="96" width="188" height="48" rx="14" fill="#ffd4e3" stroke="#d97ca0" stroke-width="2.4"/>
      <rect x="48" y="118" width="184" height="7" fill="#fff5f8" opacity=".85"/>
      <path d="M46 101 Q62 115 78 101 Q94 116 110 101 Q126 115 142 101 Q158 116 174 101 Q190 115 206 101 Q220 113 234 100 L232 94 L48 94 Z"
            fill="#ff8fb3" stroke="#d96b92" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 100 Q65 106 72 101 M124 100 Q131 106 138 101 M192 100 Q199 106 206 101" fill="none" stroke="#ffc7da" stroke-width="2" stroke-linecap="round"/>

      <!-- Бусины крема по нижнему краю -->
      <g fill="#fffdfb" stroke="#e4a2b9" stroke-width="1.6">
        <circle cx="58" cy="142" r="5"/><circle cx="72" cy="143" r="5"/><circle cx="86" cy="144" r="5"/>
        <circle cx="100" cy="144.5" r="5"/><circle cx="114" cy="145" r="5"/><circle cx="128" cy="145" r="5"/>
        <circle cx="142" cy="145" r="5"/><circle cx="156" cy="145" r="5"/><circle cx="170" cy="144.5" r="5"/>
        <circle cx="184" cy="144" r="5"/><circle cx="198" cy="143" r="5"/><circle cx="212" cy="142" r="5"/>
        <circle cx="223" cy="141" r="4.5"/>
      </g>

      <!-- Шоколадное сердечко спереди -->
      <path d="M140 118 C140 112 150 112 150 118 C150 124 140 130 140 130 C140 130 130 124 130 118 C130 112 140 112 140 118 Z"
            fill="#7d4a38" stroke="#4f2d21" stroke-width="1.8"/>

      <!-- Верхний ярус торта -->
      <rect x="68" y="60" width="144" height="38" rx="12" fill="#fff0d6" stroke="#d9a16c" stroke-width="2.2"/>
      <path d="M68 65 Q82 77 96 65 Q110 78 124 65 Q138 78 152 65 Q166 78 180 65 Q194 77 212 64 L210 58 L70 58 Z"
            fill="#fffdfb" stroke="#e4a2b9" stroke-width="2" stroke-linejoin="round"/>

      <!-- Посыпка и бусинки -->
      <g stroke-linecap="round" stroke-width="2.4">
        <line x1="88" y1="81" x2="94" y2="83" stroke="#ff7fa8"/>
        <line x1="112" y1="86" x2="117" y2="83" stroke="#8fb8f0"/>
        <line x1="164" y1="84" x2="170" y2="86" stroke="#ff7fa8"/>
        <line x1="186" y1="80" x2="191" y2="83" stroke="#ffd166"/>
      </g>
      <circle cx="102" cy="126" r="3" fill="#ffd166"/>
      <circle cx="178" cy="126" r="3" fill="#ffd166"/>

      <!-- Клубнички по краям верхнего яруса -->
      <g transform="translate(70 54)">
        <path d="M0 0 C-7 0 -8 10 0 13 C8 10 7 0 0 0 Z" fill="#ff5c8a" stroke="#b82954" stroke-width="1.6"/>
        <path d="M-4 0 Q0 -4 4 0" fill="none" stroke="#7ab86b" stroke-width="2" stroke-linecap="round"/>
        <circle cx="-2" cy="5" r=".9" fill="#ffe599"/><circle cx="2" cy="7" r=".9" fill="#ffe599"/>
      </g>
      <g transform="translate(210 54)">
        <path d="M0 0 C-7 0 -8 10 0 13 C8 10 7 0 0 0 Z" fill="#ff5c8a" stroke="#b82954" stroke-width="1.6"/>
        <path d="M-4 0 Q0 -4 4 0" fill="none" stroke="#7ab86b" stroke-width="2" stroke-linecap="round"/>
        <circle cx="-2" cy="5" r=".9" fill="#ffe599"/><circle cx="2" cy="7" r=".9" fill="#ffe599"/>
      </g>

      ${candlesSvg}
    </svg>`;

  panel.append(card);

  const cakeSvg = card.querySelector(".cake-svg");
  const candles = Array.from(card.querySelectorAll(".candle-hit"));
  let remaining = candles.length;
  let cakeDone = false;

  function blowCandle(el) {
    if (cakeDone || el.classList.contains("out")) return;
    el.classList.add("out");
    SoundFX.playBlow();
    cakeSvg.classList.remove("cake-bounce");
    void cakeSvg.offsetWidth;
    cakeSvg.classList.add("cake-bounce");
    remaining--;

    if (remaining > 0) return;

    cakeDone = true;
    card.classList.add("all-out");
    act("hop");
    SoundFX.playWin();
    confetti();
    say("Ура! Желание точно сбудется! А ещё тебе тут письмо оставили…");

    setTimeout(() => {
      button("Открыть письмо", () => {
        SoundFX.playPop();
        letter();
      }, true, MINI_ICONS.envelope);
    }, 650);
  }

  candles.forEach(c => {
    c.addEventListener("click", e => {
      e.stopPropagation();
      SoundFX.unlock();
      blowCandle(c);
    });
    c.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        SoundFX.unlock();
        blowCandle(c);
      }
    });
  });

  card.addEventListener("click", () => {
    if (cakeDone) return;
    SoundFX.unlock();
    const nextLit = candles.find(c => !c.classList.contains("out"));
    if (nextLit) blowCandle(nextLit);
  });
}

function createPolaroid() {
  const wrap = document.createElement("figure");
  wrap.className = "polaroid";
  wrap.innerHTML = `
    <div class="polaroid-tape" aria-hidden="true"></div>
    <div class="polaroid-frame">
      <svg viewBox="0 0 200 150" aria-hidden="true">
        <circle cx="34" cy="30" r="14" fill="#ffe184" opacity=".9"/>
        <path d="M0 100 Q60 88 120 98 T200 94 L200 150 L0 150 Z" fill="#bfe2b2"/>
        <!-- Мини-овечка на память -->
        <g transform="translate(56 26) scale(0.76)">
          <g fill="#6b4a5e" stroke="#4a2f45" stroke-width="2">
            <rect x="38" y="94" width="10" height="20" rx="5"/>
            <rect x="52" y="96" width="10" height="20" rx="5"/>
            <rect x="68" y="96" width="10" height="20" rx="5"/>
            <rect x="82" y="94" width="10" height="20" rx="5"/>
          </g>
          <g fill="#fffdfb" stroke="#e4c2ce" stroke-width="2.8">
            <circle cx="33" cy="79" r="18"/><circle cx="48" cy="92" r="17"/>
            <circle cx="74" cy="94" r="18"/><circle cx="96" cy="79" r="18"/>
            <circle cx="95" cy="56" r="18"/><circle cx="77" cy="40" r="19"/>
            <circle cx="50" cy="40" r="19"/><circle cx="32" cy="57" r="18"/>
          </g>
          <ellipse cx="64" cy="70" rx="40" ry="34" fill="#fffdfb"/>
          <ellipse cx="64" cy="73" rx="30" ry="25" fill="#ffe3d6" stroke="#edd0c4" stroke-width="2"/>
          <g fill="#fffdfb" stroke="#e4c2ce" stroke-width="2">
            <circle cx="51" cy="50" r="10"/><circle cx="64" cy="47" r="11"/><circle cx="77" cy="51" r="9.5"/>
          </g>
          <path d="M46 72 Q52 65 58 72 M70 72 Q76 65 82 72" stroke="#3b2336" stroke-width="2.8" stroke-linecap="round" fill="none"/>
          <ellipse cx="43" cy="80" rx="6" ry="3.8" fill="#ff9db5" opacity=".8"/>
          <ellipse cx="85" cy="80" rx="6" ry="3.8" fill="#ff9db5" opacity=".8"/>
          <path d="M58 81 q3 5 6 0 q3 5 6 0" fill="none" stroke="#6b4a5e" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M35 34 L42 0 L59 28 Z" fill="#8fb8f0" stroke="#5e7eb0" stroke-width="2"/>
          <circle cx="42" cy="0" r="6" fill="#ffd166" stroke="#d99a26" stroke-width="1.8"/>
        </g>
        <path d="M158 44c0-5 7-5 7 0c0 5-7 9-7 9s-7-4-7-9c0-5 7-5 7 0z" fill="#ff7fa8"/>
      </svg>
    </div>
    <figcaption class="polaroid-caption"></figcaption>`;
  wrap.querySelector(".polaroid-caption").textContent = typeof POLAROID_CAPTION === "string" ? POLAROID_CAPTION : "С днём рождения, " + NAME + "!";
  return wrap;
}

function getLetterParagraphs() {
  if (typeof LETTER_TEXT === "string" && LETTER_TEXT.trim()) {
    return LETTER_TEXT.trim().split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  }
  return [NAME + ", с днём рождения!"];
}

async function downloadLetter(btn) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const lines = getLetterParagraphs();

  const width = 920;
  const maxTextW = 740;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = "600 38px Caveat, cursive";

  const wrapped = [];
  lines.forEach((paragraph, pIdx) => {
    paragraph.split("\n").forEach(subLine => {
      const words = subLine.trim().split(/\s+/);
      let cur = "";
      words.forEach(w => {
        const test = cur ? cur + " " + w : w;
        if (probe.measureText(test).width > maxTextW && cur) {
          wrapped.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      });
      if (cur) wrapped.push(cur);
    });
    if (pIdx < lines.length - 1) wrapped.push("");
  });

  const lineH = 50;
  const padTop = 140;
  const padBottom = 100;
  const height = Math.max(620, padTop + wrapped.length * lineH + padBottom);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffe8f0";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.shadowColor = "rgba(124, 54, 86, 0.14)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#fffdfb";
  drawRoundedRect(ctx, 40, 36, width - 80, height - 72, 28);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#f4c6d5";
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 40, 36, width - 80, height - 72, 28);
  ctx.stroke();

  // Линовка листа
  ctx.strokeStyle = "#f8e3eb";
  ctx.lineWidth = 2;
  for (let ly = padTop + 14; ly < height - 68; ly += lineH) {
    ctx.beginPath();
    ctx.moveTo(82, ly);
    ctx.lineTo(width - 82, ly);
    ctx.stroke();
  }

  // Заголовок-сердечко
  ctx.fillStyle = "#c93f6d";
  ctx.font = "800 20px Nunito, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ПИСЬМО ДЛЯ " + NAME.toUpperCase(), width / 2, 88);

  // Текст письма
  ctx.fillStyle = "#4a2f45";
  ctx.font = "600 38px Caveat, cursive";
  ctx.textAlign = "left";
  wrapped.forEach((txt, i) => {
    if (txt) ctx.fillText(txt, 88, padTop + i * lineH);
  });

  const link = document.createElement("a");
  link.download = "pismo-farangiz.png";
  if (canvas.toBlob) {
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  } else {
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  const label = btn.querySelector("span");
  if (label) {
    const prev = label.textContent;
    label.textContent = "Сохранено!";
    setTimeout(() => {
      label.textContent = prev;
    }, 1800);
  }
}

function restartGift() {
  SoundFX.playPop();
  busy = false;
  phase = "start";
  panel.textContent = "";

  if (stageBox) stageBox.classList.remove("sunset");
  sheep.classList.remove("party", "eyes-closed", "flip", "push", "pet", "walk", "hop", "no");
  sheep.style.transition = "none";
  sheep.style.left = "35%";
  sheep.style.bottom = "";
  sheep.style.zIndex = "";

  gift.hidden = false;
  gift.classList.remove("opened", "pushed-right", "pushed-left");
  gift.style.transition = "none";
  gift.style.left = "65%";

  void gift.offsetWidth;
  sheep.style.transition = "";
  gift.style.transition = "";

  say("Привет, " + NAME + "! Тут для тебя подарок. Нажми на него.");
}

async function letter() {
  panel.textContent = "";
  sheep.classList.add("eyes-closed");
  say("Читай, а я честно не подглядываю.");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    const stage = document.createElement("div");
    stage.className = "envelope-stage";
    stage.innerHTML = `
      <div class="envelope">
        <div class="env-back"></div>
        <div class="env-sheet">
          <div class="env-sheet-title"></div>
          <div class="env-sheet-line"></div>
          <div class="env-sheet-line"></div>
          <div class="env-sheet-line short"></div>
        </div>
        <div class="env-front">
          <svg viewBox="0 0 268 168" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 16 L134 96 L266 16 V152 Q266 166 252 166 H16 Q2 166 2 152 Z" fill="#ffd4e4" stroke="#e286a9" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M12 158 L104 94 M256 158 L164 94" stroke="#f0a3c1" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="env-flap">
          <svg viewBox="0 0 268 98" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 14 Q2 2 16 2 H252 Q266 2 266 14 L134 94 Z" fill="#ffc4da" stroke="#e286a9" stroke-width="2.5" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="env-seal">${MINI_ICONS.heart}</div>
        <div class="env-hearts" aria-hidden="true">
          <span class="env-heart" style="color:#ff7fa8;width:16px;height:16px">${MINI_ICONS.heart}</span>
          <span class="env-heart" style="color:#c93f6d;width:20px;height:20px">${MINI_ICONS.heart}</span>
          <span class="env-heart" style="color:#ff9ebb;width:14px;height:14px">${MINI_ICONS.heart}</span>
        </div>
      </div>`;

    stage.querySelector(".env-sheet-title").textContent = "Для " + NAME;
    panel.append(stage);

    const env = stage.querySelector(".envelope");
    await wait(320);
    SoundFX.playPaper();
    env.classList.add("unsealing");
    await wait(500);
    env.classList.add("pull-out");
    await wait(950);
    stage.classList.add("fading");
    await wait(330);
    stage.remove();
  }

  const box = document.createElement("article");
  box.className = "letter";
  box.append(createPolaroid());

  getLetterParagraphs().forEach((t, idx) => {
    const p = document.createElement("p");
    p.style.animationDelay = (0.14 + idx * 0.13) + "s";
    p.textContent = t;
    box.append(p);
  });
  panel.append(box);

  const actions = document.createElement("div");
  actions.className = "letter-actions fade-in";
  panel.append(actions);

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn";
  saveBtn.innerHTML = MINI_ICONS.download + "<span>Сохранить письмо</span>";
  saveBtn.onclick = () => {
    SoundFX.playPop();
    downloadLetter(saveBtn);
  };

  const replayBtn = document.createElement("button");
  replayBtn.className = "btn main";
  replayBtn.innerHTML = MINI_ICONS.replay + "<span>Пройти ещё раз</span>";
  replayBtn.onclick = restartGift;

  actions.append(saveBtn, replayBtn);
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("fx");
  const x = c.getContext("2d");
  c.width = innerWidth;
  c.height = innerHeight;
  const col = ["#ff7fa8", "#ffd166", "#8fb8f0", "#c93f6d", "#b5dba2"];
  const bits = Array.from({ length: 160 }, (_, i) => ({
    x: Math.random() * c.width,
    y: -Math.random() * c.height,
    v: 2 + Math.random() * 3,
    a: Math.random() * 6,
    c: col[i % col.length],
    round: i % 5 === 0
  }));
  let n = 0;
  (function frame() {
    x.clearRect(0, 0, c.width, c.height);
    bits.forEach(p => {
      p.y += p.v;
      p.a += .08;
      x.fillStyle = p.c;
      const px = p.x + Math.sin(p.a) * 12;
      if (p.round) {
        x.beginPath();
        x.arc(px, p.y, 4, 0, Math.PI * 2);
        x.fill();
      } else {
        x.fillRect(px, p.y, 8, 6);
      }
    });
    if (++n < 340) requestAnimationFrame(frame);
    else x.clearRect(0, 0, c.width, c.height);
  })();
}

say("Привет, " + NAME + "! Тут для тебя подарок. Нажми на него.");
