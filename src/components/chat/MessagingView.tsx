import React, { useState } from 'react';
import { useOperations } from '../../context/OperationsContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../lib/formatters';
import {
  MessageSquare,
  Send,
  Paperclip,
  Users,
  ShieldCheck,
  FileText,
  Radio,
  Plus
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const MessagingView: React.FC = () => {
  const {
    conversations,
    messages,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    createConversation
  } = useOperations();
  const { user, role, allProfiles } = useAuth();

  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isBroadcast, setIsBroadcast] = useState(false);

  const activeConv = conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const activeMessages = messages.filter((m) => m.conversation_id === activeConv?.id);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    await sendMessage(inputText, selectedFile || undefined);
    setInputText('');
    setSelectedFile(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      alert('File exceeds 2 MB limit for private healthcare messaging storage.');
      return;
    }
    setSelectedFile(f);
  };

  const handleCreateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await createConversation(newTitle, [], isBroadcast);
    setNewTitle('');
    setIsNewChatOpen(false);
  };

  return (
    <div
      className="h-[calc(100vh-140px)] rounded-2xl border flex overflow-hidden"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      {/* Sidebar: Conversation List */}
      <div
        className="w-72 border-r flex flex-col justify-between shrink-0"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-500" />
            <h3 className="font-semibold text-xs tracking-tight">Clinical Operations Chat</h3>
          </div>
          {role !== 'employee' && (
            <button
              onClick={() => setIsNewChatOpen(true)}
              className="p-1 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="New Channel or Broadcast"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {conversations.map((conv) => {
            const isActive = conv.id === activeConv?.id;
            return (
              <button
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 ${
                  isActive
                    ? 'bg-sky-50/80 dark:bg-sky-950/30'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  {conv.is_group ? <Users className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold truncate leading-tight" style={{ color: 'var(--text-primary)' }}>
                      {conv.title || 'Direct Message'}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-1">
                    {conv.last_message || 'Start conversation...'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-3 border-t text-[10px] text-slate-400 font-mono" style={{ borderColor: 'var(--border-subtle)' }}>
          End-to-End HIPAA Encrypted Chat
        </div>
      </div>

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        {/* Chat Header */}
        <div className="h-14 px-6 border-b flex items-center justify-between shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h4 className="font-semibold text-xs leading-tight" style={{ color: 'var(--text-primary)' }}>
              {activeConv?.title}
            </h4>
            <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span>Private Storage & Realtime Pub/Sub</span>
            </span>
          </div>
        </div>

        {/* Message Bubble Feed */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {activeMessages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {isMe ? 'You' : msg.sender_name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {formatDateTime(msg.sent_at)}
                  </span>
                </div>

                <div
                  className={`p-3.5 rounded-2xl max-w-lg text-xs leading-relaxed ${
                    isMe
                      ? 'bg-sky-600 text-white rounded-tr-none'
                      : 'border rounded-tl-none text-slate-800 dark:text-slate-100'
                  }`}
                  style={!isMe ? { backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' } : {}}
                >
                  {msg.text && <p>{msg.text}</p>}
                  {msg.file_name && (
                    <div className="mt-2 pt-2 border-t border-white/20 flex items-center gap-2 font-mono text-[11px]">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="underline cursor-pointer truncate">{msg.file_name}</span>
                      <span className="text-[10px] opacity-75">({msg.file_size})</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t flex items-center gap-2 shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <label className="p-2 text-slate-400 hover:text-sky-500 transition-colors cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <Paperclip className="w-4 h-4" />
            <input
              type="file"
              accept=".pdf,.xlsx,.csv,.png,.jpg,.jpeg"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          {selectedFile && (
            <span className="text-[11px] font-mono font-bold text-sky-600 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800 truncate max-w-[150px]">
              {selectedFile.name}
            </span>
          )}

          <input
            type="text"
            placeholder="Type message to billing team..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          />

          <button
            type="submit"
            className="p-2.5 rounded-xl text-white shadow-sm cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* New Channel Modal */}
      <Modal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        title="Start Team Channel or Direct Message"
        subtitle="Real-time multi-user communication"
        maxWidth="md"
      >
        <form onSubmit={handleCreateChat} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Conversation Title *</label>
            <input
              type="text"
              placeholder="e.g. Cardiology Appeals Special Taskforce"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="broadcastCheck"
              checked={isBroadcast}
              onChange={(e) => setIsBroadcast(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="broadcastCheck" className="text-xs font-semibold cursor-pointer">
              Broadcast Channel (All Staff Members)
            </label>
          </div>

          <div className="pt-3 border-t flex justify-end gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setIsNewChatOpen(false)}
              className="px-4 py-2 rounded-xl border text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Create Channel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
