import { faces, ui } from '../data/content'
import type { FaceId, Lang } from '../types'
import type { CSSProperties } from 'react'

export default function QuickSwitchBar({ active, lang, select }: {
  active: FaceId; lang: Lang; select: (id: FaceId) => void
}) {
  return <nav className="dock" aria-label={ui.choose[lang]}>
    {faces.map(({ id, Icon, accent, label }) =>
      <button key={id} style={{ '--accent': accent } as CSSProperties}
        aria-pressed={active === id} onClick={() => select(id)}>
        <Icon size={18} />{label[lang]}
      </button>
    )}
  </nav>
}
