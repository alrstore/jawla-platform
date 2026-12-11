/** صور معركة الصور — 18 صورة أصلية جديدة مرسومة بالكود لهوية جولة.
 *  كل صورة مشهد SVG (800×560) من أشكال هندسية بسيطة، بمواضيع جديدة
 *  كلياً (أسد، ثعلب، أرنب، دب، تفاحة، كعكة، برتقالة، قلعة، برج، شاطئ،
 *  طائرة، قطار، مظلة، ساعة، جبل، وردة، شجرة، قوس قزح).
 *  لا صور خارجية ولا صور مولّدة. */

/* ---- أدوات رسم صغيرة ---- */

function bg(id: string, top: string, bottom: string): string {
  return `<defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="800" height="560" fill="url(#sky-${id})"/>`;
}

function disc(x: number, y: number, r: number, fill: string): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
}

function puff(x: number, y: number, s: number, fill = '#ffffff'): string {
  return `<g fill="${fill}" opacity=".92"><circle cx="${x}" cy="${y}" r="${30 * s}"/><circle cx="${x - 34 * s}" cy="${y + 10 * s}" r="${22 * s}"/><circle cx="${x + 34 * s}" cy="${y + 10 * s}" r="${24 * s}"/></g>`;
}

function water(y: number, fill: string): string {
  let p = `<path d="M0 ${y}`;
  for (let x = 0; x < 800; x += 80) p += ' q40 -18 80 0';
  return `${p} L800 560 L0 560 Z" fill="${fill}"/>`;
}

function ground(y: number, fill: string): string {
  return `<rect y="${y}" width="800" height="${560 - y}" fill="${fill}"/>`;
}

/* ---- المشاهد الـ 18 ---- */

