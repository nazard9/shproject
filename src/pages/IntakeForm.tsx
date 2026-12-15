import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Toasts, useToasts } from '../components/Toast'
import { QUESTION_COUNT, answeredCount, findIntake, saveIntake, type IntakeAnswers } from '../intake'
import { btnOutline, btnPrimary } from './pursuits/shared'

/* Figma: POC "Intake" form (57:14033) — Pursuit Owner answers 7 questions, then submits the intake. */

type Q = { key: keyof IntakeAnswers; title: string; hint?: ReactNode; options: string[] }

/* Single choice per question; nothing is selected until the Pursuit Owner picks an answer. */
const QUESTIONS: Q[] = [
  { key: 'sourcing', title: 'How will this be contracted?', hint: 'Sourcing model.', options: ['T&M staff augmentation', 'Managed services', 'Fixed price', 'BPaaS', 'Hybrid Operate', 'BOTT', 'GCC', 'Other'] },
  { key: 'competitor', title: 'Who is competing?', hint: 'Pick the main competitor, or Sole source if there is none.', options: ['Accenture', 'Genpact', 'TCS', 'Infosys', 'Cognizant', 'Sole source'] },
  { key: 'rebadging', title: 'Will any client staff be rebadged?', hint: 'Client employees who would transfer to us as part of the deal.', options: ['Yes', 'No', 'Not sure yet'] },
  { key: 'immigration', title: 'Will anyone need immigration support?', options: ['Yes', 'No', 'Not sure yet'] },
  { key: 'towers', title: 'Which tower is in scope?', options: ['Voice support', 'Chat & messaging', 'Back-office processing', 'Quality & analytics'] },
  { key: 'adviser', title: 'Is there a third-party adviser on the deal?', options: ['None', 'ISG', 'Everest', 'Avasant'] },
]

/** Figma "Segment control" (Text Blue): joined 32px buttons; selected = filled blue. */
function Segments({ q, value, onChange, invalid }: { q: Q; value: string | undefined; onChange: (v: string) => void; invalid?: boolean }) {
  return (
    <div role="radiogroup" aria-label={q.title}
      className={`flex flex-wrap ${invalid ? 'rounded-[2px] outline outline-2 outline-offset-2 outline-red' : ''}`}>
      {q.options.map((o, i) => {
        const on = value === o
        return (
          <button key={o} type="button" onClick={() => onChange(o)}
            role="radio" aria-checked={on}
            className={`-ml-px flex h-8 items-center border border-blue-a px-4 text-[14px] font-semibold leading-6 transition-colors first:ml-0 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-a
              ${i === 0 ? 'rounded-l-[2px]' : ''} ${i === q.options.length - 1 ? 'rounded-r-[2px]' : ''}
              ${on ? 'relative z-[1] bg-blue-a text-white' : 'bg-white text-blue-a hover:bg-blue-bg'}`}>
            {o}
          </button>
        )
      })}
    </div>
  )
}

