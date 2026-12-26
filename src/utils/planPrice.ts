const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

export function planPrice(value: unknown) {
  const label = String(value ?? '').trim();
  const amount = label.replace(/^(?:₹|INR|Rs\.?)\s*/i, '').replaceAll(',', '');
  return /^\d+(?:\.\d{1,2})?$/.test(amount) && Number.isFinite(Number(amount))
    ? rupees.format(Number(amount))
    : label || 'Enquire';
}
