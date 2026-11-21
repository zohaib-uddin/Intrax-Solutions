import React, { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowLeft, Save, Star, TrendingUp } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { fetchTestimonials, type TestimonialRecord } from '../../lib/api';
import { SingleImageField } from '../../components/ImageInputHelper';
import { Button } from '../../components/Button';

export const AdminReviews: React.FC = () => {
  const { authFetch } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isNewRoute = location.pathname.endsWith('/new');

  const [items, setItems] = useState<TestimonialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingItem, setEditingItem] = useState<TestimonialRecord | null>(null);
  const [showForm, setShowForm] = useState(isNewRoute);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [outcome, setOutcome] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTestimonials();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    if (isNewRoute) {
      setEditingItem(null);
      setName('');
      setRole('');
      setCompany('');
      setRating(5);
      setText('');
      setOutcome('');
      setProfileImage('');
      setError('');
      setShowForm(true);
    } else if (!editingItem) {
      setShowForm(false);
    }
  }, [isNewRoute, editingItem]);

  const startEdit = (item: TestimonialRecord) => {
    setEditingItem(item);
    setName(item.name);
    setRole(item.role);
    setCompany(item.company || '');
    setRating(item.rating);
    setText(item.text);
    setOutcome(item.outcome || '');
    setProfileImage(item.profileImage || '');
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim() || !role.trim() || !text.trim()) {
      setError('Client name, role, and testimonial message are required.');
      return;
    }

    setSaving(true);
    const payload = {
      name: name.trim(),
      role: role.trim(),
      company: company.trim(),
      rating,
      text: text.trim(),
      outcome: outcome.trim(),
      profileImage: profileImage.trim(),
    };

    try {
      if (editingItem) {
        await authFetch(`/api/admin/testimonials/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccessMsg('Client review updated successfully.');
      } else {
        await authFetch('/api/admin/testimonials', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccessMsg('New client review added successfully.');
      }
      setEditingItem(null);
      setShowForm(false);
      if (isNewRoute) navigate('/admin/reviews');
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      setSuccessMsg('Review deleted.');
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
    }
  };

  if (showForm) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowForm(false);
              if (isNewRoute) navigate('/admin/reviews');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#0B8FF3] mb-2 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Reviews</span>
          </button>
          <h1 className="text-3xl font-display font-extrabold text-white">
            {editingItem ? `Edit Review from ${editingItem.name}` : 'Add Client Review'}
          </h1>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-[#111C2E] border border-[#25344B] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Client Name <span className="text-[#0B8FF3]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Emma Johnson"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Role / Title <span className="text-[#0B8FF3]">*</span>
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Founder & CEO"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Company (Optional)
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., London Wellness Labs"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Star Rating
              </label>
              <div className="flex items-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1.5 rounded-lg bg-[#080D18] border border-[#25344B] hover:border-[#086CE8] transition-colors cursor-pointer"
                    aria-label={`${star} stars`}
                  >
                    <Star
                      size={20}
                      className={
                        star <= rating
                          ? 'text-[#0B8FF3] fill-[#0B8FF3]'
                          : 'text-slate-600'
                      }
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-slate-400 ml-2">{rating} / 5</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Outcome Highlight (Optional)
              </label>
              <input
                type="text"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder="e.g., 5.8x Paid Social Return"
                className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#086CE8]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Testimonial Message <span className="text-[#0B8FF3]">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write the client's testimonial quote..."
              className="w-full bg-[#080D18] border border-[#25344B] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#086CE8] resize-none"
            />
          </div>

          <SingleImageField
            label="Client Profile Picture (Optional)"
            value={profileImage}
            onChange={setProfileImage}
            required={false}
            helperText="Leave empty to use branded client initials avatar."
          />

          {error && (
            <div className="p-3.5 rounded-xl bg-[#E5484D]/10 border border-[#E5484D]/40 text-[#E5484D] text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              <Save size={16} className="mr-2" />
              <span>{saving ? 'Saving...' : editingItem ? 'Update Review' : 'Publish Review'}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingItem(null);
                setShowForm(false);
                if (isNewRoute) navigate('/admin/reviews');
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
            Client Feedback
          </span>
          <h1 className="text-3xl font-display font-extrabold text-white mt-1">
            All Reviews ({items.length})
          </h1>
        </div>
        <Link to="/admin/reviews/new">
          <Button variant="primary" size="md">
            <Plus size={16} className="mr-2" />
            <span>Add Review</span>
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
        <div className="py-16 text-center text-slate-400">Loading reviews...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-[#111C2E] border border-[#25344B] hover:border-[#086CE8] rounded-2xl p-6 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center gap-3.5 mb-4">
                  {item.profileImage ? (
                    <img
                      src={item.profileImage}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#25344B] shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.avatarBg} text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
                    >
                      {item.initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-white text-base truncate">
                      {item.name}
                    </h2>
                    <p className="text-xs text-slate-400 truncate">
                      {item.role}
                      {item.company ? ` · ${item.company}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 mb-3">
                  {[...Array(item.rating)].map((_, idx) => (
                    <Star key={idx} size={14} className="text-[#0B8FF3] fill-[#0B8FF3]" />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-4 mb-4">
                  &ldquo;{item.text}&rdquo;
                </p>

                {item.outcome && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#080D18] border border-[#25344B] text-xs font-bold text-[#0B8FF3] mb-4">
                    <TrendingUp size={13} />
                    <span>{item.outcome}</span>
                  </div>
                )}
              </div>

              {confirmDeleteId === item.id ? (
                <div className="p-3 rounded-xl bg-[#080D18] border border-[#E5484D]/50 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#E5484D] font-bold">Delete review?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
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
                <div className="flex gap-2 pt-3 border-t border-[#25344B]">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#17243A] hover:bg-[#086CE8] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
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
    </div>
  );
};
