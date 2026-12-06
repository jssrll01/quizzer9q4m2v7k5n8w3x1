import { useEffect, useState } from 'react'

function parse() {
  const path = window.location.hash.replace(/^#/, '') || '/'
  return { path, parts: path.split('/').filter(Boolean) }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const onChange = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function go(path) {
  window.location.hash = path
}
