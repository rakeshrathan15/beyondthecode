import { describe, expect, it } from 'vitest'
import { quizzes } from './quizzes'
import { interviewQuestions } from './interview'
import { roadmaps } from './roadmaps'

describe('content integrity', () => {
  it('every quiz answer index points at an option', () => {
    for (const quiz of quizzes) for (const q of quiz.questions) {
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.options.length)
      expect(new Set(q.options).size).toBe(q.options.length)
    }
  })
  it('interview question ids are unique', () => {
    expect(new Set(interviewQuestions.map((q) => q.id)).size).toBe(interviewQuestions.length)
  })
  it('roadmap item ids are unique per roadmap', () => {
    for (const r of roadmaps) {
      const ids = r.stages.flatMap((s) => s.items.map((i) => i.id))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})
