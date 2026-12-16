import { useEffect, useRef, useState } from 'react'

/**
 * Becomes true shortly before the element scrolls into view, once.
 *
 * The landing page holds hundreds of cards across its bands. Rendering them
 * all up front costs a long first paint for bands the visitor may never
 * reach, so a band renders its placeholder until this flips, then swaps in
 * the real grid while it is still about a viewport away. The margin is the
 * preload distance: wide enough that the swap rarely shows, narrow enough
 * that far bands cost nothing.
 */
export function useDeferredVisible<T extends HTMLElement>(rootMargin = '900px 0px') {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (visible) return
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [rootMargin, visible])

  return { ref, visible }
}
