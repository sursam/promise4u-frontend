'use client';

import { useState } from 'react';
import { publicPost } from '@/lib/public-client';

export default function ContactForm({ services, selectedService, initialSubject = '', button = 'Send Enquiry' }) {
  const [serviceSlug, setServiceSlug] = useState(selectedService);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const { firstName, lastName, email, phone, subject, message } = Object.fromEntries(new FormData(event.currentTarget));
    const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    setPending(true);
    setError('');
    try {
      const contact = { name, email, ...(phone.trim() ? { phone } : {}), message };
      if (serviceSlug) {
        await publicPost('contact/communications/service-enquiries', { ...contact, serviceSlug });
      } else {
        await publicPost('contact/communications', { ...contact, subject: subject?.trim() || 'Website enquiry' });
      }
      window.location.assign('/thank-you');
    } catch (err) {
      setError(err.message || 'Your enquiry could not be sent. Please try again.');
      setPending(false);
    }
  }

  const label = pending ? 'Sending…' : button;
  return <form className="contact-two__form form-one" onSubmit={submit}>
    <div className="form-one__group">
      <div className="form-one__control p4-contact-name">
        <label htmlFor="contact-first-name">First Name</label>
        <input id="contact-first-name" type="text" name="firstName" autoComplete="given-name" placeholder="First Name" required maxLength={75} />
      </div>
      <div className="form-one__control p4-contact-name">
        <label htmlFor="contact-last-name">Last Name</label>
        <input id="contact-last-name" type="text" name="lastName" autoComplete="family-name" placeholder="Last Name" maxLength={74} />
      </div>
      <div className="form-one__control">
        <label htmlFor="contact-phone">Phone{serviceSlug ? ' (required)' : ''}</label>
        <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your Phone" required={Boolean(serviceSlug)} maxLength={40} />
      </div>
      <div className="form-one__control">
        <label htmlFor="contact-email">Email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="Your Email" required maxLength={191} />
      </div>
      {(Boolean(services.length) || Boolean(initialSubject)) && <details className="form-one__control form-one__control--full p4-contact-details" open={selectedService || initialSubject ? true : undefined}>
        <summary>Add a service or subject</summary>
        <label htmlFor="contact-service">Service</label>
        <select id="contact-service" name="serviceSlug" value={serviceSlug} onChange={event => setServiceSlug(event.target.value)}>
          <option value="">General enquiry</option>
          {services.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
        </select>
        {!serviceSlug && <><label htmlFor="contact-subject">Subject (optional)</label><input id="contact-subject" type="text" name="subject" defaultValue={initialSubject} placeholder="Subject" minLength={2} maxLength={191} /></>}
      </details>}
      <div className="form-one__control form-one__control--full">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" placeholder="Write your message…" rows={5} required maxLength={5000} aria-describedby="p4-contact-note" />
      </div>
      <div className="form-one__control form-one__control--full">
        <p id="p4-contact-note">We use your details to respond. Please keep medical records and other sensitive information out of this form. In a medical emergency, call local emergency services.</p>
        {error && <p className="p4-error" role="alert">{error}</p>}
        <button type="submit" className="careold-btn" disabled={pending}><i aria-hidden="true">{label}</i><span>{label}</span></button>
      </div>
    </div>
  </form>;
}