export function IntakeForm() {
  const { id = '' } = useParams()
  const intake = findIntake(id)
  const navigate = useNavigate()
  const location = useLocation()
  const { toasts, notify, dismiss } = useToasts()
  const [answers, setAnswers] = useState<IntakeAnswers>(intake?.answers ?? {})
  const [showMissing, setShowMissing] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!intake) {
    return (
      <Layout title="Intake not found" meta={id}>
        <section className="flex min-h-[calc(100vh-48px-56px-32px)] rounded border border-gray-2 bg-white">
          <p className="m-auto text-body text-gray-10">We couldn't find intake {id}. <Link to="/pursuits" className="font-semibold text-blue-a hover:underline">Back to Pursuits</Link></p>
        </section>
      </Layout>
    )
  }

  const answered = answeredCount(answers)
  const missing = (k: keyof IntakeAnswers) => !answers[k]
  const set = (k: keyof IntakeAnswers, v: string) => setAnswers((a) => ({ ...a, [k]: v }))
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/pursuits'))
  const email = `${intake.id.toLowerCase()}@solutionhub`
  const submitted = intake.status === 'submitted'

  const onFile = (f?: File) => { if (f) { set('rfp', f.name); notify('success', 'RFP uploaded', f.name) } }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDragOver(false); onFile(e.dataTransfer.files[0]) }

  const save = () => { saveIntake(intake.id, answers); notify('info', 'Intake saved', 'Your answers are saved as a draft. You can finish it later.') }
  const submit = () => {
    if (answered < QUESTION_COUNT) {
      setShowMissing(true)
      const left = QUESTION_COUNT - answered
      notify('info', `${left} answer${left === 1 ? ' is' : 's are'} missing`, `Answer all ${QUESTION_COUNT} questions before submitting. Missing ones are marked in red.`)
      // wait for the red markers to render, then bring the first one into view
      setTimeout(() => document.querySelector('[data-missing="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
      return
    }
    saveIntake(intake.id, answers, 'submitted')
    navigate(`/pursuits/${intake.id}`, { state: { toast: 'intake-submitted' } })
  }

  return (
    <Layout title={intake.name} meta={intake.id} onBack={goBack}
      actions={<>
        <button className={btnOutline} onClick={save}>Save for later</button>
        <button className={btnPrimary} onClick={submit}>{submitted ? 'Update intake' : 'Submit intake'}</button>
      </>}>
      <div className="p-2">
        <section aria-label="Intake form" className="border border-gray-2 bg-white">
          {/* Completion */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <div className="flex items-start justify-between gap-4 text-[14px] font-semibold leading-5 tracking-[0.5px]">
              <span aria-live="polite">{answered} of {QUESTION_COUNT} answered</span>
              <span className="text-gray-10">{submitted ? 'SUBMITTED' : `DUE ${intake.due.toUpperCase()}`}</span>
            </div>
            <div className="h-1 bg-gray-2" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={answered} aria-label="Intake completion">
              <div className="h-1 bg-blue-a transition-[width] duration-500" style={{ width: `${(answered / QUESTION_COUNT) * 100}%` }} />
            </div>
          </div>

          {/* From Jupiter */}
          <div className="flex flex-col gap-1 border-t border-gray-2 px-6 py-3">
            <p className="text-[14px] font-semibold leading-5 tracking-[0.5px]">From Jupiter</p>
            <p className="text-[14px] leading-5 text-gray-10">Check these. If something is wrong, fix it in Jupiter — it will update here at the next sync.</p>
            <div className="flex flex-wrap gap-2">
              {intake.facts.map((j) => (
                <span key={j} className="bg-page px-2 py-0.5 text-[14px] font-semibold uppercase leading-5 tracking-[0.5px] text-gray-10">{j}</span>
              ))}
            </div>
          </div>

          {/* Questions */}
          {QUESTIONS.map((q) => {
            const invalid = showMissing && missing(q.key)
            return (
              <div key={q.key} data-missing={invalid} className="flex flex-col gap-2 border-t border-gray-2 px-6 py-4">
                <p className="text-[14px] font-semibold leading-6">{q.title}</p>
                {q.hint && <p className="text-[14px] leading-6 text-gray-10">{q.hint}</p>}
                <Segments q={q} value={answers[q.key]} onChange={(v) => set(q.key, v)} invalid={invalid} />
                {invalid && <p className="text-caption text-red">Choose an answer.</p>}
              </div>
            )
          })}

          {/* RFP upload */}
          <div data-missing={showMissing && !answers.rfp} className="flex flex-col gap-1 border-t border-gray-2 px-6 py-3">
            <p className="text-[14px] font-semibold leading-6">Upload the RFP</p>
            <button type="button" onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)} onDrop={onDrop}
              className={`flex w-full items-center justify-center border border-dashed py-[18px] text-[14px] leading-5 transition-colors
                ${dragOver ? 'border-blue-a bg-blue-bg text-blue-a' : showMissing && !answers.rfp ? 'border-red text-gray-10' : 'border-gray-2 text-gray-10 hover:border-blue-a hover:text-blue-a'}`}>
              {answers.rfp
                ? <span><span className="font-semibold text-black">{answers.rfp}</span> · click or drop a file to replace</span>
                : <>Drop the RFP here, or forward the client email to {email}</>}
            </button>
            <input ref={fileRef} type="file" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
            {showMissing && !answers.rfp && <p className="text-caption text-red">Upload the RFP or forward the client email.</p>}
          </div>
        </section>
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </Layout>
  )
}
