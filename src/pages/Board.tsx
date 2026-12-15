import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Flyout } from '../components/Flyout'
import { Appear, Progress } from '../components/ui'
import { board, type BoardColumn } from '../data'
import { useSelectedPursuit } from '../hooks/useSelectedPursuit'
import externalIcon from '../assets/pursuit/external.svg'

/** Figma frames: "Board" (53:6962) and "Board + flyout" (53:6824) */

/** Figma "Icon" — three stacked placeholder cards used in the empty columns */
function EmptyIllustration() {
  const card = 'absolute rounded border border-gray-2 bg-white'
  const bar = 'absolute h-[10px] rounded-[5px] bg-[#E9E9E9]'
  return (
    <div className="relative mx-auto h-[83px] w-[176px]" aria-hidden>
      <div className={`${card} inset-[0_7.78%_18.82%_0]`} />
      <div className={`${card} inset-[9.41%_3.89%]`} />
      <div className={`${card} inset-[20%_0_0_7.78%]`} />
      <div className={`${bar} left-[13.33%] right-[35.56%] top-[31.76%]`} />
      <div className={`${bar} left-[13.33%] right-[22.78%] top-[55.29%] !h-[6px]`} />
      <div className={`${bar} left-[13.33%] right-[30%] top-[67.06%] !h-[6px]`} />
      <div className={`${bar} left-[13.33%] right-1/4 top-[78.82%] !h-[6px]`} />
      <div className={`${bar} left-[88.89%] right-[5.56%] top-[31.76%]`} />
    </div>
  )
}

/** Small blue text link with link icon (Figma "primary button", link variant).
 *  `href` is an in-app route (WFO / DRP live inside the prototype); `onClick` runs a custom action. */
function LinkButton({ label, onClick, href }: { label: string; onClick?: () => void; href?: string }) {
  const navigate = useNavigate()
  const cls = 'flex shrink-0 items-center whitespace-nowrap rounded-[2px] pl-2 text-btn font-semibold uppercase text-blue-a transition-colors hover:bg-blue-bg'
  return <button onClick={href ? () => navigate(href) : onClick} className={cls}>{label}<img src={externalIcon} width={24} height={24} alt="" /></button>
}

const Count = ({ n }: { n: number }) => (
  <span className="flex h-6 min-w-[25px] shrink-0 items-center justify-center rounded bg-[#E0E0E0] px-1 text-[14px] font-semibold leading-6">
    {n}
  </span>
)

export function Board() {
  const sel = useSelectedPursuit()
  const navigate = useNavigate()

  const column = (col: BoardColumn) => (
    <section role="listitem" aria-label={`${col.stage}, ${col.count} pursuits`}
      className="flex min-h-[652px] w-full flex-col gap-3 rounded border border-gray-2 bg-gray-bg px-4 py-3">
      <header className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 truncate text-subtitle font-semibold" title={col.stage}>{col.stage}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {col.link && <LinkButton label={col.link.label} href={col.link.href} />}
          <Count n={col.count} />
        </div>
      </header>

      {col.empty ? (
        <div className="flex flex-col items-center gap-4 px-4 py-6 text-center">
          <EmptyIllustration />
          <p className="w-[208px] max-w-full text-caption text-gray-10">{col.empty.text}</p>
          <LinkButton label={col.empty.action} href={col.empty.href} onClick={col.empty.to ? () => navigate(col.empty!.to!) : undefined} />
        </div>
      ) : col.cards.map((c) => {
        const active = sel.id === c.id
        return (
          <button key={c.id} onClick={() => sel.open(c.id, c.title)} aria-pressed={active}
            /* Figma Board card (87:21492): selected and hover = #EBF5F9 fill + Accessible Blue border */
            className={`flex w-full flex-col gap-1 rounded border px-4 py-3 text-left transition-colors duration-150
              focus-visible:border-blue-a focus-visible:bg-[#EBF5F9] focus-visible:outline-none
              ${active ? 'border-blue-a bg-[#EBF5F9]' : 'border-gray-2 bg-white hover:border-blue-a hover:bg-[#EBF5F9]'}`}>
            <span className="w-full truncate text-caption">{c.client}</span>
            <span className="text-label font-semibold">{c.title}</span>
            <span className="flex w-full justify-between text-caption text-gray-10">
              <span>{c.value} · {c.tier}</span>
              <span className={c.overdue ? 'text-red' : ''}>{c.age}</span>
            </span>
            <Progress value={c.progress} color={c.progressColor} />
          </button>
        )
      })}
    </section>
  )

  return (
    <Layout title="Board" aside={sel.id && <Flyout id={sel.id} title={sel.title} onClose={sel.close} />}>
      <div className="-m-4 flex gap-4 overflow-x-auto p-4" role="list" aria-label="Pursuit stages">
        {board.map((col, ci) => (
          <Appear key={col.stage} delay={ci * 70}
            className={`flex ${col.empty ? 'w-[240px] shrink-0' : 'min-w-[240px] max-w-[360px] flex-1'}`}>
            {column(col)}
          </Appear>
        ))}
      </div>
    </Layout>
  )
}
