import './globals.css';

export const metadata = {
  title: { default: 'Promise4u Elder Care', template: '%s | Promise4u' },
  description: 'Elder care and family support in Kolkata, Sonarpur and nearby areas.',
  icons: { icon: '/promise4u/images/icon.png' },
};
export default function RootLayout({ children }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
