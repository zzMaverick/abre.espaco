import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'border-border bg-card text-ink-soft',
        muted: 'border-transparent bg-muted text-muted-foreground',
        lilac: 'border-transparent bg-lilac text-ink',
        success: 'border-emerald-300 bg-emerald-100 text-emerald-900',
        info: 'border-sky/40 bg-sky/15 text-ink',
        warning: 'border-amber-300 bg-amber-100 text-amber-900',
        danger: 'border-rose-300 bg-rose-100 text-rose-900',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
