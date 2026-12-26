'use client';

import Link from '@/navigation/Link';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="card bg-white border-0 rounded-4 p-4 p-md-5" role="alert">
    <span className="text-uppercase small text-secondary mb-2">Administration</span>
    <h1 className="h4 mb-3">We couldn’t load this admin page.</h1>
    <p className="text-secondary">Try again, or return to the dashboard. If the problem continues, share the error reference with your administrator.</p>
    {error.digest && <p className="small text-secondary">Error reference: {error.digest}</p>}
    <div className="d-flex flex-wrap gap-3 mt-2">
      <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
      <Link href="/dashboard" className="btn btn-outline-primary">Back to dashboard</Link>
    </div>
  </section>;
}
