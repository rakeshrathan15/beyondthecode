import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, RotateCcw, X } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/lib/cn'
import { quizzes, type Quiz } from '@/content/data/quizzes'

export default function QuizPage() {
  useDocumentMeta({ title: 'Technical quizzes', description: 'Short quizzes on Spring Boot, JPA, transactions, Java concurrency, security and caching.' })
  const [active, setActive] = useState<Quiz | null>(null)
  const [best, setBest] = useLocalStorage<Record<string, number>>('btc-quiz-best', {})

  return (
    <Container className="pt-10 pb-4">
      <Link to="/playground" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Playground</Link>
      {active ? (
        <QuizRunner key={active.id} quiz={active} onExit={() => setActive(null)}
          onFinish={(score) => setBest((b) => ({ ...b, [active.id]: Math.max(score, b[active.id] ?? 0) }))} />
      ) : (
        <>
          <h1 className="mt-5 text-h1 font-semibold">Technical quizzes</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">Five questions each. Every answer comes with the reason, so wrong answers teach as much as right ones.</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {quizzes.map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => setActive(q)} className="flex h-full w-full flex-col rounded-xl border border-line bg-surface p-6 text-left hover:border-ink/40">
                  <span className="text-sm text-muted">{q.topic}</span>
                  <span className="mt-1 font-display text-xl font-semibold">{q.title}</span>
                  <span className="mt-3 text-sm text-muted">
                    {q.questions.length} questions{best[q.id] !== undefined && <>, best score {best[q.id]}/{q.questions.length}</>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Container>
  )
}

function QuizRunner({ quiz, onExit, onFinish }: { quiz: Quiz; onExit: () => void; onFinish: (score: number) => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const q = quiz.questions[index]
  const answered = picked !== null

  function pick(i: number) {
    if (answered) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }

  function next() {
    if (index === quiz.questions.length - 1) {
      setFinished(true)
      onFinish(score)
      return
    }
    setIndex((i) => i + 1)
    setPicked(null)
  }

  function restart() { setIndex(0); setPicked(null); setScore(0); setFinished(false) }

  if (finished) {
    const perfect = score === quiz.questions.length
    return (
      <section className="mt-8 max-w-2xl" aria-live="polite">
        <h1 className="text-h1 font-semibold">{score} / {quiz.questions.length}</h1>
        <p className="mt-3 text-lg text-muted">{perfect ? 'Every answer correct.' : 'Review the explanations, then try again.'} {quiz.title}.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={restart}><RotateCcw className="size-4" /> Retake quiz</Button>
          <Button variant="secondary" onClick={onExit}>Choose another quiz</Button>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-8 max-w-2xl">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{quiz.title}</span>
        <span className="tabular-nums">Question {index + 1} of {quiz.questions.length}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className="h-full bg-signal transition-[width]" style={{ width: `${((index + (answered ? 1 : 0)) / quiz.questions.length) * 100}%` }} />
      </div>

      <h1 className="mt-8 font-display text-2xl font-semibold sm:text-3xl">{q.prompt}</h1>
      {q.code && <pre className="mt-4 overflow-x-auto rounded-lg bg-code-bg p-4 font-mono text-[0.85rem] leading-relaxed text-code-ink">{q.code}</pre>}

      <ul className="mt-6 space-y-2" role="list">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answer
          const isPicked = i === picked
          return (
            <li key={opt}>
              <button type="button" onClick={() => pick(i)} disabled={answered} aria-pressed={isPicked}
                className={cn('flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors',
                  !answered && 'border-line bg-surface hover:border-ink/40',
                  answered && isAnswer && 'border-commit bg-commit/10',
                  answered && isPicked && !isAnswer && 'border-rollback bg-rollback/10',
                  answered && !isAnswer && !isPicked && 'border-line opacity-60')}>
                <span className="flex-1">{opt}</span>
                {answered && isAnswer && <Check className="size-5 text-commit" aria-label="Correct answer" />}
                {answered && isPicked && !isAnswer && <X className="size-5 text-rollback" aria-label="Your answer" />}
              </button>
            </li>
          )
        })}
      </ul>

      {answered && (
        <div className="mt-6" aria-live="polite">
          <p className={cn('font-medium', picked === q.answer ? 'text-commit' : 'text-rollback')}>{picked === q.answer ? 'Correct.' : 'Not quite.'}</p>
          <p className="mt-1">{q.explanation}</p>
          <Button className="mt-6" onClick={next}>{index === quiz.questions.length - 1 ? 'See score' : 'Next question'}</Button>
        </div>
      )}
    </section>
  )
}
