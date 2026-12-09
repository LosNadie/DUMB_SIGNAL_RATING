import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from './cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-ink/25 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-signal-ink text-signal-bg hover:bg-[#2b2926] active:scale-[0.98]',
        accent:
          'bg-accent-terracotta text-[#fbf9f5] hover:bg-[#9c3e24] active:scale-[0.98]',
        outline:
          'border border-signal-ink/20 bg-signal-panel-soft text-signal-ink hover:border-signal-ink hover:bg-signal-ink hover:text-signal-bg',
        ghost: 'bg-transparent text-signal-muted hover:bg-signal-ink/5 hover:text-signal-ink',
        danger:
          'border border-red-300/80 bg-red-50/70 text-red-700 hover:bg-red-700 hover:text-white hover:border-red-700',
        link: 'text-signal-ink underline underline-offset-4 decoration-signal-ink/30 hover:decoration-accent-terracotta hover:text-accent-terracotta',
      },
      size: {
        sm: 'h-8 px-3.5',
        md: 'h-10 px-5',
        lg: 'h-12 px-7 text-xs',
        icon: 'size-9',
      },
      shape: {
        default: 'rounded-lg',
        pill: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: { variant: 'default', size: 'md', shape: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    />
  ),
)
Button.displayName = 'Button'

export { buttonVariants }
