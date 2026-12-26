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
  counterSettingsErrorMessage,
  getCounterSettings,
  updateCounterSettings,
} from '@/services/counter-settings';
import type { CounterSettingItem } from '@/types/counter-settings';

interface CounterSettingsFormValues {
  counterSettings: CounterSettingItem[];
}

const emptyCounter = (): CounterSettingItem => ({
  icon: 'icon-truck',
  value: '',
  suffix: '',
  label: '',
  status: 'active',
});

const schema = Yup.object({
  counterSettings: Yup.array()
    .of(
      Yup.object({
        icon: Yup.string().trim().required('Icon is required').max(255, 'Icon cannot exceed 255 characters'),
        value: Yup.string().trim().required('Value is required').max(100, 'Value cannot exceed 100 characters'),
        suffix: Yup.string().trim().max(20, 'Suffix cannot exceed 20 characters').default(''),
        label: Yup.string().trim().required('Label is required').max(255, 'Label cannot exceed 255 characters'),
        status: Yup.string().oneOf(['active', 'inactive']).default('active'),
      }),
    )
    .max(50, 'You can add up to 50 counters')
    .required(),
});

export default function CounterSettingsForm() {
  const { status } = useSession();
  const { can } = usePermissions();
  const canView =
    can('view', 'counter-settings') ||
    can('view', 'settings/counter-settings') ||
    can('view', 'site-settings');
  const canEdit =
    can('edit', 'counter-settings') ||
    can('edit', 'settings/counter-settings') ||
    can('edit', 'site-settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CounterSettingsFormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues: { counterSettings: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'counterSettings' });

  useEffect(() => {
    if (status === 'loading') return;
    if (!canView) {
      setLoading(false);
      return;
    }
    void (async () => {
      try {
        setLoadError('');
        const items = await getCounterSettings();
        reset({
          counterSettings: items.map((item) => ({
            icon: item.icon || '',
            value: item.value || '',
            suffix: item.suffix || '',
            label: item.label || '',
            status: item.status || 'active',
          })),
        });
      } catch (error) {
        setLoadError(counterSettingsErrorMessage(error, 'Failed to load counter settings'));
      } finally {
        setLoading(false);
      }
    })();
  }, [canView, reset, status]);

  const submit = async (values: CounterSettingsFormValues) => {
    if (saving || !canEdit) return;
    try {
      setSaving(true);
      const counterSettings = values.counterSettings.map((item) => ({
        icon: item.icon.trim(),
        value: item.value.trim(),
        suffix: (item.suffix || '').trim(),
        label: item.label.trim(),
        status: item.status || 'active',
      }));
      const response = await updateCounterSettings(counterSettings);
      reset({ counterSettings });
      toast.success(response?.message || 'Counter settings updated successfully');
    } catch (error) {
      toast.error(counterSettingsErrorMessage(error, 'Failed to update counter settings'));
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <Card className="bg-white border-0">
        <Card.Body className="p-5 text-center">
          <Spinner size="sm" className="me-2" />
          Loading counter settings...
        </Card.Body>
      </Card>
    );
  }

  if (!canView) return <Alert variant="warning">You do not have permission to view counter settings.</Alert>;

  return (
    <>
      <div className="client-projects-header roles-page-header mb-4">
        <div>
          <span className="client-projects-eyebrow">Settings</span>
          <h4>Counter Settings</h4>
          <p>Add and maintain key stats and counter milestones displayed on the home page.</p>
        </div>
      </div>

      <Form onSubmit={handleSubmit(submit)} noValidate>
        <Card className="bg-white border-0 mb-4 cms-form-card">
          <Card.Body className="p-4">
            <div className="cms-section-heading">
              <span className="material-symbols-outlined">speed</span>
              <div>
                <h5>Home Page Counters</h5>
                <p>Configure numeric values, suffixes, labels, and icons for each counter metric.</p>
              </div>
            </div>

            {loadError ? <Alert variant="danger">{loadError}</Alert> : null}
            {!fields.length ? (
              <div className="text-center text-secondary border rounded-3 py-5 mb-4">
                <span className="material-symbols-outlined d-block fs-1 mb-2">speed</span>
                <p className="mb-0">No counters configured.</p>
              </div>
            ) : null}

            <div className="d-grid gap-3">
              {fields.map((field, index) => (
                <Card key={field.id} className="border rounded-3 shadow-none">
                  <Card.Body className="p-3 p-md-4">
                    <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                      <h6 className="mb-0">Counter Item #{index + 1}</h6>
                      <Button
                        type="button"
                        variant="outline-danger"
                        size="sm"
                        onClick={() => remove(index)}
                        disabled={saving || !canEdit}
                        className="d-inline-flex align-items-center gap-1"
                      >
                        <Trash2 size={15} /> Remove
                      </Button>
                    </div>
                    <Row className="g-3">
                      <Col lg={3} md={6}>
                        <Form.Label htmlFor={`counter-value-${index}`}>Value *</Form.Label>
                        <Form.Control
                          id={`counter-value-${index}`}
                          placeholder="e.g. 40 or 24/7"
                          maxLength={100}
                          isInvalid={Boolean(errors.counterSettings?.[index]?.value)}
                          {...register(`counterSettings.${index}.value`)}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.counterSettings?.[index]?.value?.message}
                        </Form.Control.Feedback>
                      </Col>
                      <Col lg={2} md={6}>
                        <Form.Label htmlFor={`counter-suffix-${index}`}>Suffix</Form.Label>
                        <Form.Control
                          id={`counter-suffix-${index}`}
                          placeholder="e.g. + or %"
                          maxLength={20}
                          isInvalid={Boolean(errors.counterSettings?.[index]?.suffix)}
                          {...register(`counterSettings.${index}.suffix`)}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.counterSettings?.[index]?.suffix?.message}
                        </Form.Control.Feedback>
                      </Col>
                      <Col lg={3} md={6}>
                        <Form.Label htmlFor={`counter-icon-${index}`}>Icon Identifier *</Form.Label>
                        <Form.Control
                          id={`counter-icon-${index}`}
                          placeholder="e.g. icon-people, icon-truck"
                          maxLength={255}
                          isInvalid={Boolean(errors.counterSettings?.[index]?.icon)}
                          {...register(`counterSettings.${index}.icon`)}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.counterSettings?.[index]?.icon?.message}
                        </Form.Control.Feedback>
                      </Col>
                      <Col lg={4} md={6}>
                        <Form.Label htmlFor={`counter-label-${index}`}>Label *</Form.Label>
                        <Form.Control
                          id={`counter-label-${index}`}
                          placeholder="e.g. Years of Industry Experience"
                          maxLength={255}
                          isInvalid={Boolean(errors.counterSettings?.[index]?.label)}
                          {...register(`counterSettings.${index}.label`)}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.counterSettings?.[index]?.label?.message}
                        </Form.Control.Feedback>
                      </Col>
                      <Col lg={3} md={6}>
                        <Form.Label htmlFor={`counter-status-${index}`}>Status</Form.Label>
                        <Form.Select
                          id={`counter-status-${index}`}
                          {...register(`counterSettings.${index}.status`)}
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </Form.Select>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>

            <Button
              type="button"
              variant="outline-primary"
              className="mt-4 d-inline-flex align-items-center gap-2"
              onClick={() => append(emptyCounter())}
              disabled={saving || !canEdit || fields.length >= 50}
            >
              <Plus size={17} /> Add Counter
            </Button>
          </Card.Body>
        </Card>

        <div className="cms-form-actions">
          <Button
            type="submit"
            className="btn-orange"
            disabled={saving || !canEdit || Boolean(loadError)}
          >
            {saving ? (
              <>
                <Spinner size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </Form>
    </>
  );
}

