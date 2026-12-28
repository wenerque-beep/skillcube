import { pricing, providers } from '../../data/content'
import type { FaceProps } from '../../types'
import { Link } from './Shared'

export default function Apis({lang}: FaceProps) {
  return <>
    <p>{pricing.intro[lang]}</p>
    <table>
      <thead><tr>{pricing.headers.map(h=><th scope="col" key={h.en}>{h[lang]}</th>)}</tr></thead>
      <tbody>{providers.map(p=><tr key={p.name.en}>
        <th scope="row">{p.name[lang]}</th>
        <td>{p.use[lang]}</td><td>{p.pricing[lang]}</td>
        <td><Link url={p.referralUrl[lang] || p.official[lang]} label={p.referralUrl[lang]?pricing.referral[lang]:pricing.visit[lang]}/></td>
      </tr>)}</tbody>
    </table>
  </>
}
