import { useState, type ReactNode } from 'react';
import { Gamepad2 } from 'lucide-react';
import type { GameEntry } from '../types/game';

interface GameCoverArtProps {
  game: GameEntry;
  className?: string;
}

function SvgCover({ children, bg = 'bg-slate-900', className = '' }: { children: ReactNode; bg?: string; className?: string }) {
  return (
    <div className={`relative w-full h-full ${bg} flex items-center justify-center p-4 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 240 180" className="w-full h-full max-w-[220px]" fill="none">
        {children}
      </svg>
    </div>
  );
}

export function GameCoverArt({ game, className = '' }: GameCoverArtProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (game.thumbnail && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={game.thumbnail}
          alt={`${game.title} cover artwork`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  switch (game.coverTheme) {
    case 'dino':
      return (
        <SvgCover className={className}>
          <line x1="16" y1="138" x2="224" y2="138" stroke="#475569" strokeWidth="3" />
          <rect x="50" y="72" width="26" height="44" rx="5" fill="#10b981" />
          <rect x="65" y="79" width="4" height="4" fill="#0f172a" />
          <rect x="148" y="102" width="16" height="36" rx="3" fill="#f97316" />
          <rect x="182" y="110" width="14" height="28" rx="3" fill="#f97316" />
          <rect x="166" y="44" width="32" height="16" rx="4" fill="#38bdf8" />
        </SvgCover>
      );
    case 'slope':
      return (
        <SvgCover className={className}>
          <polygon points="90,28 150,28 212,160 28,160" fill="#1e293b" stroke="#10b981" strokeWidth="2.5" />
          <line x1="65" y1="84" x2="175" y2="84" stroke="#334155" strokeWidth="1.5" />
          <line x1="47" y1="122" x2="193" y2="122" stroke="#334155" strokeWidth="1.5" />
          <rect x="128" y="74" width="28" height="22" rx="4" fill="#ef4444" />
          <circle cx="94" cy="128" r="15" fill="#10b981" />
          <circle cx="89" cy="123" r="4" fill="#d1fae5" />
        </SvgCover>
      );
    case 'geodash':
      return (
        <SvgCover className={className} bg="bg-slate-950">
          <rect x="12" y="128" width="216" height="38" fill="#1e293b" />
          <line x1="12" y1="128" x2="228" y2="128" stroke="#38bdf8" strokeWidth="3" />
          <rect x="48" y="82" width="30" height="30" rx="4" transform="rotate(-14 63 97)" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="120,128 134,100 148,128" fill="#f97316" />
          <polygon points="150,128 164,100 178,128" fill="#f97316" />
          <rect x="184" y="92" width="32" height="36" fill="#334155" stroke="#64748b" strokeWidth="2" />
        </SvgCover>
      );
    case 'tetris':
      return (
        <SvgCover className={className}>
          <rect x="64" y="14" width="112" height="152" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="2" />
          <rect x="104" y="34" width="18" height="18" rx="2" fill="#a855f7" />
          <rect x="86" y="52" width="18" height="18" rx="2" fill="#a855f7" />
          <rect x="104" y="52" width="18" height="18" rx="2" fill="#a855f7" />
          <rect x="122" y="52" width="18" height="18" rx="2" fill="#a855f7" />
          <rect x="74" y="138" width="18" height="18" rx="2" fill="#38bdf8" />
          <rect x="92" y="138" width="18" height="18" rx="2" fill="#38bdf8" />
          <rect x="110" y="138" width="18" height="18" rx="2" fill="#f97316" />
          <rect x="128" y="138" width="18" height="18" rx="2" fill="#10b981" />
          <rect x="146" y="138" width="18" height="18" rx="2" fill="#10b981" />
          <rect x="128" y="120" width="18" height="18" rx="2" fill="#eab308" />
          <rect x="146" y="120" width="18" height="18" rx="2" fill="#eab308" />
        </SvgCover>
      );
    case 'pacman':
      return (
        <SvgCover className={className}>
          <rect x="24" y="20" width="192" height="140" rx="10" fill="#14181e" stroke="#2563eb" strokeWidth="3" />
          <path d="M84 90 L108 74 A26 26 0 1 0 108 106 Z" fill="#facc15" />
          <circle cx="128" cy="90" r="4" fill="#fde68a" />
          <circle cx="148" cy="90" r="4" fill="#fde68a" />
          <rect x="166" y="76" width="24" height="26" rx="8" fill="#ef4444" />
          <circle cx="174" cy="86" r="3" fill="#fff" />
          <circle cx="183" cy="86" r="3" fill="#fff" />
        </SvgCover>
      );
    case 'invaders':
      return (
        <SvgCover className={className}>
          {[0, 1, 2, 3].map((c) => (
            <g key={c}>
              <rect x={42 + c * 42} y="30" width="26" height="18" rx="4" fill="#f97316" />
              <rect x={42 + c * 42} y="60" width="26" height="18" rx="4" fill="#38bdf8" />
            </g>
          ))}
          <rect x="118" y="94" width="4" height="14" fill="#38bdf8" />
          <rect x="98" y="136" width="44" height="14" rx="4" fill="#f8fafc" />
          <rect x="115" y="129" width="10" height="7" fill="#f8fafc" />
        </SvgCover>
      );
    case 'asteroids':
      return (
        <SvgCover className={className}>
          <circle cx="62" cy="54" r="24" stroke="#94a3b8" strokeWidth="2.5" />
          <circle cx="178" cy="118" r="28" stroke="#94a3b8" strokeWidth="2.5" />
          <circle cx="166" cy="48" r="14" stroke="#94a3b8" strokeWidth="2.5" />
          <polygon points="122,74 102,102 114,96 126,108" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
          <circle cx="142" cy="62" r="3" fill="#f97316" />
        </SvgCover>
      );
    case 'frogger':
      return (
        <SvgCover className={className}>
          <rect x="20" y="16" width="200" height="24" rx="4" fill="#14532d" />
          <rect x="20" y="40" width="200" height="46" fill="#1e3a8a" />
          <rect x="40" y="50" width="70" height="20" rx="5" fill="#92400e" />
          <rect x="135" y="50" width="64" height="20" rx="5" fill="#92400e" />
          <rect x="20" y="86" width="200" height="54" fill="#1f2937" />
          <rect x="44" y="102" width="46" height="22" rx="5" fill="#f97316" />
          <rect x="148" y="102" width="46" height="22" rx="5" fill="#38bdf8" />
          <rect x="20" y="140" width="200" height="24" rx="4" fill="#14532d" />
          <rect x="108" y="142" width="24" height="20" rx="5" fill="#34d399" />
        </SvgCover>
      );
    case 'clicker':
      return (
        <SvgCover className={className}>
          <circle cx="120" cy="90" r="56" fill="#d97706" stroke="#92400e" strokeWidth="6" />
          <circle cx="98" cy="70" r="7" fill="#451a03" />
          <circle cx="136" cy="64" r="6" fill="#451a03" />
          <circle cx="114" cy="96" r="8" fill="#451a03" />
          <circle cx="144" cy="108" r="7" fill="#451a03" />
          <circle cx="94" cy="114" r="6" fill="#451a03" />
        </SvgCover>
      );
    case 'connect4':
      return (
        <SvgCover className={className}>
          <rect x="40" y="20" width="160" height="140" rx="10" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="2" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const fill =
                (r === 2 && c === 0) || (r === 2 && c === 1) || (r === 1 && c === 2)
                  ? '#ef4444'
                  : (r === 2 && c === 2) || (r === 2 && c === 3)
                    ? '#facc15'
                    : '#111418';
              return <circle key={`${r}-${c}`} cx={68 + c * 34} cy={52 + r * 36} r="12" fill={fill} />;
            })
          )}
        </SvgCover>
      );
    case 'chess':
      return (
        <SvgCover className={className}>
          <rect x="48" y="18" width="144" height="144" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={56 + c * 32}
                y={26 + r * 32}
                width="32"
                height="32"
                fill={(r + c) % 2 === 0 ? '#e2e8f0' : '#475569'}
              />
            ))
          )}
          <text x="104" y="84" textAnchor="middle" fontSize="24" fill="#0f172a">♞</text>
          <text x="136" y="116" textAnchor="middle" fontSize="24" fill="#ffffff" stroke="#0f172a" strokeWidth="0.6">♕</text>
        </SvgCover>
      );
    case 'checkers':
      return (
        <SvgCover className={className}>
          <rect x="48" y="18" width="144" height="144" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={56 + c * 32}
                y={26 + r * 32}
                width="32"
                height="32"
                fill={(r + c) % 2 === 0 ? '#cbd5e1' : '#1e293b'}
              />
            ))
          )}
          <circle cx="104" cy="42" r="11" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <circle cx="136" cy="106" r="11" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
          <circle cx="72" cy="138" r="11" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
        </SvgCover>
      );
    case 'solitaire':
      return (
        <SvgCover className={className} bg="bg-emerald-950">
          <rect x="42" y="34" width="56" height="80" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="52" y="54" fill="#dc2626" fontSize="14" fontWeight="700">A♥</text>
          <rect x="92" y="48" width="56" height="80" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="102" y="68" fill="#0f172a" fontSize="14" fontWeight="700">K♠</text>
          <rect x="142" y="62" width="56" height="80" rx="6" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
        </SvgCover>
      );
    case 'sudoku':
      return (
        <SvgCover className={className}>
          <rect x="48" y="18" width="144" height="144" rx="6" fill="#181c22" stroke="#64748b" strokeWidth="2.5" />
          <line x1="96" y1="18" x2="96" y2="162" stroke="#64748b" strokeWidth="2" />
          <line x1="144" y1="18" x2="144" y2="162" stroke="#64748b" strokeWidth="2" />
          <line x1="48" y1="66" x2="192" y2="66" stroke="#64748b" strokeWidth="2" />
          <line x1="48" y1="114" x2="192" y2="114" stroke="#64748b" strokeWidth="2" />
          <text x="72" y="49" textAnchor="middle" fill="#f8fafc" fontSize="18" fontWeight="700">5</text>
          <text x="120" y="97" textAnchor="middle" fill="#38bdf8" fontSize="18" fontWeight="700">8</text>
          <text x="168" y="145" textAnchor="middle" fill="#f97316" fontSize="18" fontWeight="700">9</text>
        </SvgCover>
      );
    case 'wordguess':
      return (
        <SvgCover className={className}>
          {[
            ['P', '#334155'], ['L', '#eab308'], ['A', '#10b981'], ['Y', '#334155'], ['S', '#10b981']
          ].map(([ch, color], i) => (
            <g key={i}>
              <rect x={28 + i * 38} y="48" width="32" height="36" rx="5" fill={color} />
              <text x={44 + i * 38} y="72" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">{ch}</text>
            </g>
          ))}
          {[
            ['S', '#10b981'], ['T', '#10b981'], ['A', '#10b981'], ['R', '#10b981'], ['T', '#10b981']
          ].map(([ch, color], i) => (
            <g key={i}>
              <rect x={28 + i * 38} y="92" width="32" height="36" rx="5" fill={color} />
              <text x={44 + i * 38} y="116" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">{ch}</text>
            </g>
          ))}
        </SvgCover>
      );
    case 'hangman':
      return (
        <SvgCover className={className}>
          <line x1="46" y1="146" x2="118" y2="146" stroke="#94a3b8" strokeWidth="4" />
          <line x1="68" y1="146" x2="68" y2="34" stroke="#94a3b8" strokeWidth="4" />
          <line x1="68" y1="34" x2="128" y2="34" stroke="#94a3b8" strokeWidth="4" />
          <line x1="128" y1="34" x2="128" y2="52" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="128" cy="64" r="12" stroke="#f97316" strokeWidth="3" />
          <line x1="128" y1="76" x2="128" y2="110" stroke="#f97316" strokeWidth="3" />
          <text x="166" y="138" fill="#f8fafc" fontSize="22" fontWeight="700">A _ C</text>
        </SvgCover>
      );
    case 'minesweeper':
      return (
        <SvgCover className={className}>
          <rect x="20" y="10" width="200" height="160" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="2" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const x = 36 + col * 34;
              const y = 26 + row * 33;
              const isOpen = (row === 1 && col === 1) || (row === 1 && col === 2) || (row === 2 && col === 2);
              const isFlag = row === 2 && col === 1;
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={x}
                    y={y}
                    width="28"
                    height="27"
                    rx="5"
                    fill={isOpen ? '#0f172a' : isFlag ? '#ea580c' : '#334155'}
                  />
                  {row === 1 && col === 1 && (
                    <text x={x + 14} y={y + 18} textAnchor="middle" fill="#38bdf8" fontSize="14" fontWeight="700">1</text>
                  )}
                  {row === 1 && col === 2 && (
                    <text x={x + 14} y={y + 18} textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="700">2</text>
                  )}
                  {isFlag && (
                    <path d={`M${x + 10} ${y + 20} V${y + 7} L${x + 20} ${y + 11} L${x + 10} ${y + 15}`} fill="#fff" />
                  )}
                </g>
              );
            })
          )}
        </SvgCover>
      );
    case 'tictactoe':
      return (
        <SvgCover className={className}>
          <rect x="42" y="12" width="156" height="156" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="2" />
          <line x1="94" y1="24" x2="94" y2="156" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <line x1="146" y1="24" x2="146" y2="156" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="64" x2="186" y2="64" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="116" x2="186" y2="116" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 30 L78 48 M78 30 L60 48" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <path d="M111 81 L129 99 M129 81 L111 99" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <path d="M162 132 L180 150 M180 132 L162 150" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <circle cx="171" cy="39" r="11" stroke="#f97316" strokeWidth="5" />
          <circle cx="69" cy="141" r="11" stroke="#f97316" strokeWidth="5" />
        </SvgCover>
      );
    default:
      return (
        <div
          className={`relative w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex flex-col items-center justify-center gap-2 p-5 text-slate-300 ${className}`}
        >
          <Gamepad2 className="w-9 h-9 text-orange-500" aria-hidden="true" />
          <span className="font-display text-sm font-semibold text-white text-center line-clamp-1">{game.title}</span>
        </div>
      );
  }
}
