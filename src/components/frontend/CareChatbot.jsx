'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BotMessageSquare, HeartHandshake, RotateCcw, Send, ShieldCheck, X } from 'lucide-react';
import { publicPost } from '@/lib/public-client';

const suggestions = ['How does NRI Parents Care work?', 'Where can I enquire about care?', 'What care plans are available?'];
const sessionKey = 'promise4u-chat-session';
const welcomeHeading = 'How can we help?';
const welcomeText = 'Ask about elder care services, care plans, or arranging support for your family.';
const welcomeLength = welcomeHeading.length + welcomeText.length;
const placeholder = 'Ask about care…';
const revealDuration = text => Math.min(1800, Math.max(300, text.length * 12));

function useTextReveal(length, animate, duration, delay = 0) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!animate) {
      setCount(0);
      return;
    }
    if (motion.matches) {
      setCount(length);
      return;
    }
    setCount(0);
    const start = performance.now() + delay;
    const timer = setInterval(() => {
      const next = Math.min(length, Math.max(0, Math.ceil((performance.now() - start) * length / duration)));
      setCount(next);
      if (next === length) clearInterval(timer);
    }, 24);
    const finish = () => { clearInterval(timer); setCount(length); };
    motion.addEventListener('change', finish);
    return () => { clearInterval(timer); motion.removeEventListener('change', finish); };
  }, [animate, length, duration, delay]);
  return animate ? count : length;
}

function TypingText({ text, animate = true, delay = 0, cursor = false, onReveal }) {
  const count = useTextReveal(text.length, animate, revealDuration(text), delay);
  const visible = text.slice(0, count);
  useEffect(() => { onReveal?.(); }, [visible, onReveal]);

  return animate ? <>
    <span aria-hidden="true">{visible}{cursor && visible !== text && <span className="p4-chat-cursor" />}</span>
    <span className="p4-screen-reader">{text}</span>
  </> : text;
}

