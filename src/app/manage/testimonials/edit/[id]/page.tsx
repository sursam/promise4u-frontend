import TestimonialForm from "@/components/backend/Testimonials/TestimonialForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TestimonialForm testimonialId={id} />;
}
