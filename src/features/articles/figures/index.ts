import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

/**
 * Visuals that lessons can embed with a fenced block:
 *   ```figure
 *   n-plus-one
 *   ```
 * or above the article with `hero: n-plus-one` in the frontmatter.
 */
export const FIGURES: Record<string, LazyExoticComponent<ComponentType>> = {
  'n-plus-one': lazy(() => import('./NPlusOneFigure')),
  'request-path': lazy(() => import('./RequestPathFigure')),
  'rollback-rules': lazy(() => import('./RollbackRulesFigure')),
  'pool-order': lazy(() => import('./PoolOrderFigure')),
  'jwt-parts': lazy(() => import('./JwtPartsFigure')),
}
