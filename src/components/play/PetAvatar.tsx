import React from 'react';
import type { PetMood, PetSpecies, PetStage, WearSlot } from '../../game/pet';

export interface PetAvatarProps {
  species: PetSpecies;
  stage: PetStage;
  mood: PetMood;
  wearing?: Partial<Record<WearSlot, string>>;
  /** Rendered width/height in px. Default 160. */
  size?: number;
  /** Short bounce when this number changes (e.g. after a correct answer). */
  bounceKey?: number;
  className?: string;
}

const OUTLINE = '#334155';
const INK = '#1e293b';
const STROKE = { stroke: OUTLINE, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const BODY_PATH =
  'M 54 118 C 54 78, 72 64, 100 64 C 128 64, 146 78, 146 118 C 146 152, 128 168, 100 168 C 72 168, 54 152, 54 118 Z';

const STAGE_SCALE: Record<Exclude<PetStage, 'egg'>, number> = { baby: 0.6, kid: 0.72, teen: 0.86, adult: 1.0 };
const SPECIES_NAME: Record<PetSpecies, string> = { chick: 'Chick', cat: 'Cat', dragon: 'Dragon' };
const EGG_COLORS: Record<PetSpecies, { shell: string; spot: string }> = {
  chick: { shell: '#fef08a', spot: '#eab308' },
  cat: { shell: '#fed7aa', spot: '#f97316' },
  dragon: { shell: '#a7f3d0', spot: '#10b981' },
};
const SLOT_LABELS: Record<WearSlot, Record<string, string>> = {
  hat: { cap: 'study cap', bow: 'bow', visor: 'auditor visor', grad: 'graduation cap' },
  face: { glasses: 'reading glasses', shades: 'sunglasses' },
  neck: { scarf: 'scarf', tie: 'necktie' },
};

const PET_STYLES = `@media (prefers-reduced-motion: no-preference) {
  .pet-idle { transform-origin: 100px 174px; animation: pet-breathe 3.2s ease-in-out infinite; }
  .pet-wobble { transform-origin: 100px 172px; animation: pet-egg-wobble 2.8s ease-in-out infinite; }
  .pet-bounce { transform-origin: 100px 174px; animation: pet-hop 0.48s cubic-bezier(0.22, 1, 0.36, 1); }
  @keyframes pet-breathe { 0%, 100% { transform: scale(1, 1); } 50% { transform: translateY(-2px) scale(1.024, 0.978); } }
  @keyframes pet-egg-wobble {
    0%, 70%, 100% { transform: rotate(0deg); }
    20% { transform: rotate(-3.5deg); }
    40% { transform: rotate(3deg); }
    55% { transform: rotate(-1.5deg); }
  }
  @keyframes pet-hop {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    20% { transform: translateY(2px) scale(1.06, 0.92); }
    50% { transform: translateY(-13px) scale(0.95, 1.06); }
    80% { transform: translateY(1px) scale(1.03, 0.97); }
  }
}`;

function buildAriaLabel(
  species: PetSpecies,
  stage: PetStage,
  mood: PetMood,
  wearing?: Partial<Record<WearSlot, string>>,
): string {
  const base = `${SPECIES_NAME[species]}, ${stage} stage, ${mood}`;
  if (stage === 'egg' || !wearing) return base;
  const worn: string[] = [];
  for (const slot of ['hat', 'face', 'neck'] as const) {
    const id = wearing[slot];
    if (id && Object.hasOwn(SLOT_LABELS[slot], id)) worn.push(SLOT_LABELS[slot][id]);
  }
  return worn.length > 0 ? `${base}, wearing ${worn.join(', ')}` : base;
}

function renderFaceExpression(species: PetSpecies, mood: PetMood): React.ReactNode {
  return (
    <g>
      {mood === 'happy' && (
        <>
          <ellipse cx="67" cy="113" rx="7" ry="4.2" fill="#fb7185" fillOpacity={0.45} stroke="none" />
          <ellipse cx="133" cy="113" rx="7" ry="4.2" fill="#fb7185" fillOpacity={0.45} stroke="none" />
          <path d="M 73 105 Q 81 95 89 105 M 111 105 Q 119 95 127 105" fill="none" stroke={INK} strokeWidth={3.5} />
        </>
      )}
      {mood === 'okay' && (
        <>
          <circle cx="81" cy="103" r="6.5" fill={INK} stroke="none" />
          <circle cx="83.2" cy="100.8" r="2.2" fill="#ffffff" stroke="none" />
          <circle cx="119" cy="103" r="6.5" fill={INK} stroke="none" />
          <circle cx="121.2" cy="100.8" r="2.2" fill="#ffffff" stroke="none" />
        </>
      )}
      {mood === 'sad' && (
        <>
          <circle cx="81" cy="105.5" r="5.8" fill={INK} stroke="none" />
          <circle cx="82.8" cy="103.8" r="1.8" fill="#ffffff" stroke="none" />
          <circle cx="119" cy="105.5" r="5.8" fill={INK} stroke="none" />
          <circle cx="120.8" cy="103.8" r="1.8" fill="#ffffff" stroke="none" />
          <path d="M 71 95 L 87 91 M 129 95 L 113 91" stroke={INK} strokeWidth={2.8} />
          <path d="M 127 112 C 130.5 117.5, 130.5 122, 127 122 C 123.5 122, 123.5 117.5, 127 112 Z" fill="#38bdf8" strokeWidth={1.8} />
        </>
      )}
      {species === 'chick' &&
        (mood === 'happy' ? (
          <>
            <path d="M 93 114 L 100 108 L 107 114 Z" fill="#fb923c" strokeWidth={2.5} />
            <path d="M 94 114 Q 100 124 106 114 Z" fill="#fb7185" strokeWidth={2.5} />
          </>
        ) : mood === 'okay' ? (
          <path d="M 93 114 L 100 109 L 107 114 L 100 119 Z" fill="#fb923c" strokeWidth={2.5} />
        ) : (
          <>
            <path d="M 94 114 L 100 110 L 106 114 L 100 117.5 Z" fill="#fb923c" strokeWidth={2.5} />
            <path d="M 95 122.5 Q 100 119 105 122.5" fill="none" stroke={INK} strokeWidth={2.4} />
          </>
        ))}
      {species === 'cat' && (
        <>
          <path d="M 96.5 110 L 103.5 110 L 100 114 Z" fill="#fb7185" strokeWidth={1.8} />
          {mood === 'happy' && <path d="M 91 117.5 Q 95.5 122.5 100 116.5 Q 104.5 122.5 109 117.5" fill="none" stroke={INK} strokeWidth={2.6} />}
          {mood === 'okay' && <path d="M 93.5 118 Q 96.8 120.5 100 117.5 Q 103.2 120.5 106.5 118" fill="none" stroke={INK} strokeWidth={2.4} />}
          {mood === 'sad' && <path d="M 94 122 Q 100 117 106 122" fill="none" stroke={INK} strokeWidth={2.5} />}
        </>
      )}
      {species === 'dragon' && (
        <>
          <circle cx="95.5" cy="110" r="1.6" fill={INK} stroke="none" />
          <circle cx="104.5" cy="110" r="1.6" fill={INK} stroke="none" />
          {mood === 'happy' && (
            <>
              <path d="M 91 117 Q 100 125 109 117" fill="none" stroke={INK} strokeWidth={2.8} />
              <path d="M 103 119.5 L 105.5 123 L 107.2 118.6 Z" fill="#ffffff" strokeWidth={1.2} />
            </>
          )}
          {mood === 'okay' && <path d="M 94 118.5 Q 100 120 106 118.5" fill="none" stroke={INK} strokeWidth={2.5} />}
          {mood === 'sad' && <path d="M 94 122 Q 100 116.5 106 122" fill="none" stroke={INK} strokeWidth={2.5} />}
        </>
      )}
    </g>
  );
}

function renderCreature(species: PetSpecies, isOlder: boolean, mood: PetMood): React.ReactNode {
  if (species === 'chick') {
    const leftWing = isOlder ? 'M 56 112 C 34 106, 30 128, 46 136 C 51 138, 56 135, 58 130' : 'M 56 116 C 42 114, 40 130, 52 135 C 55 136, 58 134, 58 130';
    const rightWing = isOlder ? 'M 144 112 C 166 106, 170 128, 154 136 C 149 138, 144 135, 142 130' : 'M 144 116 C 158 114, 160 130, 148 135 C 145 136, 142 134, 142 130';
    const tuft = isOlder
      ? 'M 94 66 C 88 52, 95 45, 100 54 C 103 44, 113 48, 108 60 C 115 55, 118 62, 108 67'
      : 'M 95 66 C 92 56, 98 52, 101 59 C 105 53, 111 58, 106 66';
    return (
      <g {...STROKE}>
        <path d={leftWing} fill="#facc15" />
        <path d={rightWing} fill="#facc15" />
        <ellipse cx="82" cy="169" rx="10" ry="5" fill="#fb923c" />
        <ellipse cx="118" cy="169" rx="10" ry="5" fill="#fb923c" />
        <path d={tuft} fill="#fde047" />
        <path d={BODY_PATH} fill="#fde047" />
        <ellipse cx="100" cy="144" rx="28" ry="18" fill="#fef9c3" stroke="none" />
        <ellipse cx="77" cy="83" rx="9" ry="4.5" transform="rotate(-26 77 83)" fill="#ffffff" fillOpacity={0.42} stroke="none" />
        {renderFaceExpression('chick', mood)}
      </g>
    );
  }

  if (species === 'cat') {
    const tail = isOlder ? 'M 142 150 C 168 152, 178 128, 166 112 C 160 104, 150 109, 155 117' : 'M 142 152 C 162 154, 168 138, 159 130';
    return (
      <g {...STROKE}>
        <path d={tail} fill="none" stroke={OUTLINE} strokeWidth={11} />
        <path d={tail} fill="none" stroke="#fdba74" strokeWidth={5.5} />
        <ellipse cx="81" cy="169" rx="10" ry="5.5" fill="#fff7ed" />
        <ellipse cx="119" cy="169" rx="10" ry="5.5" fill="#fff7ed" />
        <path d={isOlder ? 'M 61 84 L 58 42 L 84 68 Z' : 'M 62 84 L 63 52 L 83 68 Z'} fill="#fdba74" />
        <path d={isOlder ? 'M 65 77 L 64 52 L 78 68 Z' : 'M 66 78 L 67 59 L 78 69 Z'} fill="#fda4af" stroke="none" />
        <path d={isOlder ? 'M 139 84 L 142 42 L 116 68 Z' : 'M 138 84 L 137 52 L 117 68 Z'} fill="#fdba74" />
        <path d={isOlder ? 'M 135 77 L 136 52 L 122 68 Z' : 'M 134 78 L 133 59 L 122 69 Z'} fill="#fda4af" stroke="none" />
        <path d={BODY_PATH} fill="#fdba74" />
        <ellipse cx="100" cy="144" rx="27" ry="19" fill="#fff7ed" stroke="none" />
        <path d="M 92 71 L 94 79 M 100 69 L 100 80 M 108 71 L 106 79" stroke="#f97316" strokeWidth={2.6} />
        <path d="M 41 108 L 57 111 M 43 117 L 57 116 M 159 108 L 143 111 M 157 117 L 143 116" strokeWidth={2.2} />
        {renderFaceExpression('cat', mood)}
      </g>
    );
  }

  const tail = isOlder ? 'M 140 152 C 164 156, 174 136, 171 118' : 'M 140 154 C 158 156, 164 146, 162 136';
  const leftWing = isOlder
    ? 'M 56 108 C 38 96, 26 106, 28 122 C 34 119, 39 124, 41 130 C 47 127, 52 130, 56 133 Z'
    : 'M 56 114 C 42 106, 36 114, 38 126 C 44 124, 49 128, 56 132 Z';
  const rightWing = isOlder
    ? 'M 144 108 C 162 96, 174 106, 172 122 C 166 119, 161 124, 159 130 C 153 127, 148 130, 144 133 Z'
    : 'M 144 114 C 158 106, 164 114, 162 126 C 156 124, 151 128, 144 132 Z';
  return (
    <g {...STROKE}>
      <path d={tail} fill="none" stroke={OUTLINE} strokeWidth={11} />
      <path d={tail} fill="none" stroke="#34d399" strokeWidth={5.5} />
      <path d={isOlder ? 'M 171 108 L 179 119 L 170 125 L 163 117 Z' : 'M 162 128 L 169 137 L 162 142 L 156 136 Z'} fill="#14b8a6" strokeWidth={2.4} />
      <path d={leftWing} fill="#14b8a6" />
      <path d={rightWing} fill="#14b8a6" />
      <ellipse cx="81" cy="169" rx="10" ry="5.5" fill="#10b981" />
      <ellipse cx="119" cy="169" rx="10" ry="5.5" fill="#10b981" />
      <path d={isOlder ? 'M 73 74 C 66 58, 69 44, 78 43 C 80 54, 83 62, 86 68 Z' : 'M 74 74 C 70 62, 74 52, 80 54 C 82 60, 84 65, 86 69 Z'} fill="#fde68a" />
      <path d={isOlder ? 'M 127 74 C 134 58, 131 44, 122 43 C 120 54, 117 62, 114 68 Z' : 'M 126 74 C 130 62, 126 52, 120 54 C 118 60, 116 65, 114 69 Z'} fill="#fde68a" />
      <path d={BODY_PATH} fill="#34d399" />
      <ellipse cx="100" cy="144" rx="27" ry="20" fill="#fef3c7" stroke="none" />
      <path d="M 80 135 Q 100 140 120 135 M 78 145 Q 100 150 122 145 M 83 155 Q 100 159 117 155" fill="none" stroke="#d97706" strokeOpacity={0.55} strokeWidth={2} />
      <ellipse cx="77" cy="83" rx="9" ry="4.5" transform="rotate(-26 77 83)" fill="#ffffff" fillOpacity={0.32} stroke="none" />
      {renderFaceExpression('dragon', mood)}
    </g>
  );
}

const NECK_ART: Record<string, React.ReactNode> = {
  scarf: (
    <g {...STROKE} strokeWidth={2.8}>
      <path d="M 114 140 L 129 138 L 134 163 L 118 165 Z" fill="#ef4444" />
      <path d="M 116 151 L 131 149 M 117 158 L 132 156" stroke="#fef08a" strokeWidth={2.4} />
      <path d="M 55 130 Q 100 144 145 130 L 143 142 Q 100 156 57 142 Z" fill="#ef4444" />
      <path d="M 65 139 Q 100 149 135 139" fill="none" stroke="#fef08a" strokeWidth={2.2} />
    </g>
  ),
  tie: (
    <g {...STROKE} strokeWidth={2.5}>
      <path d="M 83 132 L 99 136 L 90 144 Z M 117 132 L 101 136 L 110 144 Z" fill="#f8fafc" />
      <path d="M 97 142 L 103 142 L 107 158 L 100 166 L 93 158 Z" fill="#4f46e5" />
      <path d="M 96 149 L 104 146 M 95 156 L 105 153" stroke="#93c5fd" strokeWidth={2} />
      <path d="M 95 135 L 105 135 L 103 142 L 97 142 Z" fill="#4338ca" />
    </g>
  ),
};

const FACE_ART: Record<string, React.ReactNode> = {
  glasses: (
    <g {...STROKE} strokeWidth={2.6}>
      <circle cx="81" cy="104" r="12.5" fill="#e0f2fe" fillOpacity={0.28} />
      <circle cx="119" cy="104" r="12.5" fill="#e0f2fe" fillOpacity={0.28} />
      <path d="M 93.5 103 Q 100 99 106.5 103 M 68.5 102 L 57 99 M 131.5 102 L 143 99" fill="none" />
    </g>
  ),
  shades: (
    <g {...STROKE} strokeWidth={2.8}>
      <rect x="66" y="94" width="28" height="19" rx="6" fill={INK} />
      <rect x="106" y="94" width="28" height="19" rx="6" fill={INK} />
      <path d="M 94 100 L 106 100 M 66 99 L 56 97 M 134 99 L 144 97" fill="none" />
      <path d="M 72 108 L 80 99 M 112 108 L 120 99" stroke="#f8fafc" strokeOpacity={0.65} strokeWidth={2.4} />
    </g>
  ),
};

const HAT_ART: Record<string, React.ReactNode> = {
  cap: (
    <g {...STROKE} strokeWidth={2.8}>
      <path d="M 66 72 C 66 44, 134 44, 134 72 Z" fill="#3b82f6" />
      <circle cx="100" cy="46" r="3.5" fill="#facc15" />
      <path d="M 64 72 Q 106 64 146 73 Q 134 81 96 76 Q 74 75 64 72 Z" fill="#1d4ed8" />
    </g>
  ),
  bow: (
    <g {...STROKE} strokeWidth={2.6}>
      <path d="M 96 63 C 84 48, 72 54, 75 65 C 77 73, 88 72, 96 66 Z" fill="#f43f5e" />
      <path d="M 104 63 C 116 48, 128 54, 125 65 C 123 73, 112 72, 104 66 Z" fill="#f43f5e" />
      <circle cx="100" cy="64" r="6" fill="#fb7185" />
    </g>
  ),
  visor: (
    <g {...STROKE} strokeWidth={2.6}>
      <path d="M 60 72 Q 100 62 140 72 L 138 78 Q 100 68 62 78 Z" fill="#f8fafc" />
      <path d="M 57 74 Q 100 66 143 74 C 145 85, 122 90, 100 90 C 78 90, 55 85, 57 74 Z" fill="#059669" fillOpacity={0.86} />
      <path d="M 63 81 Q 100 88 137 81" fill="none" stroke="#f8fafc" strokeOpacity={0.75} strokeWidth={2} />
    </g>
  ),
  grad: (
    <g {...STROKE} strokeWidth={2.6}>
      <path d="M 75 70 L 75 60 Q 100 55 125 60 L 125 70 Q 100 75 75 70 Z" fill="#475569" />
      <path d="M 100 41 L 144 55 L 100 67 L 56 55 Z" fill="#64748b" />
      <path d="M 100 54 L 134 59 L 134 76" fill="none" stroke="#facc15" strokeWidth={2.6} />
      <circle cx="100" cy="54" r="3" fill="#facc15" strokeWidth={1.8} />
      <path d="M 134 74 L 130 83 L 138 83 Z" fill="#facc15" strokeWidth={2} />
    </g>
  ),
};

const pickArt = (map: Record<string, React.ReactNode>, id?: string) => (id && Object.hasOwn(map, id) ? map[id] : null);

export const PetAvatar: React.FC<PetAvatarProps> = ({
  species,
  stage,
  mood,
  wearing,
  size = 160,
  bounceKey,
  className,
}) => {
  const label = buildAriaLabel(species, stage, mood, wearing);
  const shouldBounce = bounceKey !== undefined && bounceKey !== 0;
  const isEgg = stage === 'egg';
  const scale = isEgg ? 1 : STAGE_SCALE[stage];
  const egg = EGG_COLORS[species];

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label} className={className}>
      <style>{PET_STYLES}</style>
      <ellipse
        cx="100"
        cy="176"
        rx={isEgg ? 36 : Math.round(50 * scale)}
        ry={isEgg ? 8 : Math.max(5, Math.round(9 * scale))}
        fill="#64748b"
        fillOpacity={0.28}
      />
      {isEgg ? (
        <g key={bounceKey} className={shouldBounce ? 'pet-bounce' : undefined}>
          <g className="pet-wobble">
            <path
              d="M 100 84 C 122 84, 136 112, 136 138 C 136 160, 121 172, 100 172 C 79 172, 64 160, 64 138 C 64 112, 78 84, 100 84 Z"
              fill={egg.shell}
              stroke={OUTLINE}
              strokeWidth={3}
            />
            <ellipse cx="86" cy="116" rx="6.5" ry="13" transform="rotate(-18 86 116)" fill="#ffffff" fillOpacity={0.5} />
            <circle cx="114" cy="115" r="5" fill={egg.spot} fillOpacity={0.65} />
            <circle cx="122" cy="142" r="6.5" fill={egg.spot} fillOpacity={0.55} />
            <circle cx="84" cy="148" r="5.5" fill={egg.spot} fillOpacity={0.6} />
            <circle cx="102" cy="134" r="4" fill={egg.spot} fillOpacity={0.55} />
            <circle cx="96" cy="158" r="3.5" fill={egg.spot} fillOpacity={0.5} />
          </g>
        </g>
      ) : (
        <g transform={`translate(100, 174) scale(${scale}) translate(-100, -174)`}>
          <g key={bounceKey} className={shouldBounce ? 'pet-bounce' : undefined}>
            <g className="pet-idle">
              {renderCreature(species, stage === 'teen' || stage === 'adult', mood)}
              {pickArt(NECK_ART, wearing?.neck)}
              {pickArt(FACE_ART, wearing?.face)}
              {pickArt(HAT_ART, wearing?.hat)}
            </g>
          </g>
        </g>
      )}
    </svg>
  );
};

export default PetAvatar;
