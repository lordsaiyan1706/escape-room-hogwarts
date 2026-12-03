// The tower common room: a crackling hearth, crimson drapes and deep armchairs (original art).
import { Particles } from '../ui/Particles';
import { TorchDefs, Vignette } from './common';

export function CommonRoom() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <TorchDefs />
        <defs>
          <linearGradient id="crWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a0b12" />
            <stop offset="1" stopColor="#120407" />
          </linearGradient>
          <radialGradient id="hearthGlow" cx="50%" cy="80%" r="60%">
            <stop offset="0" stopColor="rgba(255,160,60,0.55)" />
            <stop offset="1" stopColor="rgba(255,120,40,0)" />
          </radialGradient>
          <linearGradient id="drape" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5e0f20" />
            <stop offset="0.5" stopColor="#8a1a30" />
            <stop offset="1" stopColor="#4a0a18" />
          </linearGradient>
          <pattern id="stones" width="120" height="60" patternUnits="userSpaceOnUse">
            <rect width="120" height="60" fill="#2b1f1c" />
            <path d="M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" stroke="#1a1210" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="1600" height="900" fill="url(#crWall)" />
        {/* tall windows */}
        {[260, 1340].map((x) => (
          <g key={x}>
            <path d={`M${x - 70} 520 V180 Q${x} 80 ${x + 70} 180 V520 Z`} fill="#0b1330" />
            <path d={`M${x - 70} 520 V180 Q${x} 80 ${x + 70} 180 V520 Z M${x} 110 V520 M${x - 70} 300 H${x + 70}`} fill="none" stroke="#3a2a1a" strokeWidth="8" />
            <circle cx={x + 30} cy={200} r="3" fill="#fff" opacity="0.7" />
            <circle cx={x - 20} cy={260} r="2" fill="#fff" opacity="0.6" />
            <path d={`M${x - 120} 80 Q${x - 90} 400 ${x - 110} 640 L${x - 60} 640 Q${x - 80} 360 ${x - 60} 90 Z`} fill="url(#drape)" className="anim-sway" />
            <path d={`M${x + 120} 80 Q${x + 90} 400 ${x + 110} 640 L${x + 60} 640 Q${x + 80} 360 ${x + 60} 90 Z`} fill="url(#drape)" className="anim-sway" style={{ animationDelay: '1.5s' }} />
          </g>
        ))}
        {/* banner */}
        <g className="anim-sway">
          <path d="M700 40 H900 V300 L800 260 L700 300 Z" fill="#7a1830" stroke="#c9a24a" strokeWidth="5" />
          <path d="M800 110 L810 90 L818 112 L836 100 L832 122 L852 122 L838 138 L852 152 L832 152 L836 172 L818 162 L810 184 L800 164 L790 184 L782 162 L764 172 L768 152 L748 152 L762 138 L748 122 L768 122 L764 100 L782 112 L790 90 Z" fill="#d4a23a" />
        </g>
        {/* fireplace */}
        <rect x="560" y="420" width="480" height="360" fill="url(#stones)" />
        <path d="M600 780 V560 Q800 450 1000 560 V780 Z" fill="#0a0503" />
        <rect x="540" y="400" width="520" height="34" fill="#3a2a20" />
        <circle cx="800" cy="700" r="320" fill="url(#hearthGlow)" />
        <g className="anim-flicker" style={{ transformOrigin: '800px 760px' }}>
          <path d="M700 770 C700 700 740 690 750 620 C780 680 790 640 800 580 C820 650 850 640 850 600 C880 660 900 700 900 770 Z" fill="#ff8a2a" />
          <path d="M740 770 C740 720 770 710 780 670 C800 710 810 690 820 660 C840 710 860 720 860 770 Z" fill="#ffd27a" />
        </g>
        <rect x="660" y="760" width="280" height="22" rx="6" fill="#3a2414" />
        {/* armchairs */}
        {[[300, 1], [1300, -1]].map(([x, dir]) => (
          <g key={x} transform={`translate(${x} 640) scale(${dir} 1)`}>
            <path d="M-120 260 V40 Q-120 -20 -40 -20 H60 Q120 -20 120 40 V260 Z" fill="#6a1222" />
            <path d="M-150 260 V90 Q-150 60 -120 60 V260 Z M150 260 V90 Q150 60 120 60 V260 Z" fill="#7d1a2c" />
            <rect x="-120" y="150" width="240" height="50" rx="12" fill="#8a2234" />
          </g>
        ))}
        <rect x="0" y="830" width="1600" height="70" fill="#1a0a08" />
        <path d="M200 870 H1400" stroke="#7a1830" strokeWidth="60" opacity="0.5" />
      </svg>
      <Particles kind="embers" density={0.7} />
      <Vignette strength={0.8} />
    </div>
  );
}
