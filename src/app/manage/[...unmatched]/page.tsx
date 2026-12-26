import { notFound } from 'next/navigation';

// Match unknown admin URLs inside /manage so the admin layout stays mounted.
export default function UnknownAdminPage() {
  notFound();
}
