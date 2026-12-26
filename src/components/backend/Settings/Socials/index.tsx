'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { Plus, Trash2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { usePermissions } from '@/hooks/usePermissions';
import {
  getSocialSettings,
  socialSettingsErrorMessage,
  updateSocialSettings,
} from '@/services/social-settings';
import type { SocialSettingItem } from '@/types/social-settings';

interface SocialSettingsFormValues {
  socialSettings: SocialSettingItem[];
}

const emptySocial = (): SocialSettingItem => ({ iconClassName: '', iconName: '', url: '' });

const schema = Yup.object({
  socialSettings: Yup.array()
    .of(
      Yup.object({
        iconClassName: Yup.string().trim().max(100, 'Icon class name cannot exceed 100 characters').default(''),
        iconName: Yup.string().trim().max(100, 'Icon name cannot exceed 100 characters').default(''),
        url: Yup.string().trim().max(2048, 'URL cannot exceed 2048 characters').test(
          'valid-url',
          'Enter a valid URL beginning with http:// or https://',
          (value) => !value || /^https?:\/\/[^\s]+$/i.test(value),
        ).default(''),
      }),
    )
    .max(100, 'You can add up to 100 social links')
    .required(),
});

export default function SocialSettingsForm() {
  const { status } = useSession();
  const { can } = usePermissions();
  const canView = can('view', 'socials');
  const canEdit = can('edit', 'socials');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SocialSettingsFormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: { socialSettings: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'socialSettings' });

  useEffect(() => {
    if (status === 'loading') return;
    if (!canView) {
      setLoading(false);
      return;
    }
    void (async () => {
      try {
        setLoadError('');
        const items = await getSocialSettings();
        reset({
          socialSettings: items.map((item) => ({
            iconClassName: item.iconClassName || '',
            iconName: item.iconName || '',
            url: item.url || '',
          })),
        });
      } catch (error) {
        setLoadError(socialSettingsErrorMessage(error, 'Failed to load social settings'));
      } finally {
        setLoading(false);
      }
    })();
  }, [canView, reset, status]);

  const submit = async (values: SocialSettingsFormValues) => {
    if (saving || !canEdit) return;
    try {
      setSaving(true);
      const socialSettings = values.socialSettings.map((item) => ({
        iconClassName: item.iconClassName.trim(),
        iconName: item.iconName.trim(),
        url: item.url.trim(),
      }));
      const response = await updateSocialSettings(socialSettings);
      reset({ socialSettings });
      toast.success(response?.message || 'Social settings updated successfully');
    } catch (error) {
      toast.error(socialSettingsErrorMessage(error, 'Failed to update social settings'));
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return <Card className="bg-white border-0"><Card.Body className="p-5 text-center"><Spinner size="sm" className="me-2" />Loading social settings...</Card.Body></Card>;
  }

  if (!canView) return <Alert variant="warning">You do not have permission to view social settings.</Alert>;

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Settings</span>
          <h4>Social Settings</h4>
          <p>Add and maintain the social media links displayed on the website.</p>
        </div>
      </div>

      <Form onSubmit={handleSubmit(submit)} noValidate>
        <Card className="bg-white border-0 mb-4 cms-form-card">
          <Card.Body className="p-4">
            <div className="cms-section-heading">
              <span className="material-symbols-outlined">share</span>
              <div><h5>Social Links</h5><p>Configure icon classes, icon names, and destination URLs.</p></div>
            </div>

            {loadError ? <Alert variant="danger">{loadError}</Alert> : null}
            {!fields.length ? (
              <div className="text-center text-secondary border rounded-3 py-5 mb-4">
                <span className="material-symbols-outlined d-block fs-1 mb-2">share</span>
                <p className="mb-0">No social links added.</p>
              </div>
            ) : null}

            <div className="d-grid gap-3">
              {fields.map((field, index) => (
                <Card key={field.id} className="border rounded-3 shadow-none">
                  <Card.Body className="p-3 p-md-4">
                    <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                      <h6 className="mb-0">Social Item {index + 1}</h6>
                      <Button type="button" variant="outline-danger" size="sm" onClick={() => remove(index)} disabled={saving || !canEdit} className="d-inline-flex align-items-center gap-1">
                        <Trash2 size={15} /> Remove
                      </Button>
                    </div>
                    <Row className="g-3">
                      <Col lg={4} md={6}>
                        <Form.Label htmlFor={`social-class-${index}`}>Icon Class Name</Form.Label>
                        <Form.Control id={`social-class-${index}`} placeholder="fab" maxLength={100} isInvalid={Boolean(errors.socialSettings?.[index]?.iconClassName)} {...register(`socialSettings.${index}.iconClassName`)} />
                        <Form.Control.Feedback type="invalid">{errors.socialSettings?.[index]?.iconClassName?.message}</Form.Control.Feedback>
                      </Col>
                      <Col lg={4} md={6}>
                        <Form.Label htmlFor={`social-icon-${index}`}>Icon Name</Form.Label>
                        <Form.Control id={`social-icon-${index}`} placeholder="fa-facebook-f" maxLength={100} isInvalid={Boolean(errors.socialSettings?.[index]?.iconName)} {...register(`socialSettings.${index}.iconName`)} />
                        <Form.Control.Feedback type="invalid">{errors.socialSettings?.[index]?.iconName?.message}</Form.Control.Feedback>
                      </Col>
                      <Col lg={4} md={12}>
                        <Form.Label htmlFor={`social-url-${index}`}>URL</Form.Label>
                        <Form.Control id={`social-url-${index}`} type="url" placeholder="https://www.facebook.com/example" maxLength={2048} isInvalid={Boolean(errors.socialSettings?.[index]?.url)} {...register(`socialSettings.${index}.url`)} />
                        <Form.Control.Feedback type="invalid">{errors.socialSettings?.[index]?.url?.message}</Form.Control.Feedback>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>

            <Button type="button" variant="outline-primary" className="mt-4 d-inline-flex align-items-center gap-2" onClick={() => append(emptySocial())} disabled={saving || !canEdit || fields.length >= 100}>
              <Plus size={17} /> Add Social
            </Button>
          </Card.Body>
        </Card>

        <div className="cms-form-actions">
          <Button type="submit" className="btn-orange" disabled={saving || !canEdit || Boolean(loadError)}>
            {saving ? <><Spinner size="sm" className="me-2" />Saving...</> : 'Save Settings'}
          </Button>
        </div>
      </Form>
    </>
  );
}
