import { PageHeader, RichText } from '@/components/frontend/Sections';
import { TemplateButton } from '@/components/frontend/SiteHeader';

import { optionalApi } from '@/lib/public-api';
import { fieldsOf } from '@/components/frontend/careold-content';

export default async function NotFound() {
  const payload = await optionalApi('pages/public/page-not-found', null);
  const page = payload?.page;
  return <><PageHeader title={page?.title || "Page Not Found"} banner={fieldsOf(payload).care_page_banner} /><section className="error-404"><div className="container text-center">
    <h2 className="error-404__title">{page?.heading || "404"}</h2>
    {page?.description ? <RichText html={page.description} /> : <p>Visit the homepage or explore our care services.</p>}
    <TemplateButton href="/">Back to Home</TemplateButton>
  </div></section></>;
}