const SCENES: Record<string, () => string> = {
  lion: () =>
    bg('lion', '#ffe3a3', '#fff6dd') +
    disc(680, 90, 46, '#ffd66b') +
    puff(150, 90, 1) +
    ground(440, '#e8c07a') +
    `<ellipse cx="400" cy="452" rx="280" ry="22" fill="#d9a95e"/>` +
    disc(400, 300, 150, '#d96f2e') +
    disc(305, 195, 26, '#d96f2e') + disc(305, 195, 14, '#f2b25c') +
    disc(495, 195, 26, '#d96f2e') + disc(495, 195, 14, '#f2b25c') +
    disc(400, 305, 102, '#f2b25c') +
    disc(360, 285, 11, '#3a2a18') + disc(440, 285, 11, '#3a2a18') +
    disc(364, 281, 3.5, '#ffffff') + disc(444, 281, 3.5, '#ffffff') +
    `<ellipse cx="375" cy="345" rx="26" ry="16" fill="#f8d08a"/><ellipse cx="425" cy="345" rx="26" ry="16" fill="#f8d08a"/>` +
    `<path d="M378 330 L422 330 L400 356 Z" fill="#8a4a22"/>` +
    `<path d="M400 356 q0 22 -22 22 M400 356 q0 22 22 22" stroke="#8a4a22" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M330 338 l-34 -6 M330 352 l-34 4 M470 338 l34 -6 M470 352 l34 4" stroke="#8a4a22" stroke-width="4" stroke-linecap="round"/>`,

  fox: () =>
    bg('fox', '#cfe8f5', '#eef9fc') +
    puff(140, 80, 1) + puff(640, 70, 0.8) +
    ground(450, '#8fbf6f') +
    `<path d="M290 250 L250 130 L360 210 Z" fill="#e07830"/>` +
    `<path d="M510 250 L550 130 L440 210 Z" fill="#e07830"/>` +
    `<path d="M292 232 L268 152 L340 205 Z" fill="#8a4a22"/>` +
    `<path d="M508 232 L532 152 L460 205 Z" fill="#8a4a22"/>` +
    `<path d="M400 190 L565 330 L400 470 L235 330 Z" fill="#e07830"/>` +
    `<path d="M400 330 L470 400 L400 460 L330 400 Z" fill="#ffffff"/>` +
    disc(350, 320, 10, '#22303c') + disc(450, 320, 10, '#22303c') +
    disc(353, 317, 3, '#ffffff') + disc(453, 317, 3, '#ffffff') +
    disc(400, 420, 14, '#22303c') +
    `<path d="M400 434 q0 18 -18 18 M400 434 q0 18 18 18" stroke="#22303c" stroke-width="4" fill="none" stroke-linecap="round"/>`,

  rabbit: () =>
    bg('rabbit', '#bfe3f2', '#eef9fc') +
    disc(110, 85, 40, '#ffd66b') + puff(620, 80, 1) +
    ground(452, '#8fbf6f') +
    `<ellipse cx="400" cy="470" rx="150" ry="18" fill="#7cab5c"/>` +
    `<ellipse cx="352" cy="215" rx="26" ry="95" fill="#ffffff" transform="rotate(-8 352 215)"/>` +
    `<ellipse cx="448" cy="215" rx="26" ry="95" fill="#ffffff" transform="rotate(8 448 215)"/>` +
    `<ellipse cx="352" cy="220" rx="13" ry="62" fill="#f2a0b5" transform="rotate(-8 352 220)"/>` +
    `<ellipse cx="448" cy="220" rx="13" ry="62" fill="#f2a0b5" transform="rotate(8 448 220)"/>` +
    `<ellipse cx="400" cy="400" rx="105" ry="95" fill="#ffffff"/>` +
    disc(400, 315, 62, '#ffffff') +
    disc(378, 308, 8, '#22303c') + disc(422, 308, 8, '#22303c') +
    `<path d="M392 330 L408 330 L400 342 Z" fill="#e0788a"/>` +
    `<path d="M400 342 q0 14 -14 14 M400 342 q0 14 14 14" stroke="#c98a95" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<path d="M330 330 l-30 -6 M330 344 l-30 4 M470 330 l30 -6 M470 344 l30 4" stroke="#c98a95" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M540 470 L600 400 L620 470 Z" fill="#e07830"/>` +
    `<path d="M600 400 q-6 -30 18 -44 M600 400 q14 -28 34 -30" stroke="#2e9e5b" stroke-width="10" fill="none" stroke-linecap="round"/>`,

  bear: () =>
    bg('bear', '#a8d8a8', '#e8f6e8') +
    disc(120, 90, 42, '#ffd66b') + puff(600, 80, 1) +
    `<rect x="620" y="250" width="30" height="210" fill="#8a5a36"/>` +
    disc(635, 240, 80, '#2e9e5b') + disc(585, 270, 55, '#3aa56b') + disc(685, 270, 55, '#3aa56b') +
    ground(460, '#7cab5c') +
    disc(400, 320, 130, '#8a5a36') +
    disc(300, 215, 30, '#8a5a36') + disc(300, 215, 16, '#c98d5f') +
    disc(500, 215, 30, '#8a5a36') + disc(500, 215, 16, '#c98d5f') +
    `<ellipse cx="400" cy="360" rx="58" ry="44" fill="#c98d5f"/>` +
    disc(362, 285, 11, '#22303c') + disc(438, 285, 11, '#22303c') +
    disc(365, 282, 3.5, '#ffffff') + disc(441, 282, 3.5, '#ffffff') +
    `<ellipse cx="400" cy="348" rx="20" ry="13" fill="#3a2a18"/>` +
    `<path d="M400 361 q0 16 -16 16 M400 361 q0 16 16 16" stroke="#3a2a18" stroke-width="4" fill="none" stroke-linecap="round"/>`,

  apple: () =>
    bg('apple', '#f6e3c5', '#fbf1de') +
    ground(440, '#c98d5f') +
    `<ellipse cx="400" cy="452" rx="220" ry="26" fill="#a96f3e"/>` +
    disc(400, 300, 130, '#d63a2f') +
    `<path d="M400 170 q-14 -44 6 -70" stroke="#8a5a36" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="452" cy="128" rx="42" ry="20" fill="#3e9e4f" transform="rotate(-28 452 128)"/>` +
    `<ellipse cx="350" cy="250" rx="22" ry="36" fill="#e0665a" opacity=".8" transform="rotate(-18 350 250)"/>` +
    `<path d="M330 380 q70 34 140 0" stroke="#b02a20" stroke-width="6" fill="none" stroke-linecap="round"/>`,

  cake: () =>
    bg('cake', '#f9e8f0', '#fff6f9') +
    puff(150, 85, 0.9) + puff(640, 75, 0.8) +
    `<ellipse cx="400" cy="470" rx="240" ry="28" fill="#ffffff"/>` +
    `<ellipse cx="400" cy="462" rx="205" ry="20" fill="#e8d8e0"/>` +
    `<rect x="240" y="330" width="320" height="120" rx="14" fill="#f6c453"/>` +
    `<rect x="240" y="330" width="320" height="34" rx="14" fill="#ef476f"/>` +
    disc(280, 364, 12, '#ef476f') + disc(330, 364, 12, '#ef476f') + disc(380, 364, 12, '#ef476f') + disc(430, 364, 12, '#ef476f') + disc(480, 364, 12, '#ef476f') + disc(525, 364, 12, '#ef476f') +
    `<rect x="290" y="225" width="220" height="105" rx="14" fill="#ffffff"/>` +
    `<rect x="290" y="225" width="220" height="30" rx="14" fill="#2e9db8"/>` +
    `<rect x="330" y="150" width="12" height="75" fill="#8a5a36"/>` +
    `<rect x="394" y="150" width="12" height="75" fill="#8a5a36"/>` +
    `<rect x="458" y="150" width="12" height="75" fill="#8a5a36"/>` +
    `<ellipse cx="336" cy="138" rx="10" ry="16" fill="#f2994a"/>` +
    `<ellipse cx="400" cy="138" rx="10" ry="16" fill="#f2994a"/>` +
    `<ellipse cx="464" cy="138" rx="10" ry="16" fill="#f2994a"/>` +
    `<g fill="#d63a2f"><rect x="300" y="400" width="16" height="6" rx="3"/><rect x="360" y="415" width="16" height="6" rx="3" transform="rotate(30 368 418)"/><rect x="430" y="400" width="16" height="6" rx="3"/><rect x="490" y="418" width="16" height="6" rx="3" transform="rotate(-25 498 421)"/></g>`,

  orange: () =>
    bg('orange', '#ffe8c2', '#fff6e0') +
    disc(680, 85, 42, '#ffd66b') + puff(150, 85, 1) +
    ground(455, '#e8c07a') +
    disc(360, 300, 135, '#f2994a') +
    `<path d="M360 165 q-10 -40 8 -62" stroke="#8a5a36" stroke-width="13" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="408" cy="118" rx="40" ry="18" fill="#3e9e4f" transform="rotate(-24 408 118)"/>` +
    `<g fill="#e07830"><circle cx="300" cy="260" r="6"/><circle cx="330" cy="330" r="6"/><circle cx="400" cy="270" r="6"/><circle cx="420" cy="350" r="6"/><circle cx="350" cy="390" r="6"/></g>` +
    `<ellipse cx="310" cy="245" rx="20" ry="34" fill="#f7b267" opacity=".8" transform="rotate(-18 310 245)"/>` +
    disc(600, 400, 78, '#f2994a') +
    `<path d="M600 322 L600 478 M522 400 L678 400 M545 345 L655 455 M655 345 L545 455" stroke="#ffe8c2" stroke-width="7"/>` +
    disc(600, 400, 62, '#f7b267') +
    `<path d="M600 338 L600 462 M538 400 L662 400 M557 357 L643 443 M643 357 L557 443" stroke="#f2994a" stroke-width="5"/>`,

  castle: () =>
    bg('castle', '#a8c8ea', '#e8f2fb') +
    puff(140, 80, 1) + puff(620, 70, 0.85) + disc(680, 90, 40, '#ffd66b') +
    ground(450, '#8fbf6f') +
    `<rect x="180" y="280" width="440" height="170" fill="#c9b8a3"/>` +
    `<rect x="180" y="280" width="440" height="18" fill="#b3a28d"/>` +
    `<rect x="140" y="200" width="90" height="250" fill="#c9b8a3"/>` +
    `<rect x="570" y="200" width="90" height="250" fill="#c9b8a3"/>` +
    `<path d="M130 200 L185 120 L240 200 Z" fill="#d63a2f"/>` +
    `<path d="M560 200 L615 120 L670 200 Z" fill="#d63a2f"/>` +
    `<rect x="185" y="80" width="6" height="45" fill="#5d6672"/>` +
    `<path d="M191 82 L240 94 L191 108 Z" fill="#ffb020"/>` +
    `<path d="M350 450 L350 380 Q400 330 450 380 L450 450 Z" fill="#5d4030"/>` +
    `<g fill="#22303c"><rect x="220" y="320" width="26" height="36" rx="12"/><rect x="300" y="320" width="26" height="36" rx="12"/><rect x="380" y="320" width="26" height="36" rx="12"/><rect x="460" y="320" width="26" height="36" rx="12"/><rect x="540" y="320" width="26" height="36" rx="12"/></g>` +
    `<g fill="#8a5a36"><rect x="210" y="270" width="380" height="8"/><rect x="210" y="290" width="380" height="6" opacity=".5"/></g>`,

  tower: () =>
    bg('tower', '#cfe4ee', '#eef6fa') +
    puff(140, 80, 0.9) + puff(640, 70, 0.8) + disc(120, 90, 40, '#ffd66b') +
    ground(460, '#8fbf6f') +
    `<path d="M350 460 L375 170 L425 170 L450 460 Z" fill="#8fa8c0"/>` +
    `<rect x="330" y="130" width="140" height="46" rx="12" fill="#5d7a94"/>` +
    `<rect x="330" y="130" width="140" height="46" rx="12" fill="none" stroke="#3c556e" stroke-width="3"/>` +
    `<g fill="#bfe9f7"><rect x="348" y="142" width="26" height="22" rx="4"/><rect x="388" y="142" width="26" height="22" rx="4"/><rect x="428" y="142" width="26" height="22" rx="4"/></g>` +
    `<rect x="396" y="70" width="8" height="62" fill="#3c556e"/>` +
    disc(400, 62, 10, '#d63a2f') +
    `<g fill="#22303c"><rect x="368" y="210" width="24" height="30" rx="5"/><rect x="408" y="210" width="24" height="30" rx="5"/><rect x="364" y="270" width="24" height="30" rx="5"/><rect x="412" y="270" width="24" height="30" rx="5"/><rect x="362" y="330" width="24" height="30" rx="5"/><rect x="414" y="330" width="24" height="30" rx="5"/></g>` +
    `<rect x="382" y="400" width="36" height="60" rx="14" fill="#22303c"/>` +
    `<ellipse cx="400" cy="468" rx="120" ry="14" fill="#6d8a4a"/>`,

  beach: () =>
    bg('beach', '#a8d8ea', '#e8f6f3') +
    disc(675, 90, 44, '#ffd66b') + puff(150, 85, 1) +
    water(380, '#2e9db8') +
    `<path d="M0 430 q40 -18 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 L800 560 L0 560 Z" fill="#256b8c"/>` +
    `<ellipse cx="400" cy="500" rx="330" ry="42" fill="#f2d492"/>` +
    `<rect x="330" y="300" width="12" height="180" fill="#8a5a36"/>` +
    `<path d="M180 310 Q336 170 492 310 Q410 268 336 310 Q262 268 180 310 Z" fill="#d63a2f"/>` +
    `<path d="M336 310 Q336 240 400 214 Q400 268 336 310 Z" fill="#ffffff"/>` +
    `<path d="M336 310 Q336 240 272 214 Q272 268 336 310 Z" fill="#ffffff"/>` +
    disc(560, 470, 42, '#ffffff') +
    `<path d="M560 428 A42 42 0 0 1 602 470 L560 470 Z" fill="#d63a2f"/>` +
    `<path d="M560 428 A42 42 0 0 0 518 470 L560 470 Z" fill="#2e9db8"/>` +
    `<path d="M518 470 A42 42 0 0 0 560 512 L560 470 Z" fill="#ffb020"/>` +
    `<path d="M602 470 A42 42 0 0 1 560 512 L560 470 Z" fill="#3e9e4f"/>` +
    `<path d="M180 470 l10 22 24 3 -17 17 4 24 -21 -11 -21 11 4 -24 -17 -17 24 -3 Z" fill="#f2994a"/>`,

  airplane: () =>
    bg('airplane', '#bfe3f2', '#eef9fc') +
    puff(140, 90, 1) + puff(600, 70, 0.85) + puff(420, 150, 0.7) +
    disc(90, 430, 34, '#ffffff') + disc(710, 440, 28, '#ffffff') +
    `<g transform="rotate(-8 400 280)">` +
    `<ellipse cx="400" cy="280" rx="230" ry="62" fill="#ffffff"/>` +
    `<ellipse cx="400" cy="280" rx="230" ry="62" fill="none" stroke="#c9d3dc" stroke-width="3"/>` +
    `<path d="M170 280 Q400 320 630 280 L630 292 Q400 330 170 292 Z" fill="#0077ff"/>` +
    `<path d="M560 232 L640 150 L660 150 L620 232 Z" fill="#0077ff"/>` +
    `<path d="M340 330 L300 420 L380 330 Z" fill="#5d7a94"/>` +
    `<path d="M460 330 L500 420 L420 330 Z" fill="#5d7a94"/>` +
    `<g fill="#22303c"><circle cx="250" cy="262" r="13"/><circle cx="300" cy="258" r="13"/><circle cx="350" cy="256" r="13"/><circle cx="400" cy="256" r="13"/><circle cx="450" cy="258" r="13"/></g>` +
    `<rect x="520" y="300" width="70" height="34" rx="14" fill="#c9d3dc"/>` +
    `<circle cx="205" cy="270" r="16" fill="#8fd0e8"/>` +
    `</g>`,

  train: () =>
    bg('train', '#cfe8f5', '#eef9fc') +
    disc(110, 85, 40, '#ffd66b') + puff(620, 80, 1) +
    ground(452, '#8fbf6f') +
    `<rect y="452" width="800" height="18" fill="#6d6d6d"/>` +
    `<g stroke="#3c3c3c" stroke-width="8"><path d="M0 478 H800 M0 508 H800"/></g>` +
    `<g stroke="#8a5a36" stroke-width="8"><path d="M60 478 V508 M140 478 V508 M220 478 V508 M300 478 V508 M380 478 V508 M460 478 V508 M540 478 V508 M620 478 V508 M700 478 V508 M760 478 V508"/></g>` +
    `<rect x="120" y="280" width="180" height="170" rx="18" fill="#d63a2f"/>` +
    `<rect x="120" y="280" width="180" height="60" rx="18" fill="#b02a20"/>` +
    `<rect x="140" y="300" width="60" height="40" rx="8" fill="#bfe9f7"/>` +
    `<rect x="150" y="220" width="50" height="62" fill="#8a4a22"/>` +
    `<rect x="140" y="205" width="70" height="18" rx="6" fill="#5d3a1e"/>` +
    disc(165, 458, 26, '#22303c') + disc(245, 458, 26, '#22303c') +
    `<rect x="320" y="310" width="170" height="140" rx="14" fill="#0077ff"/>` +
    `<g fill="#bfe9f7"><rect x="340" y="330" width="42" height="34" rx="6"/><rect x="400" y="330" width="42" height="34" rx="6"/></g>` +
    disc(365, 458, 26, '#22303c') + disc(445, 458, 26, '#22303c') +
    `<rect x="510" y="310" width="170" height="140" rx="14" fill="#ffb020"/>` +
    `<g fill="#bfe9f7"><rect x="530" y="330" width="42" height="34" rx="6"/><rect x="590" y="330" width="42" height="34" rx="6"/></g>` +
    disc(555, 458, 26, '#22303c') + disc(635, 458, 26, '#22303c') +
    `<g fill="#ffffff" opacity=".8"><circle cx="175" cy="180" r="16"/><circle cx="195" cy="160" r="20"/><circle cx="220" cy="182" r="14"/></g>`,

  umbrella: () =>
    bg('umbrella', '#8fa8c0', '#c8d8e8') +
    `<g stroke="#5d7a94" stroke-width="6" stroke-linecap="round"><path d="M120 60 L100 110 M220 40 L200 90 M340 70 L320 120 M470 45 L450 95 M590 65 L570 115 M700 50 L680 100 M60 200 L45 240 M760 210 L745 250"/></g>` +
    `<path d="M400 120 L400 480" stroke="#8a5a36" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M400 480 q0 46 -38 46" stroke="#8a5a36" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    `<path d="M400 118 L402 96" stroke="#8a5a36" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M140 300 Q400 90 660 300 Q600 252 540 300 Q480 252 400 300 Q320 252 260 300 Q200 252 140 300 Z" fill="#d63a2f"/>` +
    `<path d="M400 300 Q400 180 500 132 Q470 220 400 300 Z" fill="#ffffff"/>` +
    `<path d="M400 300 Q400 180 300 132 Q330 220 400 300 Z" fill="#ffffff"/>` +
    `<path d="M140 300 Q400 90 660 300" stroke="#b02a20" stroke-width="6" fill="none"/>` +
    `<ellipse cx="400" cy="520" rx="150" ry="12" fill="#5d7a94" opacity=".5"/>`,

  clock: () =>
    bg('clock', '#efe0cc', '#faf3e6') +
    `<rect y="460" width="800" height="100" fill="#c9a86a"/>` +
    disc(400, 280, 175, '#ffffff') +
    disc(400, 280, 175, '#ffffff') +
    `<circle cx="400" cy="280" r="175" fill="none" stroke="#22303c" stroke-width="14"/>` +
    `<circle cx="400" cy="280" r="150" fill="none" stroke="#c9d3dc" stroke-width="3"/>` +
    `<g stroke="#22303c" stroke-width="8" stroke-linecap="round"><path d="M400 130 V150 M400 410 V430 M250 280 H270 M530 280 H550 M296 176 L310 190 M490 370 L504 384 M504 176 L490 190 M310 370 L296 384"/></g>` +
    `<text x="400" y="205" text-anchor="middle" font-size="44" font-weight="900" fill="#22303c">12</text>` +
    `<text x="545" y="294" text-anchor="middle" font-size="44" font-weight="900" fill="#22303c">3</text>` +
    `<text x="400" y="392" text-anchor="middle" font-size="44" font-weight="900" fill="#22303c">6</text>` +
    `<text x="255" y="294" text-anchor="middle" font-size="44" font-weight="900" fill="#22303c">9</text>` +
    `<path d="M400 280 L400 180" stroke="#22303c" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M400 280 L480 320" stroke="#22303c" stroke-width="10" stroke-linecap="round"/>` +
    disc(400, 280, 14, '#d63a2f') +
    `<path d="M330 118 L400 60 L470 118 Z" fill="#0077ff"/>` +
    disc(400, 92, 12, '#ffb020') +
    `<path d="M400 455 L400 500" stroke="#22303c" stroke-width="10" stroke-linecap="round"/>`,

  mountain: () =>
    bg('mountain', '#a8d8ea', '#e8f6f3') +
    disc(680, 90, 44, '#ffd66b') + puff(150, 85, 1) +
    `<path d="M60 470 L300 170 L540 470 Z" fill="#7a9bb5"/>` +
    `<path d="M300 170 L540 470 L300 470 Z" fill="#5d8299"/>` +
    `<path d="M300 170 L360 245 L330 245 L380 300 L300 300 L220 300 L270 245 L240 245 Z" fill="#ffffff"/>` +
    `<path d="M380 470 L560 250 L740 470 Z" fill="#8fa8c0"/>` +
    `<path d="M560 250 L610 315 L580 315 L620 360 L560 360 L500 360 L540 315 L530 315 Z" fill="#ffffff"/>` +
    `<ellipse cx="400" cy="480" rx="340" ry="26" fill="#8fd0e8"/>` +
    `<g><path d="M150 470 L185 380 L220 470 Z" fill="#2e7d46"/><rect x="180" y="470" width="10" height="24" fill="#8a5a36"/><path d="M620 470 L655 380 L690 470 Z" fill="#2e7d46"/><rect x="650" y="470" width="10" height="24" fill="#8a5a36"/></g>` +
    `<g fill="#ffffff"><circle cx="120" cy="120" r="5"/><circle cx="250" cy="80" r="4"/><circle cx="480" cy="110" r="5"/><circle cx="580" cy="70" r="4"/><circle cx="720" cy="150" r="5"/></g>`,

  rose: () =>
    bg('rose', '#f9e8ec', '#fff6f8') +
    puff(140, 80, 0.9, '#ffffff') + puff(650, 75, 0.8, '#ffffff') +
    `<path d="M400 520 L400 260" stroke="#2e9e5b" stroke-width="16" stroke-linecap="round"/>` +
    `<ellipse cx="340" cy="430" rx="52" ry="22" fill="#2e9e5b" transform="rotate(-28 340 430)"/>` +
    `<ellipse cx="460" cy="380" rx="52" ry="22" fill="#3aa56b" transform="rotate(24 460 380)"/>` +
    `<path d="M400 470 l14 -8 -14 -8 Z M400 410 l14 -8 -14 -8 Z" fill="#2e7d46"/>` +
    disc(400, 210, 88, '#ef476f') +
    disc(345, 180, 42, '#ef476f') + disc(455, 180, 42, '#ef476f') +
    disc(345, 245, 42, '#ef476f') + disc(455, 245, 42, '#ef476f') +
    disc(400, 210, 58, '#d63a2f') +
    disc(400, 210, 34, '#b02a20') +
    disc(400, 210, 16, '#8a1a10') +
    `<path d="M330 150 q20 -14 40 0 M470 150 q-20 -14 -40 0" stroke="#ef476f" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    `<g fill="#ffb020"><circle cx="300" cy="500" r="7"/><circle cx="500" cy="505" r="7"/><circle cx="620" cy="480" r="7"/><circle cx="180" cy="490" r="7"/></g>`,

  tree: () =>
    bg('tree', '#a8d8ea', '#e8f6f3') +
    disc(680, 90, 44, '#ffd66b') + puff(150, 85, 1) +
    ground(460, '#8fbf6f') +
    `<rect x="380" y="300" width="40" height="160" fill="#8a5a36"/>` +
    disc(400, 240, 110, '#2e9e5b') +
    disc(310, 280, 80, '#3aa56b') +
    disc(490, 280, 80, '#2e9e5b') +
    disc(400, 170, 80, '#3aa56b') +
    `<g fill="#d63a2f"><circle cx="340" cy="230" r="13"/><circle cx="440" cy="200" r="13"/><circle cx="470" cy="290" r="13"/><circle cx="330" cy="300" r="13"/><circle cx="400" cy="260" r="13"/></g>` +
    `<g fill="#ffffff"><circle cx="180" cy="500" r="7"/><circle cx="230" cy="520" r="7"/><circle cx="600" cy="510" r="7"/><circle cx="650" cy="495" r="7"/></g>` +
    `<g fill="#ffb020"><circle cx="210" cy="505" r="6"/><circle cx="580" cy="520" r="6"/><circle cx="620" cy="505" r="6"/></g>`,

  rainbow: () =>
    bg('rainbow', '#bfe3f2', '#eef9fc') +
    disc(110, 90, 40, '#ffd66b') +
    `<g fill="none" stroke-width="22" stroke-linecap="round">` +
    `<path d="M120 470 A280 280 0 0 1 680 470" stroke="#d63a2f"/>` +
    `<path d="M142 470 A258 258 0 0 1 658 470" stroke="#f2994a"/>` +
    `<path d="M164 470 A236 236 0 0 1 636 470" stroke="#ffd66b"/>` +
    `<path d="M186 470 A214 214 0 0 1 614 470" stroke="#3e9e4f"/>` +
    `<path d="M208 470 A192 192 0 0 1 592 470" stroke="#2e9db8"/>` +
    `<path d="M230 470 A170 170 0 0 1 570 470" stroke="#5b6ee1"/>` +
    `<path d="M252 470 A148 148 0 0 1 548 470" stroke="#8a5ac2"/>` +
    `</g>` +
    puff(120, 470, 1.1) + puff(680, 470, 1.1) +
    `<ellipse cx="400" cy="510" rx="300" ry="22" fill="#8fbf6f"/>`,
};

/** مشهد صورة واحدة كـ SVG كامل. */
export function PictureScene({
  id,
  label,
}: {
  id: string;
  label?: string;
}) {
  const scene = SCENES[id];
  if (!scene) return null;
  return (
    <svg
      viewBox="0 0 800 560"
      className="block h-full w-full"
      role="img"
      aria-label={label ?? 'صورة مخفية'}
      dangerouslySetInnerHTML={{ __html: scene() }}
    />
  );
}

/** معرّفات الصور الـ 18 — نفس ترتيب بنك المنطق المشترك. */
export const PICTURE_IDS = Object.keys(SCENES);
