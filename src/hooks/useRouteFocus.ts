import { useEffect, useRef, type RefObject } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/** Tells keyboard and screen reader users that the route has changed. */
export function useRouteFocus(): RefObject<HTMLElement | null> {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const mainRef = useRef<HTMLElement>(null)
  // A layout that mounts on a navigation, not on page load, is a new route too.
  const previousPathname = useRef(navigationType === 'POP' ? pathname : null)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    const main = mainRef.current
    if (main && !main.contains(document.activeElement)) main.focus()
  }, [pathname])

  return mainRef
}
