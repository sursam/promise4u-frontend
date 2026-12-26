import Api from '@/utils/Api';
import { CONTACT_COMMUNICATIONS } from '@/constants/ApplicationUrl';

const unwrap = (response: any) => response?.data ?? response;
export const communicationErrorMessage = (error: any, fallback: string) => {
  const message = error?.response?.data?.message || error?.message;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
};

export const submitContactForm = (payload: { name: string; email: string; phone?: string; subject: string; message: string }) => Api.POST(CONTACT_COMMUNICATIONS, payload);
export const submitServiceEnquiry = (payload: { name: string; email: string; phone: string; serviceSlug: string; message: string }) => Api.POST(`${CONTACT_COMMUNICATIONS}/service-enquiries`, payload);

export async function listCommunications(query: Record<string, string | number>) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => { if (value !== '') params.set(key, String(value)); });
  const payload = unwrap(await Api.GET(`${CONTACT_COMMUNICATIONS}?${params}`));
  return { communications: payload.communications || [], total: Number(payload.meta?.total || 0), totalPages: Number(payload.meta?.totalPages || 1) };
}
export async function getCommunication(id: string) { const payload = unwrap(await Api.GET(`${CONTACT_COMMUNICATIONS}/${encodeURIComponent(id)}`)); return payload.communication; }
export const updateCommunicationStatus = (id: string, status: string) => Api.PATCH(`${CONTACT_COMMUNICATIONS}/${encodeURIComponent(id)}/status`, { status });
export const deleteCommunication = (id: string) => Api.DELETE(`${CONTACT_COMMUNICATIONS}/${encodeURIComponent(id)}`);

export async function listServiceEnquiries(query: Record<string, string | number>) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => { if (value !== '') params.set(key, String(value)); });
  const payload = unwrap(await Api.GET(`${CONTACT_COMMUNICATIONS}/service-enquiries?${params}`));
  return { enquiries: payload.enquiries || [], total: Number(payload.meta?.total || 0), totalPages: Number(payload.meta?.totalPages || 1) };
}
export async function getServiceEnquiry(id: string) { const payload = unwrap(await Api.GET(`${CONTACT_COMMUNICATIONS}/service-enquiries/${encodeURIComponent(id)}`)); return payload.enquiry; }
export const updateServiceEnquiryStatus = (id: string, status: string) => Api.PATCH(`${CONTACT_COMMUNICATIONS}/service-enquiries/${encodeURIComponent(id)}/status`, { status });
export const deleteServiceEnquiry = (id: string) => Api.DELETE(`${CONTACT_COMMUNICATIONS}/service-enquiries/${encodeURIComponent(id)}`);
