import {
  AbsoluteFill,
  Audio,
  Composition,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

/**
 * ASTRAL AGE — pilot serial fantasi 80s New Age space magic (60 detik).
 * Semua visual digambar di kode: nebula, bintang, planet chrome, sigil,
 * kristal, dan hooded traveller orisinal "Lyra" (muncul shot 1, kembali
 * shot 8). Suara: synth pad orisinal (public/audio/astral/pad.wav,
 * dibuat oleh make_audio.py — sine chord + bell arpeggio, tanpa sample).
 *
 * 8 shot x 7,5 detik (225 frame @30fps). Waktu sampling keyframes
 * (i+0.5)*60/8 jatuh tepat di tengah tiap shot, jadi tiap still
 * menampilkan shot yang sedang diputar, bukan flash.
 */

const FPS = 30;
const SHOT = 225; // frames per shot
const TOTAL = 1800; // 60 detik
const SANS = "Arial, Helvetica, sans-serif";

// ---------- deterministic RNG ----------
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = { x: number; y: number; r: number; tw: number; c: string };
const STAR_COLORS = ["#ffffff", "#bfe8ff", "#ffd9f2", "#fff3b0", "#c9b8ff"];
const STARS: Star[] = (() => {
  const rnd = mulberry32(19860711);
  const arr: Star[] = [];
  for (let i = 0; i < 170; i++) {
    arr.push({
      x: rnd() * 1080,
      y: rnd() * 1920,
      r: 1 + rnd() * 3.2,
      tw: rnd() * Math.PI * 2,
      c: STAR_COLORS[Math.floor(rnd() * STAR_COLORS.length)],
    });
  }
  return arr;
})();

// ---------- shared bits ----------
const Starfield: React.FC<{ frame: number; density?: number }> = ({
  frame,
  density = 1,
}) => (
  <>
    {STARS.slice(0, Math.floor(170 * density)).map((s, i) => {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.03 + s.tw));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: "50%",
            backgroundColor: s.c,
            opacity: tw,
            boxShadow: `0 0 ${s.r * 4}px ${s.c}`,
          }}
        />
      );
    })}
  </>
);

const Nebula: React.FC<{ colors: string[] }> = ({ colors }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: -260,
        top: -120,
        width: 1100,
        height: 900,
        borderRadius: "50%",
        background: `radial-gradient(closest-side, ${colors[0]}, transparent 72%)`,
        opacity: 0.85,
      }}
    />
    <div
      style={{
        position: "absolute",
        right: -300,
        top: 620,
        width: 1000,
        height: 900,
        borderRadius: "50%",
        background: `radial-gradient(closest-side, ${colors[1]}, transparent 72%)`,
        opacity: 0.8,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 1150,
        width: 900,
        height: 700,
        borderRadius: "50%",
        background: `radial-gradient(closest-side, ${colors[2]}, transparent 72%)`,
        opacity: 0.7,
      }}
    />
  </>
);

const ShotTitle: React.FC<{
  kicker: string;
  title: string;
  sub?: string;
  top?: number;
  color?: string;
}> = ({ kicker, title, sub, top = 150, color = "#ffffff" }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      paddingLeft: 60,
      paddingRight: 60,
    }}
  >
    <div
      style={{
        color: "#7df9ff",
        fontSize: 34,
        fontWeight: 800,
        letterSpacing: 10,
        textShadow: "0 0 18px rgba(125,249,255,0.9)",
      }}
    >
      {kicker}
    </div>
    <div
      style={{
        color,
        fontSize: 92,
        fontWeight: 900,
        lineHeight: 1.05,
        letterSpacing: 2,
        marginTop: 18,
        textShadow:
          "0 4px 0 rgba(0,0,0,0.35), 0 0 34px rgba(255,120,220,0.65)",
      }}
    >
      {title}
    </div>
    {sub ? (
      <div
        style={{
          color: "#e8e4ff",
          fontSize: 40,
          fontWeight: 600,
          marginTop: 20,
          textShadow: "0 2px 12px rgba(0,0,0,0.8)",
        }}
      >
        {sub}
      </div>
    ) : null}
  </div>
);

