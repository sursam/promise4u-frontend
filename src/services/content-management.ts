import Api from '@/utils/Api';
import { API_URL } from '@/constants/ApplicationUrl';

const baseUrl = API_URL.replace(/\/+$/, '');
const partnersUrl = `${baseUrl}/trusted-partners`;
const faqsUrl = `${baseUrl}/faqs`;
const unwrap = (response: any) => response?.data ?? response;
export const listPartners = async () => unwrap(await Api.GET(`${partnersUrl}?limit=100`));
export const savePartner = (id: string | undefined, data: any) => id ? Api.PATCH(`${partnersUrl}/${encodeURIComponent(id)}`, data) : Api.POST(partnersUrl, data);
export const deletePartner = (id: string) => Api.DELETE(`${partnersUrl}/${encodeURIComponent(id)}`);
export const uploadPartnerLogo = async (file: File): Promise<string> => {
  const data = new FormData();
  data.append('logo', file);
  const result = unwrap(await Api.POSTDATA(`${partnersUrl}/upload-logo`, data));
  if (!result?.logo) throw new Error('Logo upload failed. Please try again.');
  return result.logo;
};
export const listFaqs = async () => unwrap(await Api.GET(`${faqsUrl}?limit=100`));
export const saveFaq = (id: string | undefined, data: any) => id ? Api.PATCH(`${faqsUrl}/${encodeURIComponent(id)}`, data) : Api.POST(faqsUrl, data);
export const deleteFaq = (id: string) => Api.DELETE(`${faqsUrl}/${encodeURIComponent(id)}`);
export const contentError = (error: any) => error?.response?.data?.message || error?.message || 'Request failed';
