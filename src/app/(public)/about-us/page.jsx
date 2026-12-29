import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import AboutSections from '@/components/frontend/AboutSections';
import { PageHeader } from '@/components/frontend/Sections';

export async function generateMetadata() {
  return pageMetadata(await publicPage('about-us'));
}

export default async function About() {
  const [page, { partners }, { testimonials }, { faqs }] = await Promise.all([
    publicPage('about-us'),
    optionalApi('trusted-partners?status=active&limit=100', { partners: [] }),
    optionalApi('testimonials?status=active&limit=8', { testimonials: [] }),
    optionalApi('faqs?status=active&limit=100', { faqs: [] }),
  ]);
  return <>
    <PageHeader title={page.title} banner={page.fields.care_page_banner} pageKey="about-us" breadcrumb="About" />
    <AboutSections page={page} partners={partners} testimonials={testimonials} faqs={faqs.filter(faq => !faq.serviceId).slice(0, 6)} />
  </>;
}