/** Sigil: lingkaran + bintang 8 + rune ticks, berputar perlahan. */
const Sigil: React.FC<{
  size: number;
  left: number;
  top: number;
  frame: number;
  color?: string;
  speed?: number;
}> = ({ size, left, top, frame, color = "#7df9ff", speed = 0.25 }) => {
  const rot = frame * speed;
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    pts.push(`${50 + 42 * Math.cos(a)},${50 + 42 * Math.sin(a)}`);
    const a2 = a + Math.PI / 8;
    pts.push(`${50 + 16 * Math.cos(a2)},${50 + 16 * Math.sin(a2)}`);
  }
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: size,
        height: size,
        transform: `rotate(${rot}deg)`,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          opacity="0.95"
        />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={color}
          strokeWidth="1"
          strokeDasharray="4 5"
          opacity="0.8"
        />
        <polygon
          points={pts.join(" ")}
          fill="rgba(125,249,255,0.12)"
          stroke={color}
          strokeWidth="1.4"
        />
        <circle cx="50" cy="50" r="7" fill={color} opacity="0.9" />
        <circle cx="50" cy="50" r="13" fill="none" stroke={color} strokeWidth="1" />
      </svg>
    </div>
  );
};

/** Kristal: poligon runcing dengan gradien. */
const Crystal: React.FC<{
  left: number;
  top: number;
  w: number;
  h: number;
  color: string;
  glow: string;
  tilt?: number;
}> = ({ left, top, w, h, color, glow, tilt = 0 }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: w,
      height: h,
      transform: `rotate(${tilt}deg)`,
      clipPath: "polygon(50% 0%, 88% 30%, 78% 100%, 22% 100%, 12% 30%)",
      background: `linear-gradient(160deg, #ffffff 0%, ${color} 35%, ${glow} 75%, #1a0b2e 100%)`,
      boxShadow: `0 0 40px ${glow}`,
    }}
  />
);

/**
 * Lyra, hooded traveller orisinal. Digambar penuh di SVG:
 * jubah ungu gelap, tudung, wajah gelap, dua mata cyan menyala,
 * tongkat dengan orb emas. `scale` mengatur ukuran.
 */
const Traveller: React.FC<{
  left: number;
  top: number;
  scale?: number;
  flip?: boolean;
  glowColor?: string;
}> = ({ left, top, scale = 1, flip = false, glowColor = "#7df9ff" }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: 220 * scale,
      height: 380 * scale,
      transform: flip ? "scaleX(-1)" : undefined,
      filter: `drop-shadow(0 0 26px ${glowColor})`,
    }}
  >
    <svg width={220 * scale} height={380 * scale} viewBox="0 0 220 380">
      <defs>
        <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b1d63" />
          <stop offset="55%" stopColor="#241040" />
          <stop offset="100%" stopColor="#120826" />
        </linearGradient>
        <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b2d8f" />
          <stop offset="100%" stopColor="#2a1248" />
        </linearGradient>
        <radialGradient id="orb" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0%" stopColor="#fffbe0" />
          <stop offset="45%" stopColor="#ffd76a" />
          <stop offset="100%" stopColor="#ff7ad9" />
        </radialGradient>
      </defs>
      {/* staff */}
      <line x1="172" y1="60" x2="186" y2="330" stroke="#8a6a3b" strokeWidth="7" strokeLinecap="round" />
      <circle cx="172" cy="52" r="26" fill="url(#orb)" />
      <circle cx="172" cy="52" r="40" fill="#ffd76a" opacity="0.25" />
      <circle cx="172" cy="52" r="58" fill="#ff7ad9" opacity="0.12" />
      {/* cloak */}
      <path
        d="M110 22 L150 78 L168 150 L196 372 L24 372 L52 150 L70 78 Z"
        fill="url(#robe)"
        stroke="#7df9ff"
        strokeWidth="2"
        strokeOpacity="0.55"
      />
      {/* hood */}
      <path
        d="M110 8 L152 44 L158 96 L142 128 L110 138 L78 128 L62 96 L68 44 Z"
        fill="url(#hood)"
        stroke="#c9b8ff"
        strokeWidth="2"
        strokeOpacity="0.7"
      />
      {/* face shadow */}
      <ellipse cx="110" cy="88" rx="30" ry="34" fill="#07030f" />
      {/* glowing eyes */}
      <circle cx="98" cy="86" r="7" fill="#7df9ff" />
      <circle cx="98" cy="86" r="13" fill="#7df9ff" opacity="0.3" />
      <circle cx="122" cy="86" r="7" fill="#7df9ff" />
      <circle cx="122" cy="86" r="13" fill="#7df9ff" opacity="0.3" />
      {/* clasp + hem sigil */}
      <circle cx="110" cy="150" r="10" fill="#ffd76a" />
      <circle cx="110" cy="150" r="16" fill="none" stroke="#ffd76a" strokeWidth="2" />
      <path d="M60 340 L110 316 L160 340" fill="none" stroke="#7df9ff" strokeWidth="3" strokeOpacity="0.6" />
    </svg>
  </div>
);

