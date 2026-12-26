import Link from 'next/link';

export default function NotFound() {
  return <main style={{ maxWidth: 680, margin: '12vh auto', padding: '0 24px' }}>
    <h1>Page not found</h1>
    <p>We couldn’t find that Promise4u page.</p>
    <Link href="/">Back to home</Link>
  </main>;
}
