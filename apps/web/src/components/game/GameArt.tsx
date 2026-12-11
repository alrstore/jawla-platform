/** صور الألعاب الـ 20 — كلها SVG مرسومة بالكود بهوية جولة
 *  (خلفية ليلية + تدرج أزرق كهربائي + لون مميز لكل لعبة).
 *  لا صور من أي موقع، ولا صور مولّدة. */
import type { GameInfo } from '@jawla/shared';

function Frame({
  accent,
  children,
  id,
}: {
  accent: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full" role="img">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#071C42" />
          <stop offset="1" stopColor="#030B1F" />
        </linearGradient>
        <linearGradient id={`${id}-ac`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0077FF" />
          <stop offset="1" stopColor="#00B7FF" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.7" cy="0.3" r="0.9">
          <stop offset="0" stopColor={accent} stopOpacity="0.45" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}-bg)`} />
      <rect width="400" height="240" fill={`url(#${id}-glow)`} />
      <circle cx="40" cy="30" r="2" fill="#fff" opacity="0.7" />
      <circle cx="360" cy="200" r="2" fill="#fff" opacity="0.5" />
      <circle cx="330" cy="40" r="1.5" fill="#fff" opacity="0.6" />
      <circle cx="70" cy="200" r="1.5" fill="#fff" opacity="0.4" />
      {children}
    </svg>
  );
}