const Ground: React.FC<{ top: number; color?: string }> = ({
  top,
  color = "#160a2e",
}) => (
  <div
    style={{
      position: "absolute",
      left: -80,
      right: -80,
      top,
      height: 1920 - top,
      background: `linear-gradient(180deg, ${color} 0%, #07030f 70%)`,
      clipPath: "polygon(0% 18%, 22% 0%, 55% 12%, 82% 0%, 100% 14%, 100% 100%, 0% 100%)",
    }}
  />
);

// ---------- the 8 shots ----------
const Shot1: React.FC<{ f: number }> = ({ f }) => {
  const zoom = interpolate(f, [0, SHOT], [1.06, 1], {
    extrapolateRight: "clamp",
  });
  const titleIn = interpolate(f, [18, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0b0221 0%, #2a0a4d 45%, #6b1e6e 78%, #c94f7c 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>
        <Nebula colors={["rgba(255,110,200,0.55)", "rgba(90,60,255,0.5)", "rgba(125,249,255,0.35)"]} />
        <Starfield frame={f} />
        {/* chrome planet + ring */}
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 380,
            width: 380,
            height: 380,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 28%, #ffffff 0%, #ffd9f2 22%, #b06ee8 55%, #3a1166 100%)",
            boxShadow: "0 0 90px rgba(255,150,220,0.75)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            top: 520,
            width: 680,
            height: 150,
            border: "10px solid rgba(125,249,255,0.85)",
            borderRadius: "50%",
            transform: "rotate(-16deg)",
            boxShadow: "0 0 30px rgba(125,249,255,0.6)",
          }}
        />
        <Ground top={1420} />
        <Crystal left={90} top={1330} w={110} h={220} color="#ff7ad9" glow="rgba(255,122,217,0.7)" tilt={-8} />
        <Crystal left={880} top={1360} w={90} h={180} color="#7df9ff" glow="rgba(125,249,255,0.7)" tilt={10} />
        <Traveller left={410} top={950} scale={1.3} />
        <Sigil size={300} left={390} top={1420} frame={f} speed={0.2} />
      </div>
      <div style={{ opacity: titleIn }}>
        <ShotTitle
          kicker="A PILOT IN STAR MAGIC"
          title={"ASTRAL\nAGE"}
          sub="Lyra walks where the stars are born."
          top={130}
        />
      </div>
    </AbsoluteFill>
  );
};

