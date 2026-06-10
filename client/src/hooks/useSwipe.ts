import { useRef } from 'react'

interface SwipeHandlers {
  onLeft?: () => void
  onRight?: () => void
}

export function useSwipe({ onLeft, onRight }: SwipeHandlers) {
  const startX = useRef<number | null>(null)

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return
    const dx = e.changedTouches[0].clientX - startX.current
    startX.current = null
    if (Math.abs(dx) < 50) return
    if (dx < 0) onLeft?.()
    else onRight?.()
  }

  return { onTouchStart, onTouchEnd }
}
