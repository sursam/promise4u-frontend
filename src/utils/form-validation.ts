import * as Yup from 'yup';

export type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
export type FieldInfo = { key: string; name: string; label: string; control: FormControl; required: boolean; value: unknown };

function fieldLabel(control: FormControl) {
  const associated = control.labels?.[0];
  if (associated) return associated;
  let parent = control.parentElement;
  for (let depth = 0; parent && depth < 4 && parent.tagName !== 'FORM'; depth++, parent = parent.parentElement) {
    const labels = parent.querySelectorAll<HTMLLabelElement>('label');
    if (labels.length === 1) return labels[0];
  }
  return null;
}

export function collectFormFields(form: HTMLFormElement, markRequired = false): FieldInfo[] {
  const fields: FieldInfo[] = [];
  for (const control of Array.from(form.querySelectorAll<FormControl>('input, select, textarea'))) {
    if (control.matches(':disabled') || ['hidden', 'submit', 'button', 'reset'].includes(control.type)) continue;
    const label = fieldLabel(control);
    const clone = label?.cloneNode(true) as HTMLElement | undefined;
    clone?.querySelectorAll('[data-yup-required-marker]').forEach(marker => marker.remove());
    const labelText = clone?.textContent || '';
    const required = control.required || labelText.includes('*');
    if (markRequired) {
      control.setAttribute('aria-required', String(required));
      const marker = label?.querySelector('[data-yup-required-marker]');
      if (required && label && !labelText.includes('*') && !marker) {
        const star = document.createElement('span');
        star.className = 'required-mark'; star.dataset.yupRequiredMarker = 'true'; star.setAttribute('aria-hidden', 'true'); star.textContent = ' *';
        label.append(star);
      } else if (!required && marker) marker.remove();
    }
    const labelName = labelText.replace(/\*/g, '').trim() || control.getAttribute('aria-label') || control.name || control.getAttribute('placeholder') || 'This field';
    const name = control.getAttribute('data-validation-key') || control.name || control.id || labelName;
    let value: unknown = control.value;
    if (control.type === 'checkbox') value = (control as HTMLInputElement).checked;
    if (control.type === 'file') value = (control as HTMLInputElement).files;
    if (control.tagName === 'SELECT' && (control as HTMLSelectElement).multiple) value = Array.from((control as HTMLSelectElement).selectedOptions, option => option.value);
    if (control.type === 'radio') {
      if (fields.some(field => field.control.type === 'radio' && field.name === name)) continue;
      value = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="radio"]')).find(input => input.name === control.name && input.checked)?.value || '';
    }
    fields.push({ key: `field${fields.length}`, name, label: labelName, control, required, value });
  }
  return fields;
}

export function buildFormSchema(fields: FieldInfo[]) {
  const shape: Record<string, Yup.AnySchema> = {};
  for (const field of fields) {
    const { control, label, required } = field;
    let schema: Yup.AnySchema;
    if (control.type === 'checkbox') schema = required ? Yup.boolean().oneOf([true], `${label} is required`) : Yup.boolean();
    else if (control.type === 'file') {
      schema = Yup.mixed().test('required-file', `${label} is required`, value => !required || Boolean((value as FileList)?.length));
    }
    else if (Array.isArray(field.value)) schema = required ? Yup.array().min(1, `${label} is required`) : Yup.array();
    else {
      let text = Yup.string();
      if (control.type !== 'password' && !/password/i.test(field.name)) text = text.trim();
      text = required ? text.required(`${label} is required`) : text.optional();
      if (control.type === 'email') text = text.email(`Enter a valid ${label.toLowerCase()}`);
      if (control.type === 'url') text = text.url(`Enter a valid ${label.toLowerCase()} URL`);
      const minLength = Number(control.getAttribute('minlength'));
      const maxLength = Number(control.getAttribute('maxlength'));
      if (minLength > 0) text = text.test('min-length', `${label} must contain at least ${minLength} characters`, value => !value || value.length >= minLength);
      if (maxLength > 0) text = text.max(maxLength, `${label} cannot exceed ${maxLength} characters`);
      const pattern = control.getAttribute('pattern');
      if (pattern) {
        try { const expression = new RegExp(`^(?:${pattern})$`); text = text.test('pattern', `${label} has an invalid format`, value => !value || expression.test(value)); } catch { /* Other existing Yup schemas still validate custom controls. */ }
      }
      if (control.type === 'number') {
        text = text.test('number', `${label} must be a valid number`, value => !value || Number.isFinite(Number(value)));
        const min = control.getAttribute('min'), max = control.getAttribute('max');
        if (min !== null) text = text.test('minimum', `${label} must be at least ${min}`, value => !value || Number(value) >= Number(min));
        if (max !== null) text = text.test('maximum', `${label} cannot exceed ${max}`, value => !value || Number(value) <= Number(max));
        const step = control.getAttribute('step');
        if (step === '1') text = text.test('integer', `${label} must be a whole number`, value => !value || Number.isInteger(Number(value)));
      }
      if (control.type === 'date' || control.dataset.validationType === 'date') {
        text = text.test('date', `${label} must be a valid date`, value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value));
        const minDate = control.getAttribute('min'), maxDate = control.getAttribute('max');
        if (minDate) text = text.test('min-date', `${label} must be on or after ${minDate}`, value => !value || value >= minDate);
        if (maxDate) text = text.test('max-date', `${label} must be on or before ${maxDate}`, value => !value || value <= maxDate);
      }
      schema = text;
    }
    shape[field.key] = schema;
  }
  let schema = Yup.object(shape);
  const password = fields.find(field => /password/i.test(field.name) && !/confirm/i.test(field.name));
  const confirm = fields.find(field => /password/i.test(field.name) && /confirm/i.test(field.name));
  if (password && confirm) {
    schema = schema.test('password-confirmation', 'Passwords must match', function(values) {
      return values[password.key] === values[confirm.key] || this.createError({ path: confirm.key, message: 'Passwords must match' });
    });
  }
  return schema;
}