const Shot2: React.FC<{ f: number }> = ({ f }) => {
  const walk = interpolate(f, [0, SHOT], [0, 90], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #12042e 0%, #3d1060 55%, #0e2a4d 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(125,249,255,0.4)", "rgba(255,110,200,0.45)", "rgba(90,60,255,0.4)"]} />
      <Starfield frame={f} />
      {/* crystal bridge: converging glowing lines */}
      <div
        style={{
          position: "absolute",
          left: 180,
          top: 1080,
          width: 720,
          height: 840,
          background:
            "linear-gradient(180deg, rgba(125,249,255,0.75) 0%, rgba(255,122,217,0.55) 60%, rgba(255,215,106,0.4) 100%)",
          clipPath: "polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)",
          opacity: 0.9,
        }}
      />
      <Crystal left={70} top={760} w={170} h={360} color="#7df9ff" glow="rgba(125,249,255,0.8)" tilt={-12} />
      <Crystal left={840} top={700} w={190} h={400} color="#ff7ad9" glow="rgba(255,122,217,0.8)" tilt={12} />
      <Crystal left={300} top={980} w={90} h={180} color="#ffd76a" glow="rgba(255,215,106,0.7)" tilt={6} />
      <Crystal left={700} top={1020} w={80} h={160} color="#c9b8ff" glow="rgba(201,184,255,0.7)" tilt={-6} />
      <Sigil size={340} left={370} top={1180} frame={f} speed={-0.3} color="#ffd76a" />
      <Traveller left={430 + walk * 0.4} top={880} scale={1.05} />
      <ShotTitle kicker="CHAPTER ONE" title="THE BRIDGE OF GLASS STARS" sub="Every crystal hums a different note." top={150} />
    </AbsoluteFill>
  );
};

const Shot3: React.FC<{ f: number }> = ({ f }) => {
  const glow = 0.7 + 0.3 * Math.sin(f * 0.06);
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 42%, #3d1060 0%, #12042e 55%, #07030f 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(255,110,200,0.5)", "rgba(125,249,255,0.4)", "rgba(90,60,255,0.4)"]} />
      <Starfield frame={f} density={0.7} />
      <Sigil size={760} left={160} top={420} frame={f} speed={0.15} />
      {/* giant hood close-up: Traveller yang sama, diperbesar (bukan SVG
          transform manual — itu me-render blok ungu di v1) */}
      <div style={{ position: "absolute", left: 254, top: 380, opacity: glow }}>
        <Traveller left={0} top={0} scale={2.6} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 120,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          paddingLeft: 70,
          paddingRight: 70,
        }}
      >
        <div style={{ color: "#7df9ff", fontSize: 34, fontWeight: 800, letterSpacing: 10 }}>
          LYRA · THE HOODED TRAVELLER
        </div>
        <div
          style={{
            color: "#ffffff",
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 1.05,
            marginTop: 16,
            textShadow: "0 0 34px rgba(125,249,255,0.7)",
          }}
        >
          WHO WALKS BETWEEN STARS?
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Shot4: React.FC<{ f: number }> = ({ f }) => {
  const reach = interpolate(f, [30, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0e2a4d 0%, #1d3a6e 50%, #2a0a4d 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(125,249,255,0.5)", "rgba(255,215,106,0.35)", "rgba(255,110,200,0.4)"]} />
      <Starfield frame={f} />
      {/* chrome temple columns */}
      {[120, 330, 750, 940].map((x, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: 560,
            width: 64,
            height: 760,
            background:
              "linear-gradient(90deg, #5a5a6e 0%, #ffffff 45%, #b8c4d8 60%, #3a3a4e 100%)",
            borderRadius: 32,
            opacity: 0.95,
          }}
        />
      ))}
      {/* floating chrome rings: elips perspektif, ukuran & tinggi berjajar */}
      {[
        { w: 340, h: 210, x: 130, y: 600 },
        { w: 280, h: 175, x: 420, y: 700 },
        { w: 220, h: 140, x: 670, y: 800 },
      ].map((r, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: r.x,
            top: r.y,
            width: r.w,
            height: r.h,
            borderRadius: "50%",
            border: "16px solid rgba(220,230,255,0.9)",
            boxShadow: "0 0 40px rgba(125,249,255,0.7), inset 0 0 30px rgba(255,255,255,0.5)",
            transform: `rotate(${-14 + i * 7}deg)`,
          }}
        />
      ))}
      <Sigil size={420} left={330} top={900} frame={f} speed={0.4} color="#ffd76a" />
      <Ground top={1500} color="#0e2a4d" />
      <div style={{ transform: `translateY(${(1 - reach) * 40}px)`, opacity: 0.6 + 0.4 * reach }}>
        <Traveller left={440} top={1120} scale={1.1} />
      </div>
      <ShotTitle kicker="THE TEMPLE OF RINGS" title="THE SIGIL WAKES" sub="Chrome remembers every spell ever cast." top={150} />
    </AbsoluteFill>
  );
};

