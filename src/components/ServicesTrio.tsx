import { Link } from '../lib/router'

// The three services with the large faded numerals, as on the original.
export default function ServicesTrio({ items }: { items: { n: string; name: string; to: string; text: string[] }[] }) {
  return (
    <div className="trio">
      {items.map((s) => (
        <Link to={s.to} className="trio__item" key={s.n} data-reveal>
          <span className="trio__n" aria-hidden>{s.n}</span>
          <h3 className="trio__name">{s.name}</h3>
          <div className="trio__text">{s.text.map((t) => <p key={t}>{t}</p>)}</div>
        </Link>
      ))}
    </div>
  )
}
