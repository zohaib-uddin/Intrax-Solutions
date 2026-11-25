import React, { useEffect, useState, useCallback } from 'react';
import { Download, Trash2, Mail, Phone, Clock, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { downloadMessagesExcel, type ContactMessageRecord } from '../../lib/api';
import { Button } from '../../components/Button';

export const AdminMessages: React.FC = () => {
  const { authFetch, token, isAuthenticated } = useAdminAuth();
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authFetch<ContactMessageRecord[]>('/api/admin/messages');
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleExport = async () => {
    if (!isAuthenticated) return;
    setDownloading(true);
    setError('');
    try {
      await downloadMessagesExcel(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export Excel sheet');
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await authFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      await loadMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B8FF3]">
            Contact Submissions
          </span>
          <h1 className="text-3xl font-display font-extrabold text-white mt-1">
            Messages ({messages.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Every contact form submission is stored in Neon PostgreSQL and archived to Excel (.xlsx).
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={downloading || messages.length === 0}
          onClick={handleExport}
        >
          <Download size={16} className="mr-2" />
          <span>{downloading ? 'Exporting...' : 'Download Excel (.xlsx)'}</span>
        </Button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#E5484D]/10 border border-[#E5484D]/40 text-[#E5484D] text-sm font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-slate-400">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="bg-[#111C2E] border border-[#25344B] rounded-2xl p-12 text-center">
          <FileSpreadsheet size={36} className="text-slate-500 mx-auto mb-3" />
          <p className="text-white font-display font-bold text-lg">No Contact Messages Yet</p>
          <p className="text-xs text-slate-400 mt-1">
            Inquiries submitted via the Contact page will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-[#111C2E] border border-[#25344B] hover:border-[#086CE8] rounded-2xl p-6 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 mb-4 border-b border-[#25344B]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-display font-bold text-white">
                      {msg.fullName}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#086CE8]/20 border border-[#086CE8]/40 text-[#0B8FF3] text-xs font-bold">
                      {msg.subject}
                    </span>
                    {msg.syncedToSheet && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A36A]">
                        <CheckCircle2 size={12} />
                        Sheet Synced
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                    <a
                      href={`mailto:${msg.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#0B8FF3]"
                    >
                      <Mail size={13} />
                      <span>{msg.email}</span>
                    </a>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone size={13} />
                      <span>{msg.phone}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={13} />
                      <span>{new Date(msg.createdAt).toLocaleString()}</span>
                    </span>
                  </div>
                </div>

                {confirmDeleteId === msg.id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#E5484D] text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded-lg bg-[#17243A] text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(msg.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#17243A] hover:bg-[#E5484D] text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors shrink-0 w-fit cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