const Shot5: React.FC<{ f: number }> = ({ f }) => {
  const open = interpolate(f, [0, 140], [0.55, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #4d0a3d 0%, #12042e 60%, #07030f 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(255,110,200,0.6)", "rgba(90,60,255,0.5)", "rgba(255,215,106,0.3)"]} />
      <Starfield frame={f} />
      {/* portal: concentric glowing rings */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 520,
          width: 700,
          height: 700,
          transform: `scale(${open})`,
        }}
      >
        {[700, 580, 460, 340, 220].map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (700 - s) / 2,
              top: (700 - s) / 2,
              width: s,
              height: s,
              borderRadius: "50%",
              border: `${10 - i}px solid ${i % 2 === 0 ? "#ff7ad9" : "#7df9ff"}`,
              boxShadow: `0 0 ${50 - i * 6}px ${i % 2 === 0 ? "rgba(255,122,217,0.8)" : "rgba(125,249,255,0.8)"}`,
              transform: `rotate(${f * (0.3 + i * 0.12)}deg)`,
              opacity: 0.95 - i * 0.08,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 250,
            top: 250,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, #ffffff 0%, #ffd9f2 35%, #ff7ad9 70%, transparent 100%)",
            boxShadow: "0 0 120px rgba(255,122,217,0.9)",
          }}
        />
      </div>
      <Ground top={1560} color="#2a0a3d" />
      <Traveller left={430} top={1190} scale={1.15} flip />
      <ShotTitle kicker="THE GATE OPENS" title="A DOOR THAT WAS NEVER CLOSED" sub="Lyra steps toward the light she was warned about." top={150} />
    </AbsoluteFill>
  );
};

const Shot6: React.FC<{ f: number }> = ({ f }) => {
  const float = Math.sin(f * 0.05) * 26;
  const burst = interpolate(f, [60, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #12042e 0%, #4d0a3d 55%, #0e2a4d 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(255,215,106,0.4)", "rgba(255,110,200,0.5)", "rgba(125,249,255,0.4)"]} />
      <Starfield frame={f} />
      {/* magic burst rays */}
      <div
        style={{
          position: "absolute",
          left: 340,
          top: 700,
          width: 400,
          height: 400,
          opacity: burst,
          transform: `rotate(${f * 0.35}deg)`,
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 196,
              top: 0,
              width: 8,
              height: 400,
              background:
                "linear-gradient(180deg, rgba(255,215,106,0.9), transparent)",
              transform: `rotate(${i * 30}deg)`,
              transformOrigin: "50% 200px",
            }}
          />
        ))}
      </div>
      <Crystal left={120} top={560} w={150} h={320} color="#ff7ad9" glow="rgba(255,122,217,0.8)" tilt={-14} />
      <Crystal left={820} top={620} w={140} h={300} color="#7df9ff" glow="rgba(125,249,255,0.8)" tilt={14} />
      <Crystal left={180} top={1180} w={100} h={200} color="#ffd76a" glow="rgba(255,215,106,0.7)" tilt={8} />
      <Crystal left={800} top={1240} w={90} h={180} color="#c9b8ff" glow="rgba(201,184,255,0.7)" tilt={-8} />
      <Sigil size={380} left={350} top={820} frame={f} speed={0.5} />
      <div style={{ transform: `translateY(${float}px)` }}>
        <Traveller left={430} top={960} scale={1.1} />
      </div>
      <ShotTitle kicker="THE LEVITATION" title="THE STARS ANSWER" sub="The crystals sing — and Lyra rises." top={150} />
    </AbsoluteFill>
  );
};

