'use client';

import { ComponentProps, ChangeEvent, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Form } from 'react-bootstrap';

type Props = Omit<ComponentProps<typeof Form.Control>, 'type'>;
const BootstrapDatePicker = forwardRef<HTMLInputElement, Props>(function BootstrapDatePicker(
  { onChange, value, min, max, disabled, readOnly, ...props }, forwardedRef
) {
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<any>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useImperativeHandle(forwardedRef, () => input.current!);

  useEffect(() => {
    const element = input.current!;
    let disposed = false;
    const changed = () => {
      onChangeRef.current?.({ target: element, currentTarget: element, type: 'change' } as ChangeEvent<HTMLInputElement>);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    };
    element.addEventListener('changeDate', changed);
    import('vanillajs-datepicker/Datepicker').then(({ default: Datepicker }) => {
      if (disposed) return;
      picker.current = new Datepicker(element, {
        format: 'yyyy-mm-dd', autohide: true, buttonClass: 'btn',
        container: element.closest('.modal-body') || element.closest('.admin-content-scroll') || document.body,
        clearBtn: true,
      });
      picker.current.setOptions({ minDate: element.min || null, maxDate: element.max || null });
    });
    return () => {
      disposed = true;
      element.removeEventListener('changeDate', changed);
      picker.current?.destroy();
      picker.current = null;
    };
  }, []);

  useEffect(() => {
    picker.current?.setOptions({ minDate: min || null, maxDate: max || null });
  }, [min, max]);
  useEffect(() => {
    if (picker.current && value !== undefined) picker.current.setDate(value || [], { clear: true });
  }, [value]);

  return <div className="bootstrap-date-field">
    <Form.Control {...props} ref={input} type="text" data-validation-type="date"
      placeholder={props.placeholder || 'YYYY-MM-DD'} autoComplete="off" value={value}
      min={min} max={max} disabled={disabled} readOnly={readOnly} onChange={onChange} />
    <button type="button" className="bootstrap-date-icon" aria-label="Open calendar"
      disabled={disabled || readOnly} onClick={() => { input.current?.focus(); picker.current?.show(); }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2M8 18h2" />
      </svg>
    </button>
  </div>;
});
export default BootstrapDatePicker;
