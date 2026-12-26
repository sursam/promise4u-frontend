'use client';

import { ComponentProps, FormEvent, forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Form as BootstrapForm } from 'react-bootstrap';
import { ValidationError } from 'yup';
import { buildFormSchema, collectFormFields } from '@/utils/form-validation';

type Props = ComponentProps<typeof BootstrapForm>;
const ValidatedForm = forwardRef<HTMLFormElement, Props>(function ValidatedForm({ children, onSubmitCapture, onInputCapture, onReset, ...props }, forwardedRef) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<{ key: string; message: string }[]>([]);
  const id = useId();
  useImperativeHandle(forwardedRef, () => form.current!);
  useLayoutEffect(() => {
    if (!form.current) return;
    const mark = () => { if (form.current) collectFormFields(form.current, true); };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(form.current, { childList: true, subtree: true, attributes: true, attributeFilter: ['required', 'disabled'] });
    return () => observer.disconnect();
  }, []);
  const clear = () => {
    form.current?.querySelectorAll<HTMLElement>('[data-yup-invalid]').forEach(control => {
      control.classList.remove('is-invalid'); control.removeAttribute('data-yup-invalid'); control.removeAttribute('aria-invalid');
      const descriptions = (control.getAttribute('aria-describedby') || '').split(' ').filter(value => value && !value.startsWith(`${id}-`));
      if (descriptions.length) control.setAttribute('aria-describedby', descriptions.join(' ')); else control.removeAttribute('aria-describedby');
    });
    form.current?.querySelectorAll('[data-yup-feedback]').forEach(node => node.remove());
  };
  const validate = (event: FormEvent<HTMLFormElement>) => {
    const fields = collectFormFields(event.currentTarget, true);
    clear();
    try {
      buildFormSchema(fields).validateSync(Object.fromEntries(fields.map(field => [field.key, field.value])), { abortEarly: false });
      setErrors([]); onSubmitCapture?.(event);
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      event.preventDefault(); event.stopPropagation();
      const messages = [...new Map((error.inner.length ? error.inner : [error]).map(item => [item.path || '', item.message])).entries()].map(([key,message])=>({key,message}));
      setErrors(messages);
      for (const item of messages) {
        const field = fields.find(field => field.key === item.key);
        if (!field) continue;
        field.control.classList.add('is-invalid'); field.control.dataset.yupInvalid = 'true'; field.control.setAttribute('aria-invalid','true');
        const feedbackId = `${id}-${item.key}`;
        field.control.setAttribute('aria-describedby', `${field.control.getAttribute('aria-describedby') || ''} ${feedbackId}`.trim());
        const feedback = document.createElement('div'); feedback.id = feedbackId; feedback.dataset.yupFeedback = 'true'; feedback.className = 'invalid-feedback d-block'; feedback.textContent = item.message;
        field.control.insertAdjacentElement('afterend', feedback);
      }
      fields.find(field => messages.some(item => item.key === field.key))?.control.focus();
    }
  };
  return <BootstrapForm {...props} ref={form} noValidate onReset={event => { clear(); setErrors([]); onReset?.(event); }} onSubmitCapture={validate} onInputCapture={event => {
    if (errors.length) { clear(); setErrors([]); }
    onInputCapture?.(event);
  }}>
    {children}
  </BootstrapForm>;
});

export default Object.assign(ValidatedForm, { Group: BootstrapForm.Group, Control: BootstrapForm.Control, Select: BootstrapForm.Select, Check: BootstrapForm.Check, Label: BootstrapForm.Label, Text: BootstrapForm.Text, Range: BootstrapForm.Range, Floating: BootstrapForm.Floating });