const Shot7: React.FC<{ f: number }> = ({ f }) => {
  const draw = interpolate(f, [20, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // constellation points forming a sigil in the sky
  const pts: { x: number; y: number }[] = [
    { x: 540, y: 620 },
    { x: 300, y: 820 },
    { x: 780, y: 820 },
    { x: 380, y: 1080 },
    { x: 700, y: 1080 },
    { x: 540, y: 880 },
  ];
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #07030f 0%, #12042e 50%, #2a0a4d 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <Nebula colors={["rgba(90,60,255,0.5)", "rgba(125,249,255,0.4)", "rgba(255,110,200,0.35)"]} />
      <Starfield frame={f} density={1} />
      <svg
        width={1080}
        height={1300}
        viewBox="0 0 1080 1300"
        style={{ position: "absolute", left: 0, top: 420 }}
      >
        <polyline
          points="540,200 300,400 780,400 380,660 700,660 540,460"
          fill="none"
          stroke="#7df9ff"
          strokeWidth="9"
          strokeDasharray="1400"
          strokeDashoffset={1400 * (1 - draw)}
          opacity="0.95"
        />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y - 420} r="24" fill="#ffd76a" opacity={draw} />
            <circle cx={p.x} cy={p.y - 420} r="52" fill="#ffd76a" opacity={0.25 * draw} />
          </g>
        ))}
      </svg>
      <Sigil size={260} left={410} top={760} frame={f} speed={0.2} color="#ffd76a" />
      <Ground top={1500} color="#12042e" />
      <Traveller left={440} top={1150} scale={1.05} />
      <ShotTitle kicker="THE MAP IN THE SKY" title="THE STARS REMEMBER" sub="Every journey is written in light." top={150} />
    </AbsoluteFill>
  );
};

const Shot8: React.FC<{ f: number }> = ({ f }) => {
  const dawn = interpolate(f, [0, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0b0221 0%, #4d0a3d 45%, #c94f7c 80%, #ffb36a 100%)",
        fontFamily: SANS,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, opacity: 0.4 + 0.6 * dawn }}>
        <Nebula colors={["rgba(255,179,106,0.5)", "rgba(255,110,200,0.5)", "rgba(90,60,255,0.4)"]} />
      </div>
      <Starfield frame={f} density={0.8} />
      {/* twin moons */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 330,
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #ffffff, #ffd9f2 60%, #b06ee8)",
          boxShadow: "0 0 50px rgba(255,217,242,0.8)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 130,
          top: 420,
          width: 90,
          height: 90,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #ffffff, #bfe8ff 60%, #5a8fd8)",
          boxShadow: "0 0 40px rgba(191,232,255,0.8)",
        }}
      />
      <Ground top={1420} color="#2a0a3d" />
      <Crystal left={110} top={1340} w={100} h={200} color="#ff7ad9" glow="rgba(255,122,217,0.7)" tilt={-8} />
      <Crystal left={880} top={1370} w={90} h={180} color="#7df9ff" glow="rgba(125,249,255,0.7)" tilt={10} />
      <Traveller left={430} top={1010} scale={1.15} />
      <Sigil size={300} left={390} top={1420} frame={f} speed={0.2} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 130,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          paddingLeft: 60,
          paddingRight: 60,
        }}
      >
        <div style={{ color: "#ffd76a", fontSize: 34, fontWeight: 800, letterSpacing: 10 }}>
          LYRA RETURNS
        </div>
        <div
          style={{
            color: "#ffffff",
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.05,
            marginTop: 16,
            textShadow: "0 4px 0 rgba(0,0,0,0.35), 0 0 34px rgba(255,179,106,0.8)",
          }}
        >
          ASTRAL AGE
        </div>
        <div style={{ color: "#ffe9c9", fontSize: 44, fontWeight: 700, marginTop: 22 }}>
          Episode One · To be continued
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
const SHOTS = [Shot1, Shot2, Shot3, Shot4, Shot5, Shot6, Shot7, Shot8];

export const AstralAge: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(7, Math.floor(frame / SHOT));
  const local = frame - idx * SHOT;
  const Shot = SHOTS[idx];
  return (
    <AbsoluteFill style={{ backgroundColor: "#07030f" }}>
      <Shot f={local} />
      <Audio src={staticFile("audio/astral/pad.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};

export const AstralAgeComposition = () => (
  <Composition
    id="AstralAge"
    component={AstralAge}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={{}}
  />
);
