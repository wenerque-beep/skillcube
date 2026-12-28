import type { Face } from '../types'

// Bespoke miniature optical instrument emblems for each face of the 3D Optical Cube Hub.
export default function FaceArt({ face: { id } }: { face: Face }) {
  const pane = 'url(#' + id + '-pane)'
  const shine = 'url(#' + id + '-light)'

  return (
    <svg
      className="art"
      viewBox="0 0 100 100"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={id + '-pane'} x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="currentColor" stopOpacity=".58" />
          <stop offset=".5" stopColor="currentColor" stopOpacity=".2" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".05" />
        </linearGradient>
        <linearGradient id={id + '-light'} x1="0" y1="0" x2="0.7" y2="1">
          <stop stopColor="white" />
          <stop offset=".68" stopColor="currentColor" />
        </linearGradient>
      </defs>

      {id === 'packs' && (
        <g stroke={shine}>
          {/* Modpack shelf grid + flow nodes */}
          <rect x="10" y="14" width="80" height="24" rx="5" fill={pane} />
          <line x1="20" y1="26" x2="48" y2="26" strokeOpacity=".85" />
          <circle cx="62" cy="26" r="3.2" fill="currentColor" />
          <line x1="65" y1="26" x2="73" y2="26" strokeOpacity=".6" />
          <circle cx="77" cy="26" r="3.2" />
          <rect x="10" y="45" width="37" height="39" rx="5" fill={pane} />
          <rect x="53" y="45" width="37" height="39" rx="5" fill={pane} />
          <path d="M18 57h21M18 65h14M18 73h18" strokeOpacity=".7" />
          <path d="M61 57h21M61 65h12" strokeOpacity=".7" />
          <circle cx="77" cy="73" r="4" fill="currentColor" fillOpacity=".4" />
        </g>
      )}

      {id === 'kits' && (
        <g stroke={shine}>
          {/* 3D isometric collector software box with spine */}
          <path fill={pane} d="M26 16 74 10v68L26 86Z" />
          <path fill={pane} d="M14 21 26 16v70l-12-4Z" />
          <path d="M26 16 74 10M26 28l48-5" strokeOpacity=".75" />
          <rect x="36" y="38" width="28" height="28" rx="5" fill="currentColor" fillOpacity=".14" />
          <polygon points="50,43 58,48 58,56 50,61 42,56 42,48" fill="none" strokeWidth="1.6" />
          <line x1="19" y1="30" x2="19" y2="70" strokeOpacity=".65" strokeWidth="1.4" />
          <line x1="10" y1="88" x2="88" y2="88" strokeOpacity=".45" strokeDasharray="3 4" />
        </g>
      )}

      {id === 'apis' && (
        <g stroke={shine}>
          {/* Cylindrical rotary drum with ruler ticks & center lens frame */}
          <ellipse cx="50" cy="20" rx="34" ry="8" fill={pane} />
          <path d="M16 20v60c0 4.4 15.2 8 34 8s34-3.6 34-8V20" fill={pane} />
          <ellipse cx="50" cy="80" rx="34" ry="8" fill="none" strokeOpacity=".5" />
          <rect x="19" y="39" width="62" height="22" rx="4" fill="currentColor" fillOpacity=".18" strokeWidth="2.1" />
          <line x1="27" y1="50" x2="62" y2="50" strokeOpacity=".9" />
          <circle cx="71" cy="50" r="2.8" fill="currentColor" />
          {/* Left & right vertical ruler ticks */}
          {[28, 34, 44, 50, 56, 66, 72].map(y => (
            <g key={y} strokeOpacity=".6" strokeWidth="1.3">
              <line x1="8" y1={y} x2="13" y2={y} />
              <line x1="87" y1={y} x2="92" y2={y} />
            </g>
          ))}
        </g>
      )}

      {id === 'digest' && (
        <g stroke={shine}>
          {/* Twin-ring tear-off desk calendar */}
          <rect x="16" y="20" width="68" height="66" rx="7" fill={pane} />
          <rect x="16" y="20" width="68" height="16" rx="7" fill="currentColor" fillOpacity=".28" />
          <circle cx="34" cy="20" r="4.5" fill="none" strokeWidth="2" />
          <circle cx="66" cy="20" r="4.5" fill="none" strokeWidth="2" />
          <line x1="34" y1="11" x2="34" y2="20" strokeWidth="2" />
          <line x1="66" y1="11" x2="66" y2="20" strokeWidth="2" />
          <path d="M26 48h12v12H26zM44 48h12v12H44zM62 48h12v12H62z" fill="currentColor" fillOpacity=".14" strokeWidth="1.4" />
          <path d="M26 67h48M26 75h30" strokeOpacity=".7" />
        </g>
      )}

      {id === 'playbooks' && (
        <g stroke={shine}>
          {/* Staggered index folder tabs + CLI bar */}
          <path d="M12 31h26l6-9h16l6 9h22v52a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5Z" fill={pane} />
          <path d="M12 31h76" strokeOpacity=".8" />
          <rect x="20" y="42" width="60" height="15" rx="3" fill="currentColor" fillOpacity=".18" />
          <path d="m26 47 4 2.5-4 2.5M34 52h12" strokeWidth="1.8" />
          <path d="M22 66h46M22 74h34" strokeOpacity=".65" />
          <rect x="68" y="64" width="12" height="12" rx="2.5" fill="none" strokeOpacity=".75" />
        </g>
      )}

      {id === 'studio' && (
        <g stroke={shine}>
          {/* Gallery mat-framed canvas with 4 corner rivets */}
          <rect x="12" y="14" width="76" height="72" rx="6" fill={pane} />
          <rect x="22" y="24" width="56" height="52" rx="3" fill="currentColor" fillOpacity=".1" strokeWidth="1.5" />
          <circle cx="17" cy="19" r="1.8" fill="currentColor" />
          <circle cx="83" cy="19" r="1.8" fill="currentColor" />
          <circle cx="17" cy="81" r="1.8" fill="currentColor" />
          <circle cx="83" cy="81" r="1.8" fill="currentColor" />
          <path d="M32 62 45 45l11 12 8-9 9 14" strokeOpacity=".85" />
          <circle cx="62" cy="36" r="4" fill="currentColor" fillOpacity=".45" />
        </g>
      )}
    </svg>
  )
}
