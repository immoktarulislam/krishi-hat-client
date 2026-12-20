'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, Send, Sparkles, Sprout, UserRound } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { PageLoader } from '@/components/ui';
import { apiFetch } from '@/lib/api';

const SUGGESTIONS = [
  'I need 10 kg of good mango in Dhaka this month. What do you recommend?',
  'Which honey batches are open right now and what is the price?',
  'What is the difference between the open potato and rice batches?',
  'How does KrishiHaat delivery and payment work?',
];

export default function AiAssistantPage() {
  const { user, loading } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Assalamu alaikum! I am Maushi, your KrishiHaat harvest assistant. Ask me about open harvest batches, prices, harvest dates or how pre-ordering works.',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q || thinking) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setThinking(true);
    try {
      const res = await apiFetch('/api/ai/assistant', { method: 'POST', body: { question: q } });
      setMessages((m) => [...m, { role: 'assistant', text: res.answer }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          error: true,
          text: err.message || 'Sorry, the assistant is unavailable right now. Please try again shortly.',
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <section className="grain min-h-[80vh] py-10 sm:py-14">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Powered by Google Gemini</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">AI Harvest Assistant</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Meet Maushi — she reads live open batches from KrishiHaat and helps buyers pick the right harvest for their needs.
          </p>
        </div>

        {!user ? (
          <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-forest/10 text-forest"><Bot className="h-7 w-7" /></span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-forest">Login as a buyer to chat</h2>
            <p className="mt-2 text-sm text-muted">
              The Harvest Assistant is available to logged-in buyer accounts so recommendations stay tied to real orders and availability.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/login?redirect=/ai" className="btn-primary">Login</Link>
              <Link href="/register" className="btn-outline">Create Buyer Account</Link>
            </div>
          </div>
        ) : user.role !== 'user' ? (
          <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-clay/15 text-clay-dark"><Sparkles className="h-7 w-7" /></span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-forest">AI tools for operators are in your dashboard</h2>
            <p className="mt-2 text-sm text-muted">
              The buyer chat assistant is for User accounts. As {user.role === 'admin' ? 'an admin' : 'an operator'}, you can use the AI batch description writer and AI price suggestion inside the Add Batch page.
            </p>
            <Link href={user.role === 'operator' ? '/dashboard/operator/add-batch' : '/dashboard/admin'} className="btn-primary mt-6">
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <div className="card mx-auto mt-10 flex max-w-3xl flex-col overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line bg-paper px-5 py-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-white"><Sprout className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-bold text-ink">Maushi · Harvest Assistant</p>
                <p className="text-xs text-muted">Uses live KrishiHaat batch data</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
              </span>
            </div>

            <div className="max-h-[460px] min-h-[320px] flex-1 space-y-4 overflow-y-auto bg-cream/50 p-5">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-white"><Bot className="h-4 w-4" /></span>
                  )}
                  <div
                    className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      m.role === 'user'
                        ? 'rounded-br-md bg-forest text-white'
                        : m.error
                          ? 'rounded-bl-md border border-amber-200 bg-amber-50 text-amber-900'
                          : 'rounded-bl-md border border-line bg-paper text-ink'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'user' && (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clay text-white"><UserRound className="h-4 w-4" /></span>
                  )}
                </div>
              ))}
              {thinking && (
                <div className="flex gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest text-white"><Bot className="h-4 w-4" /></span>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-forest/50" style={{ animationDelay: `${d * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 border-t border-line bg-paper px-5 py-3">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-line bg-cream px-3 py-1.5 text-left text-[11px] font-semibold text-forest transition hover:border-forest/40 hover:bg-sand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-line bg-paper p-4"
            >
              <input
                className="input flex-1"
                placeholder="Ask about mango, honey, prices or delivery..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={thinking}
              />
              <button type="submit" disabled={thinking || !input.trim()} className="btn-primary h-[42px] px-5" aria-label="Send message">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
