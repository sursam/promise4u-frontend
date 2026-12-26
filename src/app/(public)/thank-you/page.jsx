import { pageMetadata, publicPage } from '@/lib/public-api';
import { Heading, PageHeader, RichText } from '@/components/frontend/Sections';
import { TemplateButton } from '@/components/frontend/SiteHeader';

export async function generateMetadata() {
  return pageMetadata(await publicPage('thank-you'));
}

export default async function ThankYou() {
  const page = await publicPage('thank-you');
  return <><PageHeader title={page.title} banner={page.fields.care_page_banner} /><section className="p4-inner-section text-center"><div className="container">
    <Heading center>{page.heading || page.title}</Heading>
    <RichText html={page.description} />
    <TemplateButton href="/">Back to Home</TemplateButton>
  </div></section></>;
}
