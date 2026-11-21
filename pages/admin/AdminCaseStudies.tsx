import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ArrowLeft,
  Save,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { fetchCaseStudies, type CaseStudyRecord, type MetricPair } from '../../lib/api';
import { SingleImageField } from '../../components/ImageInputHelper';
import { CaseStudyModal } from '../../components/CaseStudyModal';
import { Button } from '../../components/Button';

export const AdminCaseStudies: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isNewRoute = location.pathname.endsWith('/new');

  const [items, setItems] = useState<CaseStudyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingItem, setEditingItem] = useState<CaseStudyRecord | null>(null);
  const [showForm, setShowForm] = useState(isNewRoute);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  // Form fields
  const [storyLabel, setStoryLabel] = useState('');
  const [title, setTitle] = useState('');
  const [badge, setBadge] = useState('');
  const [storeName, setStoreName] = useState('');
  const [period, setPeriod] = useState('');
  const [summary, setSummary] = useState('');
  const [image, setImage] = useState('');
  const [metrics, setMetrics] = useState<MetricPair[]>([
    { label: 'Total Revenue', value: '' },
    { label: 'ROAS', value: '' },
  ]);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCaseStudies();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load case studies');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const populateForNew = useCallback(
    (countValue: number) => {
      const nextNum = String(countValue + 1).padStart(2, '0');
      setEditingItem(null);
      setStoryLabel(`Success Story ${nextNum}`);
      setTitle(`Case Study ${nextNum}`);
      setBadge('');
      setStoreName('');
      setPeriod('');
      setSummary('');
      setImage('');
      setMetrics([
        { label: 'Total Revenue', value: '' },
        { label: 'ROAS', value: '' },
      ]);
      setError('');
    },
    []
  );

  useEffect(() => {
    if (isNewRoute) {
      populateForNew(items.length);
      setShowForm(true);
    } else if (!editingItem) {
      setShowForm(false);
    }
  }, [isNewRoute, items.length, editingItem, populateForNew]);

  const startEdit = (item: CaseStudyRecord) => {
    setEditingItem(item);
    setStoryLabel(item.storyLabel);
    setTitle(item.title);
    setBadge(item.badge);
    setStoreName(item.storeName || '');
    setPeriod(item.period || '');
    setSummary(item.summary);
    setImage(item.image);
    setMetrics(
      item.metrics && item.metrics.length > 0
        ? item.metrics
        : [{ label: 'Total Revenue', value: '' }]
    );
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!title.trim() || !badge.trim() || !summary.trim()) {
      setError('Title, highlighted metric badge, and description are required.');
      return;
    }
    if (!image.trim()) {
      setError('A single case study image is required.');
      return;
    }

    setSaving(true);
    const payload = {
      storyLabel: storyLabel.trim() || title.trim(),
      title: title.trim(),
      badge: badge.trim(),
      storeName: storeName.trim(),
      period: period.trim(),
      summary: summary.trim(),
      image: image.trim(),
      metrics: metrics.filter((m) => m.label.trim() && m.value.trim()),
    };

    try {
      if (editingItem) {
        await authFetch(`/api/admin/case-studies/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccessMsg('Case study updated successfully.');
      } else {
        await authFetch('/api/admin/case-studies', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccessMsg('New case study added successfully.');
      }
      setEditingItem(null);
      setShowForm(false);
      if (isNewRoute) {
        navigate('/admin/case-studies');
      }
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save case study');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number | string) => {
    try {
      await authFetch(`/api/admin/case-studies/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setSuccessMsg('Case study deleted.');
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete case study');
    }
  };

  if (showForm) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setShowForm(false);
                if (isNewRoute) navigate('/admin/case-studies');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] mb-2 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Case Studies</span>
            </button>
            <h1 className="text-3xl font-display font-extrabold text-white">
              {editingItem ? `Edit ${editingItem.title}` : 'Add Case Study'}
            </h1>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-[#111C2E] border border-[#25344B] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Card Title <span className="text-[#0B8FF3]">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Case Study 16"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Story Label (Home Marquee)
              </label>
              <input
                type="text"
                value={storyLabel}
                onChange={(e) => setStoryLabel(e.target.value)}
                placeholder="Success Story 16"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Highlight Badge <span className="text-[#0B8FF3]">*</span>
              </label>
              <input
                type="text"
                required
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="ROAS 4.85 or $250K+ Sales"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Store / Brand Name (Optional)
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g., Hastamuerte"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Date / Period
              </label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="e.g., Q1 2025"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Results Summary / Description <span className="text-[#0B8FF3]">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Summarize total sales, ad spend, ROAS, conversion rate, and campaign period..."
              className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#086CE8] resize-none"
            />
          </div>

          {/* Metrics Key-Value Rows */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Modal Metrics Breakdown
              </label>
              <button
                type="button"
                onClick={() => setMetrics([...metrics, { label: '', value: '' }])}
                className="text-xs font-bold text-[#0B8FF3] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} />
                Add Metric
              </button>
            </div>
            <div className="space-y-2.5">
              {metrics.map((m, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setMetrics(next);
                    }}
                    placeholder="Metric Label (e.g., Total Revenue)"
                    className="sm:col-span-6 bg-[#080D18] border border-[#25344B] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#086CE8]"
                  />
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setMetrics(next);
                    }}
                    placeholder="Value (e.g., $190,420)"
                    className="sm:col-span-5 bg-[#080D18] border border-[#25344B] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#086CE8]"
                  />
                  <button
                    type="button"
                    onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 p-2 rounded-lg text-slate-400 hover:text-[#E5484D] hover:bg-[#080D18] flex items-center justify-center cursor-pointer"
                    aria-label="Remove metric"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <SingleImageField
            label="Case Study Dashboard / Proof Image (Single Image Only)"
            value={image}
            onChange={setImage}
            required
            helperText="Exactly one preview/proof image is displayed per Case Study card and lightbox modal."
          />

          {error && (
            <div className="p-3.5 rounded-xl bg-[#E5484D]/10 border border-[#E5484D]/40 text-[#E5484D] text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              <Save size={16} className="mr-2" />
              <span>{saving ? 'Saving...' : editingItem ? 'Update Case Study' : 'Publish Case Study'}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingItem(null);
                setShowForm(false);
                if (isNewRoute) navigate('/admin/case-studies');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0B8FF3]">
            Performance Library
          </span>
          <h1 className="text-3xl font-display font-extrabold text-white mt-1">
            All Case Studies ({items.length})
          </h1>
        </div>
        <Link to="/admin/case-studies/new">
          <Button variant="primary" size="md">
            <Plus size={16} className="mr-2" />
            <span>Add Case Study</span>
          </Button>
        </Link>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#16A36A]/15 border border-[#16A36A]/40 text-[#16A36A] text-sm font-semibold">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-[#E5484D]/10 border border-[#E5484D]/40 text-[#E5484D] text-sm font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-slate-400">Loading case studies...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((cs, idx) => (
            <div
              key={cs.id}
              className="bg-[#111C2E] border border-[#25344B] hover:border-[#086CE8] rounded-2xl p-5 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="text-lg font-display font-bold text-white">{cs.title}</h2>
                    {cs.storeName && (
                      <p className="text-xs font-semibold text-slate-400">{cs.storeName}</p>
                    )}
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#086CE8] text-white text-xs font-bold whitespace-nowrap">
                    {cs.badge}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-4">
                  {cs.summary}
                </p>

                <div
                  onClick={() => setPreviewIndex(idx)}
                  className="relative rounded-xl h-44 overflow-hidden border border-[#25344B] cursor-pointer group mb-4"
                >
                  <img
                    src={cs.image}
                    alt={cs.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#080D18]/85 text-white flex items-center justify-center">
                    <Eye size={15} />
                  </span>
                </div>
              </div>

              {confirmDeleteId === cs.id ? (
                <div className="p-3 rounded-xl bg-[#080D18] border border-[#E5484D]/50 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#E5484D] font-bold">Delete permanently?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(cs.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#E5484D] text-white text-xs font-bold cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded-lg bg-[#17243A] text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-3 border-t border-[#25344B]">
                  <button
                    type="button"
                    onClick={() => startEdit(cs)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#17243A] hover:bg-[#086CE8] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(cs.id)}
                    className="py-2 px-3 rounded-xl bg-[#17243A] hover:bg-[#E5484D] text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <CaseStudyModal
        studies={items}
        activeIndex={previewIndex}
        onClose={() => setPreviewIndex(null)}
        onChangeIndex={setPreviewIndex}
      />
    </div>
  );
};
