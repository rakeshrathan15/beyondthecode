import { cn } from '@/lib/cn'

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-md bg-surface-2 px-2 py-0.5 text-[0.85rem] text-muted', className)}>
      {children}
    </span>
  )
}
