import { cn } from '@/lib/cn'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
type Tone = 'neutral' | 'commit' | 'signal' | 'rollback' | 'concept'

const tones: Record<Tone, string> = {
  neutral: 'border-line text-muted',
  commit: 'border-commit/40 text-commit',
  signal: 'border-signal/50 text-signal-ink',
  rollback: 'border-rollback/40 text-rollback',
  concept: 'border-concept/40 text-concept',
}

export const difficultyTone: Record<Difficulty, Tone> = { Beginner: 'commit', Intermediate: 'signal', Advanced: 'rollback' }

export function Badge({ children, tone = 'neutral', className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', tones[tone], className)}>{children}</span>
}

export function DifficultyBadge({ level }: { level: Difficulty }) {
  return <Badge tone={difficultyTone[level]}>{level}</Badge>
}
