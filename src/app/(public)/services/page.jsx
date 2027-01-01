import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import { Heading, PageHeader, RichText, ServicesGrid } from '@/components/frontend/Sections';
import { templateImages } from '@/components/frontend/careold-content';

export async function generateMetadata() {
  return pageMetadata(await publicPage('services'));
}

export default async function Services() {
  const [page, { services }] = await Promise.all([
    publicPage('services'),
    optionalApi('services?status=active&sortBy=createdAt&sortOrder=asc&limit=100', { services: [] }),
  ]);
  return <>
    <PageHeader title={page.title} banner={page.fields.care_page_banner} pageKey="services" />
    <section className="service-two service-two--page">
      <div className="service-two__bg" style={{ backgroundImage: `url(${templateImages}shapes/service-bg-2.jpg)` }} />
      <div className="container">
        <Heading center>{page.heading || page.title}</Heading>
        <RichText html={page.description} className="text-center p4-content-intro" />
        <ServicesGrid services={services.filter(service => !service.details?.supplementary)} />
      </div>
    </section>
  </>;
}
