import type { Face } from '../types'

// The illustrations share a glass edge, with a separate highlight on each plane.
export default function FaceArt({ face: { id, Icon } }: { face: Face }) {
  const pane = 'url(#' + id + '-pane)'
  const shine = 'url(#' + id + '-light)'
  return <svg className="art" viewBox="0 0 100 100" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={id + '-pane'} x1="0" y1="0" x2="0.85" y2="1">
        <stop stopColor="currentColor" stopOpacity=".66"/>
        <stop offset=".48" stopColor="currentColor" stopOpacity=".23"/>
        <stop offset="1" stopColor="currentColor" stopOpacity=".07"/>
      </linearGradient>
      <linearGradient id={id + '-light'} x1="0" y1="0" x2="0.6" y2="1">
        <stop stopColor="white"/><stop offset=".65" stopColor="currentColor"/>
      </linearGradient>
    </defs>
    {id === 'skills' ? [34,17,0].map(y =>
      <g transform={'translate(0 ' + y + ')'} key={y}>
        <path d="M10 31v4q0 2 3 4l33 16q4 2 8 0l33-16q3-2 3-4v-4" opacity=".54" fill={pane}/>
        <path d="M13 28 46 12q4-2 8 0l33 16q6 3 0 6L54 50q-4 2-8 0L13 34q-6-3 0-6Z" stroke={shine} fill={pane}/>
      </g>
    ) : id === 'kits' ? <g stroke={shine}>
      <path fill={pane} d="M13 30 50 10l37 20v41L50 92 13 71Z"/>
      <path fill={pane} d="m13 30 37 20 37-20-37-20Z"/>
      <path fill={pane} d="M13 30v41l37 21V50Z"/>
      <path d="M50 50v42M32 20l37 20v15l-7 4V44L25 24" fill={pane}/>
      <path d="m21 62 12 6m-12-1 7 4"/>
    </g> : id === 'playbooks' ? <g stroke={shine}>
      <path fill={pane} d="M50 28Q33 14 7 19v57q25-5 43 9 18-14 43-9V19Q67 14 50 28Z"/>
      <path fill={pane} d="M50 28Q35 11 14 13v54q20-1 36 15 16-16 36-15V13Q65 11 50 28Z"/>
      <path d="M50 28v54M23 29q9 0 17 6m-17 6q9 0 17 6m20-12q8-6 17-6M60 47q8-6 17-6" />
    </g> : <Icon x="10" y="10" width="80" height="80" strokeWidth="1.15" fill={pane} stroke={shine}/>}
  </svg>
}
