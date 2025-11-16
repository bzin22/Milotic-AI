import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-amber to-tangerine text-charcoal shadow-[0_16px_44px_rgba(255,176,55,0.35)] transition-transform hover:-translate-y-[1px] hover:from-tangerine hover:to-amber hover:shadow-[0_20px_52px_rgba(255,176,55,0.45)] focus-visible:ring-amber',
        secondary:
          'border border-black/10 bg-white text-charcoal hover:border-black/20 hover:bg-white/90 focus-visible:ring-amber',
        ghost:
          'text-charcoal hover:bg-black/5 hover:text-black focus-visible:ring-amber',
        destructive:
          'bg-red-500 text-white shadow-[0_16px_32px_rgba(239,68,68,0.35)] hover:bg-red-600 focus-visible:ring-red-500',
      },
      size: {
        default: 'h-12 px-6',
        lg: 'h-14 px-10 text-base',
        sm: 'h-9 px-4 text-xs',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button }
