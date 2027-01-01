import './globals.css';

export const metadata = {
  title: { default: 'Promise4u Care Services Pvt Ltd', template: '%s | Promise4u Care Services Pvt Ltd' },
  description: 'Elder care and family support in South Kolkata.',
  icons: { icon: '/promise4u/images/icon.png' },
};
export default function RootLayout({ children }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
