'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, ClipboardList, FileText, Mail, RefreshCw } from 'lucide-react';
import Link from '@/navigation/Link';
import Api from '@/utils/Api';
import { API_URL } from '@/constants/ApplicationUrl';
import styles from './dashboard.module.css';

type Item = { id: string; name: string; createdAt: string; status: string };
type Overview = {
  days: number;
  generatedAt: string;
  content: { key: string; label: string; href: string; active: number }[];
  communications: {
    messages: number;
    enquiries: number;
    newMessages: number;
    newEnquiries: number;
    latestMessages: (Item & { subject: string })[];
    latestEnquiries: (Item & { serviceTitle: string })[];
  } | null;
};

const inbox = '/contact/communication';
const date = (value: string) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

function Recent({ title, items }: { title: string; items: (Item & { subject: string })[] }) {
  return <section className={styles.panel}>
    <div className={styles.panelHeading}><h2>{title}</h2><Link href={inbox} className={styles.textLink}>Open inbox <ArrowUpRight size={14} /></Link></div>
    {items.length ? <div className={styles.messages}>{items.map(item => <Link href={inbox} key={item.id} className={styles.message}>
      <div className={styles.avatar}>{item.name.slice(0, 1).toUpperCase()}</div><div><strong>{item.name}</strong><p>{item.subject}</p><small>{date(item.createdAt)} · {item.status}</small></div>
      {item.status === 'new' && <span className={styles.unread} aria-label="New" />}
    </Link>)}</div> : <p className={styles.empty}>Nothing received yet.</p>}
  </section>;
}

export default function Page() {
  const [data, setData] = useState<Overview | null>(null);
  const [days, setDays] = useState(30);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    Api.GET(API_URL + 'dashboard?days=' + days)
      .then(response => { if (mounted) setData(response.data); })
      .catch(() => { if (mounted) setError('Dashboard data could not be loaded. Please try again.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [days, refresh]);

  const messages = data?.communications;
  const metrics = messages ? [
    { label: 'New contact messages', value: messages.newMessages, detail: messages.messages + ' contact messages in the selected period', icon: Mail, tone: 'purple' },
    { label: 'New care enquiries', value: messages.newEnquiries, detail: messages.enquiries + ' care enquiries in the selected period', icon: ClipboardList, tone: 'green' },
  ] : [];

  return <div className={styles.dashboard}>
    <header className={styles.hero}><div><span className={styles.eyebrow}>Promise4u Care Services Pvt Ltd</span><h1>Website overview</h1><p>Manage website content and follow up on care enquiries.</p></div>
      <div className={styles.tools}><label>Activity period<select value={days} onChange={event => setDays(Number(event.target.value))} disabled={loading}>
        <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
      </select></label><button type="button" onClick={() => setRefresh(value => value + 1)} disabled={loading}><RefreshCw size={17} className={loading ? styles.spinning : ''} /> Refresh</button></div>
    </header>
    {error && <div role="alert" className={styles.error}>{error}</div>}
    {loading && !data && <p role="status" className={styles.loading}>Loading website overview…</p>}
    {data && <div aria-busy={loading}>
      {messages && <>
        <div className={styles.metrics}>{metrics.map(({ label, value, detail, icon: Icon, tone }) => <Link key={label} href={inbox} className={`${styles.metric} ${styles[tone]}`}>
          <div className={styles.metricTop}><span>{label}</span><div className={styles.metricIcon}><Icon size={20} /></div></div>
          <strong>{value}</strong><p>{detail}</p><ArrowUpRight className={styles.metricArrow} size={16} />
        </Link>)}</div>
        <div className={styles.details}>
          <Recent title="Recent contact messages" items={messages.latestMessages} />
          <Recent title="Recent care enquiries" items={messages.latestEnquiries.map(item => ({ ...item, subject: item.serviceTitle }))} />
        </div>
      </>}
      {!!data.content.length && <section className={styles.panel}>
        <div className={styles.panelHeading}><div><h2>Website content</h2><p>Published and active content</p></div><FileText size={20} /></div>
        <div className={styles.contentGrid}>{data.content.map(item => <Link key={item.key} href={item.href} className={styles.contentCard}><div><span>{item.label}</span><ArrowUpRight size={15} /></div><strong>{item.active} <small>live</small></strong></Link>)}</div>
      </section>}
      {!messages && !data.content.length && <p className={styles.empty}>Your role has dashboard access. Module permissions are required to view activity and content.</p>}
    </div>}
  </div>;
}
