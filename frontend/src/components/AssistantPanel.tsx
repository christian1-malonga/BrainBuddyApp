import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { api } from '../api';

type Message = { from: 'me' | 'bot'; text: string };
const SUGGESTIONS = ['When is the next bus?', 'Where is the library?', 'Which course should I start?'];

export function AssistantPanel() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ from: 'bot', text: "Hi! I'm BrainBuddy. Ask me about buses, campus places or courses." }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open]);

  const ask = async (question: string) => {
    if (!question.trim() || busy) return;
    setMessages((m) => [...m, { from: 'me', text: question }]);
    setText('');
    setBusy(true);
    try {
      const data = await api<{ reply: string }>('/assistant/', { method: 'POST', body: { message: question } });
      setMessages((m) => [...m, { from: 'bot', text: data.reply }]);
    } catch (error) {
      setMessages((m) => [...m, { from: 'bot', text: (error as Error).message }]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => { event.preventDefault(); void ask(text); };

  return (
    <>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Open the assistant"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-xl transition hover:scale-105">
        {open ? <X /> : <Sparkles />}
      </button>
      {open && (
        <section className="card fixed bottom-24 right-5 z-50 flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden">
          <header className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-white">
            <Sparkles className="h-4 w-4" /><p className="font-semibold">BrainBuddy assistant</p>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <p key={index} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm ${message.from === 'me' ? 'ml-auto bg-brand-600 text-white' : 'bg-slate-100'}`}>{message.text}</p>
            ))}
            {busy && <p className="text-sm italic text-slate-400">Thinking…</p>}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => <button key={s} type="button" className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-700 hover:bg-brand-50" onClick={() => void ask(s)}>{s}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t border-slate-100 p-3">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask anything…" aria-label="Your question" />
            <button type="submit" className="btn-primary px-3" disabled={busy || !text.trim()} aria-label="Send"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
    </>
  );
}
