import { useEffect, useRef, useState } from 'react'

const interval = 4500

function scrollStep(element: HTMLDivElement, direction: number, wrap = false) {
  const first = element.firstElementChild
  const end = element.scrollWidth - element.clientWidth
  if (!first || end <= 1) return

  const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0
  const step = first.getBoundingClientRect().width + gap
  let left = element.scrollLeft + direction * step
  if (wrap && direction > 0 && element.scrollLeft >= end - 2) left = 0
  if (wrap && direction < 0 && element.scrollLeft <= 2) left = end

  element.scrollTo({
    left: Math.max(0, Math.min(end, left)),
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

export function useRollingTrack(itemCount: number, blocked = false) {
  const track = useRef<HTMLDivElement>(null)
  const lastInteraction = useRef(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const element = track.current
    if (!element || paused || blocked || itemCount < 2) return

    let timer: ReturnType<typeof setInterval> | undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    function stop() {
      clearInterval(timer)
      timer = undefined
    }

    function start() {
      if (timer) return
      timer = setInterval(() => {
        if (
          document.hidden ||
          reducedMotion.matches ||
          element!.matches(':hover') ||
          element!.contains(document.activeElement) ||
          Date.now() - lastInteraction.current < interval
        )
          return
        scrollStep(element!, 1, true)
      }, interval)
    }

    // 화면에 진입한 뒤 한 장씩 넘기며, 읽거나 조작 중인 카드는 기다립니다.
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) start()
              else stop()
            },
            { threshold: 0.15 },
          )
        : null
    if (observer) observer.observe(element)
    else start()

    function markInteraction() {
      lastInteraction.current = Date.now()
    }
    element.addEventListener('pointerdown', markInteraction)
    element.addEventListener('pointerup', markInteraction)
    element.addEventListener('pointercancel', markInteraction)

    return () => {
      observer?.disconnect()
      stop()
      element.removeEventListener('pointerdown', markInteraction)
      element.removeEventListener('pointerup', markInteraction)
      element.removeEventListener('pointercancel', markInteraction)
    }
  }, [itemCount, blocked, paused])

  function move(direction: number, wrap = false) {
    if (!track.current) return
    lastInteraction.current = Date.now()
    scrollStep(track.current, direction, wrap)
  }

  return { track, paused, setPaused, move }
}
