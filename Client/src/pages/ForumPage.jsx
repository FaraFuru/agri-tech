import { CheckCircle2, MessageSquare, Plus, Send, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ModalDialog from '../components/ModalDialog';
import { useAuth } from '../context/AuthContext';

export default function ForumPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [replyText, setReplyText] = useState({});
  const [form, setForm] = useState({ title: '', category: 'Irrigation', cropTag: 'Rice', content: '' });

  const loadPosts = () => {
    api
      .get('/forum')
      .then((res) => setPosts(res.data.posts || []))
      .catch(() => toast.error('Failed to load community discussions'));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await api.post('/forum', form);
      toast.success('Question posted to AgriTech Community');
      setModalOpen(false);
      setForm({ title: '', category: 'Irrigation', cropTag: 'Rice', content: '' });
      loadPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to post');
    }
  };

  const handleReply = async (e, postId) => {
    e.preventDefault();
    const content = (replyText[postId] || '').trim();
    if (!content) return;
    try {
      const { data } = await api.post(`/forum/${postId}/replies`, { content });
      setPosts((prev) => prev.map((p) => (p._id === postId ? data.post : p)));
      setReplyText((prev) => ({ ...prev, [postId]: '' }));
      toast.success('Reply added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reply');
    }
  };

  const handleUpvote = async (postId) => {
    try {
      const { data } = await api.patch(`/forum/${postId}/upvote`);
      setPosts((prev) => prev.map((p) => (p._id === postId ? data.post : p)));
    } catch {
      toast.error('Unable to upvote');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Community Forum & Expert Consultation</h1>
          <p className="mt-1 text-sm text-slate-600">
            Ask agricultural questions, share field insights, and get verified answers from certified agronomists.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Ask Community / Expert
        </button>
      </div>

      <div className="space-y-5">
        {posts.map((post) => (
          <article key={post._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                  {post.category}
                </span>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  #{post.cropTag}
                </span>
                {post.isResolved && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Expert Answered
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleUpvote(post._id)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-emerald-50"
              >
                <ThumbsUp className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>{post.upvotes?.length || 0}</span>
              </button>
            </div>

            <h2 className="mt-3 text-lg font-bold text-slate-900">{post.title}</h2>
            <p className="mt-1 text-xs text-slate-500">
              Posted by <strong>{post.author?.name}</strong> ({post.author?.role}) ·{' '}
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{post.content}</p>

            {/* Replies */}
            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600 uppercase">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {post.replies?.length || 0} Replies
              </p>

              {(post.replies || []).map((rep) => (
                <div
                  key={rep._id}
                  className={`rounded-xl p-3.5 text-sm ${
                    rep.isExpertVerified ? 'border border-emerald-300 bg-emerald-50/70' : 'bg-stone-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      {rep.author?.name}
                      {rep.isExpertVerified && (
                        <span className="ml-2 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                          Verified Agronomist
                        </span>
                      )}
                    </span>
                    <span className="text-slate-500">{new Date(rep.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-1.5 text-slate-800">{rep.content}</p>
                </div>
              ))}

              {user && (
                <form onSubmit={(e) => handleReply(e, post._id)} className="mt-3 flex gap-2">
                  <label htmlFor={`reply-${post._id}`} className="visually-hidden">
                    Write a reply to {post.title}
                  </label>
                  <input
                    id={`reply-${post._id}`}
                    value={replyText[post._id] || ''}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [post._id]: e.target.value }))}
                    placeholder={
                      user.role === 'expert'
                        ? 'Post a verified agronomist prescription...'
                        : 'Share your farming experience or reply...'
                    }
                    className="min-h-11 flex-1 rounded-xl border border-slate-300 px-3.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Reply
                  </button>
                </form>
              )}
            </div>
          </article>
        ))}
      </div>

      <ModalDialog open={modalOpen} onClose={() => setModalOpen(false)} title="Start a Community Discussion">
        <form onSubmit={handleCreatePost} className="space-y-4">
          <div>
            <label htmlFor="forum-title" className="block text-sm font-semibold text-slate-800">
              Question / Topic Title *
            </label>
            <input
              id="forum-title"
              required
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Best organic fertilizer schedule for Basmati rice?"
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="forum-cat" className="block text-sm font-semibold text-slate-800">
                Category
              </label>
              <select
                id="forum-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              >
                {['Crop Disease', 'Irrigation', 'Soil Health', 'Market Prices', 'Equipment', 'General'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="forum-tag" className="block text-sm font-semibold text-slate-800">
                Crop Tag
              </label>
              <input
                id="forum-tag"
                value={form.cropTag}
                onChange={(e) => setForm({ ...form, cropTag: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>
          <div>
            <label htmlFor="forum-content" className="block text-sm font-semibold text-slate-800">
              Details *
            </label>
            <textarea
              id="forum-content"
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
            >
              Publish Question
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

