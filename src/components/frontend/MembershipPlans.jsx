'use client';

import { useState } from 'react';
import { planPrice } from '@/utils/planPrice';

const periods = [
  { field: 'quarterlyPrice', label: 'Quarterly', duration: '3 months' },
  { field: 'halfYearlyPrice', label: 'Half-yearly', duration: '6 months' },
  { field: 'yearlyPrice', label: 'Yearly', duration: '12 months' },
];

const membership = plan => periods.some(period => plan[period.field]);

export default function MembershipPlans({ plans, button }) {
  const [selected, setSelected] = useState(periods[0]);
  const hasMemberships = plans.some(membership);
  if (!plans.length) return <p className="text-center">Contact us to discuss membership options.</p>;

  return <>
    {hasMemberships && <fieldset className="p4-billing-options">
      <legend>Billing period</legend>
      {periods.map(period => <label key={period.field}>
        <input type="radio" name="membership-period" checked={selected.field === period.field} onChange={() => setSelected(period)} />
        {period.label}
      </label>)}
    </fieldset>}
    <div className="row gutter-y-30">{plans.map(plan => {
      const multiplePeriods = membership(plan);
      const price = multiplePeriods ? plan[selected.field] : plan.price;
      const href = multiplePeriods && plan.href === '/contact-us'
        ? '/contact-us?' + new URLSearchParams({ plan: plan.title, period: selected.label })
        : plan.href;
      const features = String(plan.points || '').split(/\r?\n/).map(point => point.trim()).filter(Boolean);
      return <div className="col-md-6 col-xl-3" key={plan.id}>
        <article id={plan.anchor} className="package-card p4-membership-card">
          <h3 className="package-card__title">{plan.title}</h3>
          {plan.careLevel && <p className="p4-membership-level">{plan.careLevel}</p>}
          <div className="package-card__price" aria-live="polite">{planPrice(price)}</div>
          <p className="p4-membership-period">{multiplePeriods ? `Per senior / ${selected.duration}` : plan.period}</p>
          {plan.summary && <p className="p4-membership-summary">{plan.summary}</p>}
          {!!features.length && <ul className="package-card__list">{features.map((point, index) =>
            <li key={index}><i className="fas fa-check-circle" aria-hidden="true" />{point}</li>
          )}</ul>}
          <a className="careold-btn" href={href}><i aria-hidden="true">{button}</i><span>{button}</span></a>
        </article>
      </div>;
    })}</div>
    {hasMemberships && <div className="p4-membership-comparison table-responsive">
      <table className="table">
        <caption>Membership price comparison</caption>
        <thead><tr><th scope="col">Membership</th>{periods.map(period => <th key={period.field} scope="col">{period.label}</th>)}</tr></thead>
        <tbody>{plans.filter(membership).map(plan => <tr key={plan.id}>
          <th scope="row">{plan.title}</th>{periods.map(period => <td key={period.field}>{planPrice(plan[period.field])}</td>)}
        </tr>)}</tbody>
      </table>
    </div>}
  </>;
}
