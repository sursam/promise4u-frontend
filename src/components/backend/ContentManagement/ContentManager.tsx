"use client";
import RowActions from "@/components/backend/Tables/RowActions";
import { useEffect, useState } from 'react';
import { Button, Card, Col, Dropdown, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { contentError, deleteFaq, deletePartner, listFaqs, listPartners, saveFaq, savePartner, uploadPartnerLogo } from '@/services/content-management';
import { listServices } from '@/services/services';
import { API_URL } from '@/constants/ApplicationUrl';

const blankPartner = { name: '', logo: '', logoAltText: '', websiteUrl: '', sortOrder: 0, status: 'active' };
const blankFaq = { question: '', answer: '', serviceId: '', sortOrder: 0, status: 'active' };
const logoUrl = (src: string) => src?.startsWith('/uploads/') ? new URL(src, API_URL).href : src;
const logoTypes = new Set(['image/svg+xml', 'image/webp', 'image/jpeg', 'image/png']);
export default function ContentManager({ type }: { type: 'partners' | 'faqs' }) {
  const isFaq = type === 'faqs'; const blank = isFaq ? blankFaq : blankPartner;
  const [items, setItems] = useState<any[]>([]); const [form, setForm] = useState<any>(blank); const [editing, setEditing] = useState<any>(); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [services, setServices] = useState<any[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoError, setLogoError] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);
  useEffect(() => {
    if (!logoFile) { setLogoPreview(logoUrl(form.logo || '')); return; }
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile, form.logo]);
  const resetLogo = () => { setLogoFile(null); setLogoError(''); setFileInputKey((key) => key + 1); };
  const chooseLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) { setLogoFile(null); setLogoError(''); return; }
    if (!logoTypes.has(file.type) || !/\.(svg|webp|jpe?g|png)$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
      setLogoFile(null); setLogoError('Choose an SVG, WebP, JPEG, or PNG image up to 5 MB.'); event.target.value = ''; return;
    }
    setLogoError(''); setLogoFile(file);
  };
  const load = async () => { try { setLoading(true); const result = isFaq ? await listFaqs() : await listPartners(); setItems(isFaq ? result.faqs || [] : result.partners || []); if (isFaq) setServices((await listServices({ page: 1, limit: 100, status: 'active' })).services); } catch (error) { toast.error(contentError(error)); } finally { setLoading(false); } };
  useEffect(() => { void load(); }, [isFaq]);
  const update = (key: string, value: any) => setForm((current: any) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!isFaq && (logoError || (!logoFile && !form.logo))) { setLogoError(logoError || 'Choose a partner logo.'); return; } try { setSaving(true); if (isFaq) await saveFaq(editing?.id, { ...form, sortOrder: Number(form.sortOrder) }); else await savePartner(editing?.id, { ...form, logo: logoFile ? await uploadPartnerLogo(logoFile) : form.logo, websiteUrl: form.websiteUrl || undefined, sortOrder: Number(form.sortOrder) }); toast.success(`${isFaq ? 'FAQ' : 'Partner'} saved`); setEditing(undefined); setForm(blank); resetLogo(); await load(); } catch (error) { toast.error(contentError(error)); } finally { setSaving(false); } };
  const edit = (item: any) => { resetLogo(); setEditing(item); setForm(isFaq ? { question: item.question, answer: item.answer, serviceId: item.serviceId ? String(item.serviceId) : '', sortOrder: item.sortOrder, status: item.status } : { name: item.name, logo: item.logo, logoAltText: item.logoAltText || '', websiteUrl: item.websiteUrl || '', sortOrder: item.sortOrder, status: item.status }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const remove = async (item: any) => { if (!window.confirm(`Delete ${isFaq ? 'this FAQ' : item.name}?`)) return; try { isFaq ? await deleteFaq(item.id) : await deletePartner(item.id); toast.success('Deleted successfully'); await load(); } catch (error) { toast.error(contentError(error)); } };
  return <><div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">CMS / {isFaq ? 'FAQ Management' : 'Trusted Partners'}</span><h4>{isFaq ? 'FAQ Management' : 'Trusted Partners'}</h4><p>{isFaq ? 'Manage global and service-specific questions.' : 'Manage reusable partner logos and destinations.'}</p></div></div>
    <Form onSubmit={submit}><Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4"><h5>{editing ? 'Edit' : 'Add'} {isFaq ? 'FAQ' : 'Partner'}</h5><Row className="g-3 mt-1">{isFaq ? <><Col md={8}><Form.Label>Question *</Form.Label><Form.Control required value={form.question} onChange={(e) => update('question', e.target.value)} /></Col><Col md={4}><Form.Label>Associated Service</Form.Label><Form.Select value={form.serviceId} onChange={(e) => update('serviceId', e.target.value)}><option value="">Global FAQ</option>{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</Form.Select></Col><Col xs={12}><Form.Label>Answer *</Form.Label><Form.Control required as="textarea" rows={5} value={form.answer} onChange={(e) => update('answer', e.target.value)} /></Col></> : <><Col md={6}><Form.Label>Partner Name *</Form.Label><Form.Control required value={form.name} onChange={(e) => update('name', e.target.value)} /></Col><Col md={6}><Form.Label htmlFor="partner-logo">Partner Logo *</Form.Label><Form.Control key={fileInputKey} id="partner-logo" type="file" accept=".svg,.webp,.jpg,.jpeg,.png,image/svg+xml,image/webp,image/jpeg,image/png" onChange={chooseLogo} disabled={saving} isInvalid={!!logoError} aria-describedby="partner-logo-help" /><Form.Control.Feedback type="invalid">{logoError}</Form.Control.Feedback><Form.Text id="partner-logo-help">SVG, WebP, JPEG, or PNG, up to 5 MB.</Form.Text>{logoPreview ? <div className="mt-3 p-3 border rounded bg-light d-flex align-items-center gap-3"><img src={logoPreview} alt={form.logoAltText || 'Partner logo preview'} style={{ width: 150, height: 65, objectFit: 'contain' }} /><small className="text-secondary">{logoFile ? logoFile.name : 'Current logo. Choose a file to replace it.'}</small></div> : null}</Col><Col md={6}><Form.Label>Logo Alt Text</Form.Label><Form.Control value={form.logoAltText} onChange={(e) => update('logoAltText', e.target.value)} /></Col><Col md={6}><Form.Label>Website URL</Form.Label><Form.Control type="url" value={form.websiteUrl} onChange={(e) => update('websiteUrl', e.target.value)} /></Col></>}<Col md={3}><Form.Label>Sort Order</Form.Label><Form.Control type="number" min={0} value={form.sortOrder} onChange={(e) => update('sortOrder', e.target.value)} /></Col><Col md={3}><Form.Label>Status</Form.Label><Form.Select value={form.status} onChange={(e) => update('status', e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option></Form.Select></Col><Col xs={12} className="d-flex gap-2"><Button type="submit" className="btn-orange" disabled={saving}>{saving ? <Spinner size="sm" /> : 'Save'}</Button>{editing ? <Button variant="light" onClick={() => { setEditing(undefined); setForm(blank); resetLogo(); }}>Cancel</Button> : null}</Col></Row></Card.Body></Card></Form>
    <Card className="bg-white border-0"><Card.Body className="p-4"><div className="table-responsive"><Table className="align-middle roles-table cms-pages-table cms-content-table"><thead><tr><th>{isFaq ? 'Question' : 'Partner'}</th>{isFaq ? <th>Service</th> : <th>Logo</th>}<th>Order</th><th>Status</th><th className="cms-actions-heading">Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan={6}><Spinner size="sm" /> Loading...</td></tr> : items.map((item) => <tr key={item.id}><td>{isFaq ? item.question : item.name}</td><td>{isFaq ? item.service?.title || 'Global' : <img src={logoUrl(item.logo)} alt={item.logoAltText || item.name} style={{ width: 100, height: 45, objectFit: 'contain' }} />}</td><td>{item.sortOrder}</td><td><span className={`cms-status cms-status-${item.status}`}>{item.status === 'active' ? 'Active' : 'Inactive'}</span></td><td><RowActions label={isFaq ? item.question : item.name}><Dropdown.Item as="button" onClick={() => edit(item)}>Edit</Dropdown.Item><Dropdown.Item as="button" className="text-danger" onClick={() => void remove(item)}>Delete</Dropdown.Item></RowActions></td></tr>)}</tbody></Table></div></Card.Body></Card></>;
}
