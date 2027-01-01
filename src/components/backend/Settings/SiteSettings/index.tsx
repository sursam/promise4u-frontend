'use client';

import { adminMediaUrl as mediaUrl } from '@/utils/adminMediaUrl';

import { yupResolver } from '@hookform/resolvers/yup';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import RichTextEditor from '@/components/backend/Pages/RichTextEditor';
import { usePermissions } from '@/hooks/usePermissions';
import { getSiteSettings, siteSettingsErrorMessage, updateSiteSettings } from '@/services/site-settings';

interface SiteSettingsFormValues {
  headerAddress: string;
  headerEmail: string;
  headerPhone: string;
  siteLogoAlt: string;
  footerTitle: string;
  footerDescription: string;
  footerCopyright: string;
  footerPhone: string;
  footerEmail: string;
  footerAddress: string;
  siteLogo?: FileList;
  footerLogo?: FileList;
  defaultBanner?: FileList;
}

const allowedImageTypes = ['image/webp', 'image/jpeg', 'image/png'];
const allowedLogoTypes = [...allowedImageTypes, 'image/svg+xml'];
const schema = Yup.object({
  headerAddress: Yup.string().trim().max(1000, 'Address cannot exceed 1000 characters').default(''),
  headerEmail: Yup.string().trim().email('Enter a valid email address').max(320).default(''),
  headerPhone: Yup.string().trim().max(100, 'Phone cannot exceed 100 characters').default(''),
  siteLogoAlt: Yup.string().trim().max(255, 'Alt text cannot exceed 255 characters').default(''),
  footerTitle: Yup.string().trim().max(255, 'Title cannot exceed 255 characters').default(''),
  footerDescription: Yup.string().max(100000).default(''),
  footerCopyright: Yup.string().max(100000).default(''),
  footerPhone: Yup.string().trim().max(100, 'Phone cannot exceed 100 characters').default(''),
  footerEmail: Yup.string().trim().email('Enter a valid email address').max(320).default(''),
  footerAddress: Yup.string().trim().max(1000, 'Address cannot exceed 1000 characters').default(''),
  siteLogo: Yup.mixed<FileList>()
    .test('fileType', 'Use an SVG, WebP, JPEG, or PNG image', (files) => !files?.[0] || allowedLogoTypes.includes(files[0].type))
    .test('fileSize', 'Image must not exceed 5 MB', (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
    .optional(),
  footerLogo: Yup.mixed<FileList>()
    .test('fileType', 'Use an SVG, WebP, JPEG, or PNG image', (files) => !files?.[0] || allowedLogoTypes.includes(files[0].type))
    .test('fileSize', 'Image must not exceed 5 MB', (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
    .optional(),
  defaultBanner: Yup.mixed<FileList>()
    .test('fileType', 'Use a WebP, JPEG, or PNG image', (files) => !files?.[0] || allowedImageTypes.includes(files[0].type))
    .test('fileSize', 'Image must not exceed 5 MB', (files) => !files?.[0] || files[0].size <= 5 * 1024 * 1024)
    .optional(),
});

const defaults: SiteSettingsFormValues = {
  headerAddress: '', headerEmail: '', headerPhone: '', siteLogoAlt: '', footerTitle: '',
  footerDescription: '', footerCopyright: '', footerPhone: '', footerEmail: '', footerAddress: '',
};



export default function SiteSettingsForm() {
  const { status } = useSession();
  const { can } = usePermissions();
  const canView = can('view', 'site-settings');
  const canEdit = can('edit', 'site-settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [existingLogo, setExistingLogo] = useState('');
  const [removeSiteLogo, setRemoveSiteLogo] = useState(false);
  const [existingFooterLogo, setExistingFooterLogo] = useState('');
  const [removeFooterLogo, setRemoveFooterLogo] = useState(false);
  const [existingDefaultBanner, setExistingDefaultBanner] = useState('');
  const [removeDefaultBanner, setRemoveDefaultBanner] = useState(false);

  const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<SiteSettingsFormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: defaults,
  });

  const logoFile = watch('siteLogo')?.[0];
  const logoPreview = useMemo(() => logoFile ? URL.createObjectURL(logoFile) : existingLogo, [logoFile, existingLogo]);

  const footerLogoFile = watch('footerLogo')?.[0];
  const footerLogoPreview = useMemo(() => footerLogoFile ? URL.createObjectURL(footerLogoFile) : existingFooterLogo, [footerLogoFile, existingFooterLogo]);

  const defaultBannerFile = watch('defaultBanner')?.[0];
  const defaultBannerPreview = useMemo(() => defaultBannerFile ? URL.createObjectURL(defaultBannerFile) : existingDefaultBanner, [defaultBannerFile, existingDefaultBanner]);

  useEffect(() => () => {
    if (logoFile && logoPreview) URL.revokeObjectURL(logoPreview);
    if (footerLogoFile && footerLogoPreview) URL.revokeObjectURL(footerLogoPreview);
    if (defaultBannerFile && defaultBannerPreview) URL.revokeObjectURL(defaultBannerPreview);
  }, [logoFile, logoPreview, footerLogoFile, footerLogoPreview, defaultBannerFile, defaultBannerPreview]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!canView) { setLoading(false); return; }
    void (async () => {
      try {
        setLoadError('');
        const item = await getSiteSettings();
        reset({
          headerAddress: item.header.address || '', headerEmail: item.header.email || '', headerPhone: item.header.phone || '',
          siteLogoAlt: item.header.siteLogoAlt || '',
          footerTitle: item.footer.title || '', footerDescription: item.footer.description || '', footerCopyright: item.footer.copyright || '',
          footerPhone: item.footer.phone || '', footerEmail: item.footer.email || '', footerAddress: item.footer.address || '',
        });
        setExistingLogo(mediaUrl(item.header.siteLogo));
        setRemoveSiteLogo(false);
        setExistingFooterLogo(mediaUrl(item.footer.footerLogo));
        setRemoveFooterLogo(false);
        setExistingDefaultBanner(mediaUrl(item.pages?.defaultBanner));
        setRemoveDefaultBanner(false);
      } catch (error) {
        setLoadError(siteSettingsErrorMessage(error, 'Failed to load site settings'));
      } finally { setLoading(false); }
    })();
  }, [canView, reset, status]);

  const submit = async (values: SiteSettingsFormValues) => {
    if (saving || !canEdit) return;
    const payload = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key !== 'siteLogo' && key !== 'footerLogo' && key !== 'defaultBanner') payload.append(key, String(value ?? '').trim());
    });
    if (values.siteLogo?.[0]) payload.append('siteLogo', values.siteLogo[0]);
    if (values.footerLogo?.[0]) payload.append('footerLogo', values.footerLogo[0]);
    if (values.defaultBanner?.[0]) payload.append('defaultBanner', values.defaultBanner[0]);
    payload.append('removeSiteLogo', String(removeSiteLogo));
    payload.append('removeFooterLogo', String(removeFooterLogo));
    payload.append('removeDefaultBanner', String(removeDefaultBanner));
    try {
      setSaving(true);
      const response = await updateSiteSettings(payload);
      const item = response.siteSettings;
      reset({
        headerAddress: item.header.address, headerEmail: item.header.email, headerPhone: item.header.phone,
        siteLogoAlt: item.header.siteLogoAlt || '',
        footerTitle: item.footer.title, footerDescription: item.footer.description, footerCopyright: item.footer.copyright,
        footerPhone: item.footer.phone, footerEmail: item.footer.email, footerAddress: item.footer.address,
      });
      setExistingLogo(mediaUrl(item.header.siteLogo));
      setRemoveSiteLogo(false);
      setExistingFooterLogo(mediaUrl(item.footer.footerLogo));
      setRemoveFooterLogo(false);
      setExistingDefaultBanner(mediaUrl(item.pages?.defaultBanner));
      setRemoveDefaultBanner(false);
      toast.success(response.message || 'Site settings updated successfully');
    } catch (error) {
      toast.error(siteSettingsErrorMessage(error, 'Failed to update site settings'));
    } finally { setSaving(false); }
  };

  if (status === 'loading' || loading) return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading site settings...</Card.Body></Card>;
  if (!canView) return <Alert variant="warning">You do not have permission to view site settings.</Alert>;

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4"><div><span className="client-projects-eyebrow">Settings</span><h4>Site Settings</h4><p>Manage common header and footer information for the website.</p></div></div>
      <Form onSubmit={handleSubmit(submit)} noValidate>
        {loadError ? <Alert variant="danger">{loadError}</Alert> : null}
        <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4">
          <div className="cms-section-heading"><span className="material-symbols-outlined">web_asset</span><div><h5>Header</h5><p>Contact information and branding displayed in the website header.</p></div></div>
          <Row className="g-4">
            <Col lg={6}><Form.Label>Address</Form.Label><Form.Control as="textarea" rows={2} placeholder="123 Example Street, Darwin NT 0800" isInvalid={Boolean(errors.headerAddress)} {...register('headerAddress')} /><Form.Control.Feedback type="invalid">{errors.headerAddress?.message}</Form.Control.Feedback></Col>
            <Col lg={3} md={6}><Form.Label>Email</Form.Label><Form.Control type="email" placeholder="info@example.com" isInvalid={Boolean(errors.headerEmail)} {...register('headerEmail')} /><Form.Control.Feedback type="invalid">{errors.headerEmail?.message}</Form.Control.Feedback></Col>
            <Col lg={3} md={6}><Form.Label>Phone Number</Form.Label><Form.Control placeholder="+61 8 1234 5678" isInvalid={Boolean(errors.headerPhone)} {...register('headerPhone')} /><Form.Control.Feedback type="invalid">{errors.headerPhone?.message}</Form.Control.Feedback></Col>
            <Col xs={12}><Form.Label>Site Logo</Form.Label><div className="cms-image-upload"><Form.Control type="file" accept="image/svg+xml,image/webp,image/jpeg,image/png,.svg" isInvalid={Boolean(errors.siteLogo)} {...register('siteLogo', { onChange: () => setRemoveSiteLogo(false) })} /><Form.Control.Feedback type="invalid">{errors.siteLogo?.message}</Form.Control.Feedback><Form.Text>SVG, WebP, JPEG, or PNG, up to 5 MB.</Form.Text>{logoPreview ? <div className="cms-image-preview mt-2"><Image src={logoPreview} width={220} height={90} alt="Site logo preview" unoptimized style={{ objectFit: 'contain' }} /><Button type="button" variant="outline-danger" size="sm" onClick={() => { setValue('siteLogo', undefined); setExistingLogo(''); setRemoveSiteLogo(true); }}>Remove</Button></div> : null}</div></Col>
            <Col xs={12}><Form.Label>Site Logo Alt Text</Form.Label><Form.Control placeholder="Promise4u Care Services Pvt Ltd" isInvalid={Boolean(errors.siteLogoAlt)} {...register('siteLogoAlt')} /><Form.Control.Feedback type="invalid">{errors.siteLogoAlt?.message}</Form.Control.Feedback></Col>
          </Row>
        </Card.Body></Card>

        <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4">
          <div className="cms-section-heading"><span className="material-symbols-outlined">panorama</span><div><h5>Page Banners</h5><p>Fallback banner used when an individual page does not have a Page Banner image.</p></div></div>
          <Row className="g-4">
            <Col xs={12}><Form.Label>Default Page Banner</Form.Label><div className="cms-image-upload"><Form.Control type="file" accept="image/webp,image/jpeg,image/png" isInvalid={Boolean(errors.defaultBanner)} {...register('defaultBanner', { onChange: () => setRemoveDefaultBanner(false) })} /><Form.Control.Feedback type="invalid">{errors.defaultBanner?.message}</Form.Control.Feedback><Form.Text>Recommended 1920 × 600 px. WebP, JPEG, or PNG, up to 5 MB. If empty, pages without their own banner show no image.</Form.Text>{defaultBannerPreview ? <div className="cms-image-preview mt-2"><Image src={defaultBannerPreview} width={320} height={100} alt="Default page banner preview" unoptimized style={{ objectFit: 'cover' }} /><Button type="button" variant="outline-danger" size="sm" onClick={() => { setValue('defaultBanner', undefined); setExistingDefaultBanner(''); setRemoveDefaultBanner(true); }}>Remove</Button></div> : null}</div></Col>
          </Row>
        </Card.Body></Card>

        <Card className="bg-white border-0 mb-4 cms-form-card"><Card.Body className="p-4">
          <div className="cms-section-heading"><span className="material-symbols-outlined">vertical_align_bottom</span><div><h5>Footer</h5><p>Content and contact information displayed in the website footer.</p></div></div>
          <Row className="g-4">
            <Col xs={12}><Form.Label>Title</Form.Label><Form.Control placeholder="About Promise4u" isInvalid={Boolean(errors.footerTitle)} {...register('footerTitle')} /><Form.Control.Feedback type="invalid">{errors.footerTitle?.message}</Form.Control.Feedback></Col>
            <Col xs={12}><Form.Label>Description</Form.Label><Controller name="footerDescription" control={control} render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />} /></Col>
            <Col xs={12}><Form.Label>Copyright</Form.Label><Controller name="footerCopyright" control={control} render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} disabled={saving} />} /></Col>
            <Col lg={4} md={6}><Form.Label>Footer Phone</Form.Label><Form.Control placeholder="+61 8 1234 5678" isInvalid={Boolean(errors.footerPhone)} {...register('footerPhone')} /><Form.Control.Feedback type="invalid">{errors.footerPhone?.message}</Form.Control.Feedback></Col>
            <Col lg={4} md={6}><Form.Label>Footer Email</Form.Label><Form.Control type="email" placeholder="info@example.com" isInvalid={Boolean(errors.footerEmail)} {...register('footerEmail')} /><Form.Control.Feedback type="invalid">{errors.footerEmail?.message}</Form.Control.Feedback></Col>
            <Col lg={4}><Form.Label>Registered Office Address</Form.Label><Form.Control placeholder="Street address, city, PIN code, state" isInvalid={Boolean(errors.footerAddress)} {...register('footerAddress')} /><Form.Control.Feedback type="invalid">{errors.footerAddress?.message}</Form.Control.Feedback></Col>
            <Col xs={12}><Form.Label>Footer Logo</Form.Label><div className="cms-image-upload"><Form.Control type="file" accept="image/svg+xml,image/webp,image/jpeg,image/png,.svg" isInvalid={Boolean(errors.footerLogo)} {...register('footerLogo', { onChange: () => setRemoveFooterLogo(false) })} /><Form.Control.Feedback type="invalid">{errors.footerLogo?.message}</Form.Control.Feedback><Form.Text>SVG, WebP, JPEG, or PNG, up to 5 MB.</Form.Text>{footerLogoPreview ? <div className="cms-image-preview mt-2"><Image src={footerLogoPreview} width={220} height={90} alt="Footer logo preview" unoptimized style={{ objectFit: 'contain' }} /><Button type="button" variant="outline-danger" size="sm" onClick={() => { setValue('footerLogo', undefined); setExistingFooterLogo(''); setRemoveFooterLogo(true); }}>Remove</Button></div> : null}</div></Col>
          </Row>
        </Card.Body></Card>
        <div className="cms-form-actions"><Button type="submit" className="btn-orange" disabled={saving || !canEdit || Boolean(loadError)}>{saving ? <><Spinner size="sm" className="me-2" />Saving...</> : 'Save Settings'}</Button></div>
      </Form>
    </>
  );
}
