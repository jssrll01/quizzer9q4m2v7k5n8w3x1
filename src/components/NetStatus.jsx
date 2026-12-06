import { useEffect, useRef, useState } from 'react'
import { WifiOff, Wifi, RefreshCw } from 'lucide-react'
import { useOnline } from '../lib/sysinfo.js'
import { useUpdate } from '../lib/pwa.js'

export default function NetStatus() {
  const online = useOnline()
  const { ready, apply } = useUpdate()
  const [back, setBack] = useState(false)
  const was = useRef(online)

  useEffect(() => {
    if (online && !was.current) {
      was.current = true
      setBack(true)
      const t = setTimeout(() => setBack(false), 3000)
      return () => clearTimeout(t)
    }
    was.current = online
    if (!online) setBack(false)
    return undefined
  }, [online])

  return (
    <div className="netbar-wrap" aria-live="polite">
      {!online && (
        <div className="netbar off" role="status">
          <WifiOff size={16} aria-hidden="true" />
          <span>You are offline. Your quizzes still work.</span>
        </div>
      )}
      {online && back && (
        <div className="netbar on" role="status">
          <Wifi size={16} aria-hidden="true" />
          <span>Back online</span>
        </div>
      )}
      {ready && (
        <button type="button" className="netbar upd" onClick={apply}>
          <RefreshCw size={16} aria-hidden="true" />
          <span>New version ready. Tap to update.</span>
        </button>
      )}
    </div>
  )
}
