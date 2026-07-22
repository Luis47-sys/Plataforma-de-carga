import React, { useState } from 'react'
import { Send, Lock } from 'lucide-react'

interface ChatMessageInputProps {
  onSend:     (content: string) => Promise<void>
  isSending:  boolean
  isReadOnly: boolean
}

export const ChatMessageInput: React.FC<ChatMessageInputProps> = ({
  onSend,
  isSending,
  isReadOnly,
}) => {
  const [text, setText] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || isSending || isReadOnly) return
    const contentToSend = text
    setText('')
    try {
      await onSend(contentToSend)
    } catch {
      setText(contentToSend)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSubmit(e)
    }
  }

  if (isReadOnly) {
    return (
      <div className="p-4 bg-neutral-100 border-t border-neutral-200 text-center shrink-0">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-neutral-600 bg-neutral-200/80 px-4 py-2.5 rounded-2xl border border-neutral-300">
          <Lock className="w-4 h-4 text-neutral-500" />
          <span>Este viaje ha finalizado o fue cancelado. El chat se encuentra en modo solo lectura.</span>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-neutral-50 border-t border-neutral-150 flex items-end gap-3 shrink-0"
    >
      <div className="flex-1 relative">
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe un mensaje aquí... (Enter para enviar)"
          disabled={isSending}
          className="w-full pl-4 pr-12 py-3 text-xs font-semibold bg-white rounded-2xl border border-neutral-200 focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 resize-none transition-all placeholder:text-neutral-400 max-h-32 min-h-[46px] scrollbar-none"
        />
      </div>

      <button
        type="submit"
        disabled={!text.trim() || isSending}
        className="px-5 py-2.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all shadow-md disabled:opacity-40 disabled:hover:bg-brand-500 shrink-0 flex items-center gap-2 h-[46px] cursor-pointer"
      >
        {isSending ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <span>Enviar</span>
            <Send className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    </form>
  )
}

export default ChatMessageInput