const SCENES: Record<string, (accent: string) => React.ReactNode> = {
  'battle-pictures': (a) => (
    <g>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={95 + c * 54}
            y={38 + r * 46}
            width="46"
            height="38"
            rx="8"
            fill={r === 1 && c === 1 ? a : '#0A1E45'}
            stroke={r === 1 && c === 1 ? '#fff' : 'rgba(255,255,255,0.15)'}
            strokeWidth="1.5"
          />
        )),
      )}
      <text x="200" y="72" textAnchor="middle" fontSize="26" fill="#fff" fontWeight="900">
        ؟
      </text>
      <circle cx="200" cy="120" r="30" fill="none" stroke="#fff" strokeWidth="4" opacity="0.9" />
      <circle cx="200" cy="120" r="30" fill="none" stroke={a} strokeWidth="4" opacity="0.5" />
      <line x1="222" y1="142" x2="246" y2="166" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </g>
  ),
  'lucky-number': (a) => (
    <g>
      <rect x="110" y="40" width="180" height="150" rx="18" fill="#0A1E45" stroke={a} strokeWidth="3" />
      <rect x="126" y="58" width="148" height="62" rx="10" fill="#030B1F" />
      {['7', '7', '7'].map((n, i) => (
        <text key={i} x={158 + i * 42} y="104" textAnchor="middle" fontSize="40" fill={a} fontWeight="900">
          {n}
        </text>
      ))}
      <rect x="126" y="136" width="148" height="36" rx="18" fill={a} />
      <text x="200" y="160" textAnchor="middle" fontSize="18" fill="#04122E" fontWeight="900">
        اسحب الرقم
      </text>
      <circle cx="308" cy="60" r="12" fill="#FFB020" />
      <line x1="308" y1="72" x2="308" y2="120" stroke="#FFB020" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  'roulette-elimination': (a) => (
    <g>
      <circle cx="200" cy="120" r="86" fill="#0A1E45" stroke={a} strokeWidth="3" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <line
          key={deg}
          x1="200"
          y1="120"
          x2={200 + 86 * Math.cos((deg * Math.PI) / 180)}
          y2={120 + 86 * Math.sin((deg * Math.PI) / 180)}
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="2"
        />
      ))}
      <circle cx="200" cy="120" r="34" fill={a} />
      <path d="M200 100 L212 124 L200 118 L188 124 Z" fill="#fff" />
      <path d="M200 18 L214 42 L186 42 Z" fill="#FF5A5F" />
      <text x="200" y="130" textAnchor="middle" fontSize="22" fill="#04122E" fontWeight="900">
        ؟
      </text>
    </g>
  ),
  mafia: (a) => (
    <g>
      <circle cx="320" cy="52" r="26" fill="#F4F0FE" />
      <circle cx="312" cy="46" r="6" fill="#04122E" opacity="0.15" />
      <path d="M60 200 L60 140 L100 110 L140 140 L140 200 Z" fill="#0A1E45" stroke={a} strokeWidth="2" />
      <path d="M250 200 L250 150 L290 120 L330 150 L330 200 Z" fill="#0A1E45" stroke={a} strokeWidth="2" />
      <rect x="86" y="160" width="28" height="40" rx="4" fill={a} />
      <rect x="276" y="168" width="28" height="32" rx="4" fill={a} />
      <path d="M185 200 Q200 150 215 200 Q200 185 185 200Z" fill="#FFB020" />
      <path d="M192 200 Q200 168 208 200 Q200 190 192 200Z" fill="#FF5A5F" />
      <ellipse cx="200" cy="202" rx="60" ry="6" fill="#FFB020" opacity="0.25" />
    </g>
  ),
  categories: (a) => (
    <g>
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <g key={`${r}-${c}`}>
            <rect
              x={70 + c * 92}
              y={42 + r * 56}
              width="80"
              height="46"
              rx="10"
              fill={r === 0 && c === 1 ? a : '#0A1E45'}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="1.5"
            />
            <text
              x={110 + c * 92}
              y={72 + r * 56}
              textAnchor="middle"
              fontSize="18"
              fill={r === 0 && c === 1 ? '#04122E' : '#fff'}
              fontWeight="900"
            >
              {(r + 1) * 200}
            </text>
          </g>
        )),
      )}
    </g>
  ),
  chameleon: (a) => (
    <g>
      <path d="M90 170 Q120 110 190 110 Q260 110 280 150 Q290 175 260 180 L150 185 Q105 185 90 170Z" fill={a} />
      <circle cx="278" cy="132" r="16" fill={a} />
      <circle cx="284" cy="128" r="6" fill="#fff" />
      <circle cx="285" cy="128" r="3" fill="#04122E" />
      <path d="M96 172 Q70 190 78 205 Q88 216 102 206" fill="none" stroke={a} strokeWidth="8" strokeLinecap="round" />
      <circle cx="150" cy="140" r="8" fill="#fff" opacity="0.85" />
      <circle cx="210" cy="140" r="8" fill="#fff" opacity="0.85" />
    </g>
  ),
  codenames: (a) => (
    <g>
      {[0, 1, 2, 3].map((c) =>
        [0, 1].map((r) => (
          <rect
            key={`${r}-${c}`}
            x={52 + c * 78}
            y={66 + r * 58}
            width="66"
            height="46"
            rx="8"
            fill={
              (r === 0 && c === 0) || (r === 1 && c === 2)
                ? '#FF5A5F'
                : (r === 0 && c === 2) || (r === 1 && c === 0)
                  ? '#0077FF'
                  : r === 1 && c === 3
                    ? '#04122E'
                    : '#0A1E45'
            }
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />
        )),
      )}
      <text x="200" y="46" textAnchor="middle" fontSize="20" fill="#fff" fontWeight="900">
        كلمة واحدة… تلميح واحد
      </text>
      <text x="200" y="218" textAnchor="middle" fontSize="16" fill={a} fontWeight="900">
        البطاقة السوداء تخسّرك فوراً
      </text>
    </g>
  ),
  'cowboy-duel': (a) => (
    <g>
      <circle cx="200" cy="120" r="62" fill="#FFB020" opacity="0.9" />
      <circle cx="200" cy="120" r="62" fill="none" stroke="#FF5A5F" strokeWidth="3" opacity="0.6" />
      <rect x="40" y="170" width="320" height="34" rx="6" fill="#0A1E45" />
      <path d="M120 170 L120 130 M120 140 Q140 130 150 145 M120 140 Q100 130 90 145" stroke={a} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M270 170 L270 140 Q270 122 288 122 Q306 122 306 140 L306 170" fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="200" cy="212" rx="90" ry="5" fill="#FFB020" opacity="0.2" />
    </g>
  ),
  'dragon-treasure': (a) => (
    <g>
      <path d="M120 180 Q100 90 180 70 Q150 110 190 120 Q230 90 260 130 Q300 120 310 170 Q320 200 280 200 L140 200 Q110 200 120 180Z" fill={a} opacity="0.9" />
      <circle cx="215" cy="105" r="7" fill="#fff" />
      <circle cx="216" cy="105" r="3" fill="#04122E" />
      <circle cx="150" cy="196" r="12" fill="#FFB020" />
      <circle cx="175" cy="202" r="12" fill="#FFB020" />
      <circle cx="200" cy="196" r="12" fill="#FFB020" />
      <circle cx="225" cy="202" r="12" fill="#FFB020" />
      <circle cx="250" cy="196" r="12" fill="#FFB020" />
    </g>
  ),
  'formula-one': (a) => (
    <g>
      <path d="M60 190 Q60 60 200 60 Q340 60 340 190" fill="none" stroke="#0A1E45" strokeWidth="34" strokeLinecap="round" />
      <path d="M60 190 Q60 60 200 60 Q340 60 340 190" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="10 10" opacity="0.6" />
      <g transform="translate(200 60)">
        <rect x="-34" y="-26" width="68" height="34" rx="10" fill={a} />
        <circle cx="-20" cy="10" r="9" fill="#04122E" />
        <circle cx="20" cy="10" r="9" fill="#04122E" />
        <rect x="-8" y="-18" width="16" height="12" rx="3" fill="#fff" opacity="0.8" />
      </g>
      <g transform="translate(330 150)">
        <rect x="0" y="0" width="14" height="34" fill="#fff" />
        <rect x="14" y="0" width="34" height="24" fill="#fff" />
        {[0, 1].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}-${c}`} x={14 + c * 11 + (r % 2) * 5.5} y={r * 12} width="11" height="12" fill="#04122E" />
          )),
        )}
      </g>
    </g>
  ),
  outsider: (a) => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${80 + i * 60} 130)`}>
          <circle cx="0" cy="-28" r="16" fill={i === 2 ? '#FF5A5F' : '#0A1E45'} stroke={i === 2 ? '#fff' : a} strokeWidth="2" />
          <path d="M-22 30 Q0 -2 22 30Z" fill={i === 2 ? '#FF5A5F' : '#0A1E45'} stroke={a} strokeWidth="2" />
        </g>
      ))}
      <circle cx="200" cy="86" r="34" fill="none" stroke="#fff" strokeWidth="5" />
      <line x1="226" y1="112" x2="252" y2="138" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <text x="200" y="94" textAnchor="middle" fontSize="26" fill={a} fontWeight="900">؟</text>
    </g>
  ),
  'pearl-dive': (a) => (
    <g>
      <path d="M0 150 Q50 130 100 150 T200 150 T300 150 T400 150 L400 240 L0 240Z" fill="#0A1E45" />
      <path d="M0 175 Q50 155 100 175 T200 175 T300 175 T400 175 L400 240 L0 240Z" fill={a} opacity="0.35" />
      <path d="M150 190 Q200 130 250 190 Q200 170 150 190Z" fill="#F4F0FE" />
      <circle cx="200" cy="176" r="14" fill="#fff" />
      <circle cx="200" cy="176" r="14" fill="none" stroke={a} strokeWidth="2" />
      <circle cx="310" cy="80" r="10" fill="#fff" opacity="0.8" />
      <circle cx="290" cy="100" r="6" fill="#fff" opacity="0.6" />
      <circle cx="325" cy="110" r="5" fill="#fff" opacity="0.5" />
    </g>
  ),
  wall: (a) => (
    <g>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={60 + c * 58 + (r % 2) * 12}
            y={44 + r * 44}
            width="52"
            height="36"
            rx="6"
            fill={r === 1 && c === 2 ? a : '#0A1E45'}
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="1.5"
          />
        )),
      )}
      <text x="200" y="74" textAnchor="middle" fontSize="16" fill="#04122E" fontWeight="900">
        5 روابط مخفية
      </text>
    </g>
  ),
  xo: (a) => (
    <g>
      <line x1="155" y1="40" x2="155" y2="200" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
      <line x1="245" y1="40" x2="245" y2="200" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
      <line x1="80" y1="93" x2="320" y2="93" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
      <line x1="80" y1="147" x2="320" y2="147" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
      <path d="M100 60 L140 80 M140 60 L100 80" stroke={a} strokeWidth="7" strokeLinecap="round" />
      <circle cx="290" cy="70" r="16" fill="none" stroke="#FF5A5F" strokeWidth="7" />
      <path d="M190 165 L230 185 M230 165 L190 185" stroke={a} strokeWidth="7" strokeLinecap="round" />
      <circle cx="115" cy="172" r="16" fill="none" stroke="#FF5A5F" strokeWidth="7" />
      <circle cx="200" cy="118" r="16" fill="none" stroke={a} strokeWidth="7" />
    </g>
  ),
  greed: (a) => (
    <g>
      <g transform="translate(130 80) rotate(-12)">
        <rect x="0" y="0" width="80" height="80" rx="14" fill="#0A1E45" stroke={a} strokeWidth="3" />
        <circle cx="40" cy="40" r="8" fill="#fff" />
        <circle cx="20" cy="20" r="6" fill="#fff" />
        <circle cx="60" cy="60" r="6" fill="#fff" />
      </g>
      <g transform="translate(210 110) rotate(10)">
        <rect x="0" y="0" width="80" height="80" rx="14" fill={a} />
        <circle cx="40" cy="40" r="8" fill="#04122E" />
        <circle cx="20" cy="20" r="6" fill="#04122E" />
        <circle cx="60" cy="20" r="6" fill="#04122E" />
        <circle cx="20" cy="60" r="6" fill="#04122E" />
        <circle cx="60" cy="60" r="6" fill="#04122E" />
      </g>
      <circle cx="120" cy="200" r="10" fill="#FFB020" />
      <circle cx="145" cy="206" r="10" fill="#FFB020" />
      <circle cx="170" cy="200" r="10" fill="#FFB020" />
    </g>
  ),
  'luck-island': (a) => (
    <g>
      <ellipse cx="200" cy="180" rx="130" ry="34" fill="#FFB020" opacity="0.85" />
      <ellipse cx="200" cy="172" rx="130" ry="30" fill="#F4D47C" />
      <path d="M270 160 Q275 100 300 80 M272 130 Q300 120 310 105 M272 130 Q250 118 238 100" stroke={a} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="302" cy="78" r="16" fill={a} />
      <rect x="120" y="150" width="26" height="26" rx="6" fill="#0077FF" />
      <rect x="155" y="150" width="26" height="26" rx="6" fill="#FF5A5F" />
      <rect x="190" y="150" width="26" height="26" rx="6" fill="#00D9A6" />
    </g>
  ),
  abyss: (a) => (
    <g>
      <rect x="30" y="150" width="90" height="30" rx="6" fill="#0A1E45" />
      <rect x="280" y="150" width="90" height="30" rx="6" fill="#0A1E45" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={132 + i * 34} y="152" width="28" height="26" rx="5" fill={i === 1 ? a : '#0A1E45'} stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      ))}
      <ellipse cx="120" cy="210" rx="46" ry="10" fill="#fff" opacity="0.15" />
      <ellipse cx="280" cy="220" rx="56" ry="10" fill="#fff" opacity="0.12" />
      <circle cx="200" cy="70" r="18" fill="#fff" />
      <text x="200" y="78" textAnchor="middle" fontSize="20" fill="#04122E" fontWeight="900">؟</text>
    </g>
  ),
  'tug-of-war': (a) => (
    <g>
      <line x1="40" y1="120" x2="360" y2="120" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <rect x="188" y="104" width="24" height="32" rx="6" fill={a} />
      <path d="M70 120 L100 90 M70 120 L100 150" stroke="#FF5A5F" strokeWidth="6" strokeLinecap="round" />
      <path d="M330 120 L300 90 M330 120 L300 150" stroke="#00D9A6" strokeWidth="6" strokeLinecap="round" />
      <circle cx="95" cy="120" r="12" fill="#FF5A5F" />
      <circle cx="305" cy="120" r="12" fill="#00D9A6" />
      <text x="95" y="180" textAnchor="middle" fontSize="16" fill="#FF5A5F" fontWeight="900">فريق 1</text>
      <text x="305" y="180" textAnchor="middle" fontSize="16" fill="#00D9A6" fontWeight="900">فريق 2</text>
    </g>
  ),
  match: (a) => (
    <g>
      {[
        { x: 80, open: true, sym: '★' },
        { x: 165, open: false, sym: '' },
        { x: 250, open: true, sym: '★' },
        { x: 80, open: false, sym: '', y: 140 },
        { x: 165, open: false, sym: '', y: 140 },
        { x: 250, open: false, sym: '', y: 140 },
      ].map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y ?? 50} width="64" height="80" rx="10" fill={c.open ? '#fff' : '#0A1E45'} stroke={a} strokeWidth="2.5" />
          {c.open && (
            <text x={c.x + 32} y={(c.y ?? 50) + 54} textAnchor="middle" fontSize="32" fill={a} fontWeight="900">
              {c.sym}
            </text>
          )}
          {!c.open && (
            <text x={c.x + 32} y={(c.y ?? 50) + 54} textAnchor="middle" fontSize="26" fill="#0077FF" fontWeight="900">
              ؟
            </text>
          )}
        </g>
      ))}
    </g>
  ),
  'cup-path': (a) => (
    <g>
      <path d="M70 200 L70 80 L150 80 L150 150 L230 150 L230 60 L330 60" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M70 200 L70 80 L150 80 L150 150 L230 150 L230 60 L330 60" fill="none" stroke={a} strokeWidth="3" strokeDasharray="8 8" />
      <circle cx="70" cy="200" r="12" fill="#fff" />
      <g transform="translate(330 42)">
        <path d="M-16 0 h32 v10 q0 16 -16 16 q-16 0 -16 -16z" fill="#FFB020" />
        <path d="M-16 4 q-14 0 -12 12 q2 8 12 6 M16 4 q14 0 12 12 q-2 8 -12 6" fill="none" stroke="#FFB020" strokeWidth="4" />
        <rect x="-6" y="26" width="12" height="8" fill="#FFB020" />
        <rect x="-14" y="34" width="28" height="6" rx="3" fill="#FFB020" />
      </g>
    </g>
  ),
};

export default function GameArt({ game }: { game: GameInfo }) {
  const scene = SCENES[game.slug];
  return (
    <Frame id={`ga-${game.slug}`} accent={game.accent}>
      {scene ? scene(game.accent) : null}
    </Frame>
  );
}
