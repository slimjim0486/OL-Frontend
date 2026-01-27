import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import MessageBubble from './MessageBubble';

const ChatInterface = ({
  messages,
  onSend,
  sending,
  onStandardsClick,
}) => {
  const [input, setInput] = useState('');
  const [statusIndex, setStatusIndex] = useState(0);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const lastUserMessage = useMemo(
    () => [...messages].reverse().find((message) => message.role === 'USER'),
    [messages]
  );

  const statusMessages = useMemo(() => {
    const raw = lastUserMessage?.content?.trim() || '';
    const snippet = raw.length > 72 ? `${raw.slice(0, 72).trim()}…` : raw;
    const acknowledgement = snippet
      ? `Got it — brainstorming about “${snippet}”…`
      : 'Got it — brainstorming…';
    return [
      acknowledgement,
      'Pulling together a few strong angles…',
      'Shaping this into classroom-ready moves…',
    ];
  }, [lastUserMessage]);

  useEffect(() => {
    if (!sending) {
      setStatusIndex(0);
      return undefined;
    }
    setStatusIndex(0);
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statusMessages.length);
    }, 1600);
    return () => clearInterval(interval);
  }, [sending, statusMessages]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    onSend(trimmed);
    setInput('');
  };

  return (
    <div className="bg-white/90 border border-teacher-ink/10 rounded-2xl shadow-teacher flex flex-col min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] max-h-[70vh] sm:max-h-[640px] overflow-hidden">
      <div className="flex-1 min-h-0 p-4 sm:p-6 space-y-4 overflow-y-auto">
        {messages.length === 0 && (
          <div className="bg-teacher-paper/60 border border-teacher-ink/10 rounded-2xl p-4 text-sm text-teacher-inkLight">
            Start with a prompt or share what is on your mind. Ollie will brainstorm with you.
          </div>
        )}
        {messages.map((message) => (
          <MessageBubble
            key={message.id || `${message.role}-${message.createdAt}`}
            message={message}
            onStandardsClick={onStandardsClick}
          />
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-sm text-teacher-inkLight">
            <Loader2 className="w-4 h-4 animate-spin" />
            {statusMessages[statusIndex]}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-teacher-ink/10 p-3 sm:p-4 flex items-center gap-2"
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
          rows={1}
          placeholder="Type your message..."
          className="flex-1 resize-none px-4 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="w-11 h-11 rounded-xl bg-teacher-ink text-white flex items-center justify-center shadow-teacher hover:shadow-teacher-lg transition-all disabled:opacity-60"
          aria-label="Send message"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUpRight className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;
