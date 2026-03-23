import type { ButtonHTMLAttributes } from 'react'
import { useFocusRing } from 'react-aria'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost'
}

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  const { isFocusVisible, focusProps } = useFocusRing()
  return (
    <button
      {...focusProps}
      className={cn(
        'inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 disabled:opacity-60',
        isFocusVisible && 'ring-2 ring-rose-300',
        variant === 'primary'
          ? 'bg-zinc-900 text-white hover:bg-zinc-800'
          : 'bg-white/70 text-zinc-800 ring-1 ring-zinc-200 hover:bg-white',
        className,
      )}
      {...props}
    />
  )
}
