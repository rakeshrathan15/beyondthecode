import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { RouteError } from '@/components/layout/RouteError'

/** Every page is its own chunk; the home page and shell load first. */
const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  const C = lazy(load)
  return <C />
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: page(() => import('@/features/home/HomePage')) },
      { path: 'articles', element: page(() => import('@/features/articles/ArticlesPage')) },
      { path: 'articles/:slug', element: page(() => import('@/features/articles/ArticlePage')) },
      { path: 'playground', element: page(() => import('@/features/playground/PlaygroundPage')) },
      { path: 'playground/quiz', element: page(() => import('@/features/quiz/QuizPage')) },
      { path: 'playground/:id', element: page(() => import('@/features/playground/SimulatorPage')) },
      { path: 'system-design', element: page(() => import('@/features/system-design/SystemDesignPage')) },
      { path: 'system-design/:slug', element: page(() => import('@/features/system-design/CaseStudyPage')) },
      { path: 'interview', element: page(() => import('@/features/interview/InterviewPage')) },
      { path: 'roadmaps', element: page(() => import('@/features/roadmaps/RoadmapsPage')) },
      { path: 'projects', element: page(() => import('@/features/projects/ProjectsPage')) },
      { path: 'projects/:slug', element: page(() => import('@/features/projects/ProjectPage')) },
      { path: 'about', element: page(() => import('@/features/about/AboutPage')) },
      { path: 'contact', element: page(() => import('@/features/contact/ContactPage')) },
      { path: '*', element: page(() => import('@/features/not-found/NotFoundPage')) },
    ],
  },
])