export default function CareChatbot() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [animateReply, setAnimateReply] = useState(null);
  const [animateQuestion, setAnimateQuestion] = useState(null);
  const [welcomeDone, setWelcomeDone] = useState(false);
  const toggle = useRef(null);
  const input = useRef(null);
  const logs = useRef(null);
  const restoreFocus = useRef(false);
  const followLatest = useRef(true);
  const scrollToLatest = useRef(() => {
    if (logs.current && followLatest.current) logs.current.scrollTop = logs.current.scrollHeight;
  }).current;
  const welcomeCount = useTextReveal(welcomeLength, open && !welcomeDone, welcomeLength * 14, 650);
  const welcomeReady = welcomeDone || welcomeCount === welcomeLength;
  const placeholderCount = useTextReveal(placeholder.length, open, revealDuration(placeholder));
  useEffect(() => {
    if (open && welcomeReady) setWelcomeDone(true);
  }, [open, welcomeReady]);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
      if (Array.isArray(saved?.turns)) {
        setTurns(saved.turns);
        if (saved.turns.length) setWelcomeDone(true);
        setOpen(saved.open === true);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || pending) return;
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ open, turns }));
    } catch {}
  }, [ready, open, turns, pending]);
  useEffect(() => {
    if (open && welcomeReady) input.current?.focus({ preventScroll: true });
    else if (!open && restoreFocus.current) {
      toggle.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [open, welcomeReady]);
  useEffect(() => { scrollToLatest(); }, [turns, pending, open, scrollToLatest]);

  function close() {
    restoreFocus.current = true;
    setOpen(false);
  }

  async function send(question) {
    const message = question.trim();
    if (!message || pending || !welcomeReady) return;
    followLatest.current = true;
    setAnimateReply(null);
    setAnimateQuestion(turns.length);
    setPending(true);
    setDraft('');
    setError('');
    const history = turns.slice(-8).map(({ role, content }) => ({ role, content }));
    const next = [...turns, { role: 'user', content: message }];
    setTurns(next);
    try {
      const reply = await publicPost('/api/chatbot', { message, history });
      setAnimateReply(next.length);
      setTurns([...next, { role: 'assistant', content: reply.message, sources: reply.sources }]);
    } catch (err) {
      setDraft(message);
      setTurns(turns);
      setError(err.message || 'Chat is unavailable. Please use the contact page.');
    } finally {
      setPending(false);
      input.current?.focus({ preventScroll: true });
    }
  }

  return <div className="p4-chat" onKeyDown={event => { if (event.key === 'Escape' && open) close(); }}>
    {!open && <button className="p4-chat-toggle" ref={toggle} type="button" aria-label="Ask Promise4u" aria-expanded={false} onClick={() => {
      setWelcomeDone(false);
      setAnimateReply(null);
      setAnimateQuestion(null);
      setOpen(true);
    }}>
      <span className="p4-chat-greeting"><strong><TypingText text="Hello!" delay={1100} /></strong><span><TypingText text="How may I help you?" delay={1400} /></span></span>
      <span className="p4-chat-mascot" aria-hidden="true">
        <BotMessageSquare size={40} strokeWidth={1.7} />
        <span><HeartHandshake size={17} /></span>
      </span>
    </button>}
    {open && <section className="p4-chat-panel" id="p4-chat-panel" role="dialog" aria-labelledby="p4-chat-title">
      <header>
        <BotMessageSquare size={24} aria-hidden="true" />
        <div><small><TypingText text="PROMISE4U" /></small><h2 id="p4-chat-title"><TypingText text="Your care assistant" delay={120} /></h2></div>
        <button type="button" onClick={() => { setTurns([]); setDraft(''); setError(''); setAnimateReply(null); setAnimateQuestion(null); input.current?.focus({ preventScroll: true }); }} disabled={pending} aria-label="Start a new conversation"><RotateCcw size={18} /></button>
        <button type="button" aria-label="Close chat" onClick={close}><X size={21} /></button>
      </header>
      <div className="p4-chat-notice"><ShieldCheck size={16} aria-hidden="true" /><span><TypingText text="Keep personal and medical information out of chat." /></span></div>
      <div className="p4-chat-log" ref={logs} role="log" aria-label="Chat messages" onScroll={({ currentTarget }) => {
        followLatest.current = currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight < 32;
      }}>
        {welcomeCount > 0 && <div className="p4-chat-intro">
          <div aria-hidden={!welcomeReady}>
            <h3>{welcomeHeading.slice(0, welcomeCount)}{welcomeCount <= welcomeHeading.length && <span className="p4-chat-cursor" />}</h3>
            {welcomeCount > welcomeHeading.length && <p>{welcomeText.slice(0, welcomeCount - welcomeHeading.length)}{!welcomeReady && <span className="p4-chat-cursor" />}</p>}
          </div>
        </div>}
        {welcomeReady && !turns.length && <div className="p4-chat-suggestions" role="group" aria-label="Suggested questions">
          {suggestions.map((question, index) => <button key={question} style={{ '--option-delay': `${index * 85}ms` }} type="button" onClick={() => send(question)}><TypingText text={question} delay={index * 85} /></button>)}
        </div>}
        {turns.map((turn, index) => <div className={'p4-chat-' + (turn.role === 'user' ? 'question' : 'answer')} key={index}>
          <p><TypingText text={turn.content} animate={(turn.role === 'assistant' ? animateReply : animateQuestion) === index} cursor onReveal={scrollToLatest} /></p>
          {!!turn.sources?.length && <ul className="p4-chat-sources" aria-label="Answer sources">{turn.sources.map(source => <li key={source.url + source.title}>
            <Link href={source.url} target={/^https?:\/\//i.test(source.url) ? '_blank' : undefined} rel={/^https?:\/\//i.test(source.url) ? 'noopener noreferrer' : undefined}><strong><TypingText text={source.title} animate={animateReply === index} delay={revealDuration(turn.content)} /></strong><ArrowRight size={16} aria-hidden="true" /></Link>
          </li>)}</ul>}
        </div>)}
        {(pending || !welcomeCount) && <div className="p4-chat-typing" role="status"><TypingText text="Assistant is typing" /><span className="p4-chat-typing-dots" aria-hidden="true"><i /><i /><i /></span></div>}
        {error && <p role="alert" className="p4-error"><TypingText text={error} /> <Link href="/contact-us"><TypingText text="Contact Promise4u" /></Link></p>}
      </div>
      <form className="p4-chat-composer" onSubmit={event => { event.preventDefault(); send(draft); }}>
        <textarea ref={input} disabled={!welcomeReady} value={draft} onChange={event => setDraft(event.target.value)} aria-label="Ask a question" placeholder={placeholder.slice(0, placeholderCount)} rows={2} maxLength={800}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(draft); } }} />
        <button type="submit" disabled={!welcomeReady || pending || !draft.trim()} aria-label="Send question"><Send size={18} /></button>
      </form>
    </section>}
  </div>;
}
