import { optionalApi, pageMetadata, publicPage } from '@/lib/public-api';
import CareoldHome from '@/components/frontend/CareoldHome';
import { publicArticles } from '@/components/frontend/careold-content';

export async function generateMetadata() {
  const page = await publicPage('home');
  const metadata = pageMetadata(page);
  return { ...metadata, title: page.metaTitle ? metadata.title : { absolute: 'Promise4u Care Services Pvt Ltd' } };
}

export default async function Home() {
  const [home, about, { services }, { faqs }, { testimonials }, articles] = await Promise.all([
    publicPage('home'), optionalApi('pages/public/about-us', {}),
    optionalApi('services?status=active&showHome=true&sortBy=createdAt&sortOrder=asc&limit=6', { services: [] }),
    optionalApi('faqs?status=active&limit=100', { faqs: [] }),
    optionalApi('testimonials?status=active&limit=8', { testimonials: [] }),
    publicArticles(),
  ]);
  return <CareoldHome home={home} about={about.page} services={services} faqs={faqs.filter(item => !item.serviceId)} testimonials={testimonials} articles={articles} />;
}
