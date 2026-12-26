'use client';

export default function PublicError({ reset }) {
  return <section className="p4-inner-section text-center"><div className="container">
    <h1>This page is temporarily unavailable</h1>
    <p>Please try again in a moment.</p>
    <button type="button" className="careold-btn" onClick={reset}><i aria-hidden="true">Try Again</i><span>Try Again</span></button>
  </div></section>;
}
