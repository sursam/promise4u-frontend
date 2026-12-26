import Link from '@/navigation/Link';

export default function AdminNotFound() {
  return <section className="card bg-white border-0 rounded-4 p-4 p-md-5 text-center">
    <span className="text-uppercase small text-secondary mb-2">Administration / Page not found</span>
    <div className="display-1 fw-bold text-primary mb-3" aria-hidden="true">404</div>
    <h1 className="h4 mb-3">This admin page could not be found.</h1>
    <p className="text-secondary mb-4">The address may have changed. Choose a section from the sidebar or return to your dashboard.</p>
    <div><Link href="/dashboard" className="btn btn-primary">Back to dashboard</Link></div>
  </section>;
}
