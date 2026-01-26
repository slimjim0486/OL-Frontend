import React from 'react';
import { Download, ListChecks } from 'lucide-react';

const normalizeReferences = (references) => {
  if (!references) return [];
  if (Array.isArray(references)) return references;
  try {
    const parsed = JSON.parse(references);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const downloadImage = async (url, filename) => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch image');
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

const MessageBubble = ({ message, onStandardsClick }) => {
  const isUser = message.role === 'USER';
  const references = normalizeReferences(message.standardReferences);
  const imageUrls = Array.isArray(message.imageUrls) ? message.imageUrls : [];

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-2xl rounded-2xl px-4 py-3 shadow-sm ${
          isUser
            ? 'bg-teacher-ink text-white'
            : 'bg-white border border-teacher-ink/10 text-teacher-ink'
        }`}
      >
        <div className="text-xs uppercase tracking-wide text-teacher-inkLight mb-1">
          {isUser ? 'You' : 'Ollie'}
        </div>
        <div className="text-sm whitespace-pre-wrap leading-relaxed">
          {message.content}
        </div>
        {!isUser && references.length > 0 && (
          <button
            type="button"
            onClick={() => onStandardsClick?.(references)}
            className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-teacher-inkLight hover:text-teacher-ink"
          >
            <ListChecks className="w-4 h-4 text-teacher-gold" />
            Standards referenced ({references.length})
          </button>
        )}
        {imageUrls.length > 0 && (
          <div className="mt-3 space-y-3">
            {imageUrls.map((url, index) => (
              <div key={`${url}-${index}`} className="relative">
                <img
                  src={url}
                  alt="Generated classroom illustration"
                  className="w-full rounded-xl border border-teacher-ink/10"
                  loading="lazy"
                />
                <button
                  type="button"
                  onClick={() => downloadImage(url, `brainstorm-image-${index + 1}.png`)}
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-teacher-ink/10 bg-white/90 px-3 py-1 text-xs font-medium text-teacher-ink shadow-sm backdrop-blur hover:bg-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
