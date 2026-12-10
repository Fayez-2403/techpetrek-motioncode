import { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// /?site=<id>  →  /src/sites/<id>/App.tsx, imported on request (dev server, hmr off: new site folders work without a restart)
const id = (new URLSearchParams(location.search).get('site') || '').replace(/[^a-z0-9_-]/gi, '');
const Site = id ? lazy(() => import(/* @vite-ignore */ `/src/sites/${id}/App.tsx`)) : null;

function Index() {
  const ids = ['slop', 'folio', 'ink', 'haveli', 'relay', 'barish', 'ride', 'chai'];
  return <ul style={{ font: '16px system-ui', padding: 40 }}>{ids.map((s) => <li key={s}><a href={`/?site=${s}`}>{s}</a></li>)}</ul>;
}
createRoot(document.getElementById('root')!).render(<Suspense fallback={null}>{Site ? <Site /> : <Index />}</Suspense>);
