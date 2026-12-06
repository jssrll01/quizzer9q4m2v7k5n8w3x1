import { lazy, Suspense, useEffect } from 'react'
import { useRoute } from './lib/router.js'
import BottomNav, { tabFor } from './components/BottomNav.jsx'
import Home from './pages/Home.jsx'
import Library from './pages/Library.jsx'
import Editor from './pages/Editor.jsx'
import Import from './pages/Import.jsx'
import Take from './pages/Take.jsx'
import Results from './pages/Results.jsx'
import Guide from './pages/Guide.jsx'
import NetStatus from './components/NetStatus.jsx'

const loadCertificate = () => import('./pages/Certificate.jsx')
const CertificatePage = lazy(loadCertificate)

export default function App() {
  const { path, parts } = useRoute()
  const [a, b] = parts
  const showNav = a !== 'take'

  useEffect(() => {
    if (!import.meta.env.PROD) return undefined
    const id = setTimeout(loadCertificate, 3000)
    return () => clearTimeout(id)
  }, [])

  let page
  if (a === 'library') page = <Library mode={b} />
  else if (a === 'create') page = <Editor />
  else if (a === 'edit') page = <Editor quizId={b} />
  else if (a === 'import') page = <Import />
  else if (a === 'take') page = <Take quizId={b} />
  else if (a === 'results') page = <Results attemptId={b} />
  else if (a === 'guide') page = <Guide />
  else if (a === 'certificate') {
    page = (
      <Suspense fallback={<p className="muted">Loading...</p>}>
        <CertificatePage attemptId={b} />
      </Suspense>
    )
  } else page = <Home />

  return (
    <div className="shell">
      <main key={path} className={'page' + (showNav ? ' has-nav' : '')}>
        {page}
      </main>
      <BottomNav active={tabFor(a)} hidden={!showNav} />
      <NetStatus />
    </div>
  )
}
