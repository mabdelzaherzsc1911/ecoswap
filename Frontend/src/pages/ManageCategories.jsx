import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addCategory,
  deleteCategory,
  fetchCategories,
  resolveCategoryImageUrl,
} from '../services/ecoswapCategoriesApi';
import { getStoredAuthToken } from '../services/ecoswapAuthApi';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchCategories();
      setCategories(rows);
    } catch (e) {
      setCategories([]);
      setError(e?.message || 'Could not load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!getStoredAuthToken()) {
      setError('Please sign in to manage categories.');
      return;
    }
    if (!name.trim() || !imageFile) {
      setError('Enter a category name and choose an image.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await addCategory({ name: name.trim(), imageFile });
      setName('');
      setImageFile(null);
      e.target.reset?.();
      await loadCategories();
    } catch (err) {
      setError(err?.message || 'Could not add category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId, categoryName) => {
    if (!window.confirm(`Delete category "${categoryName}"?`)) return;
    setDeletingId(categoryId);
    setError('');
    try {
      await deleteCategory(categoryId);
      setCategories((prev) => prev.filter((c) => String(c.id) !== String(categoryId)));
    } catch (err) {
      setError(err?.message || 'Could not delete category.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Add or remove product categories via the API.
          </p>
        </div>
        <Link
          to="/my-profile"
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Back to profile
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <form
        onSubmit={handleAdd}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-slate-900">Add category</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Books"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#2e7d5b] focus:outline-none focus:ring-1 focus:ring-[#2e7d5b]"
            />
          </div>
          <div>
            <label htmlFor="cat-image" className="mb-1 block text-sm font-medium text-slate-700">
              Image
            </label>
            <input
              id="cat-image"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#2e7d5b]/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#2e7d5b]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="mt-4 rounded-lg bg-[#2e7d5b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#245e47] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Adding…' : 'Add category'}
        </button>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">All categories</h2>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading categories…</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No categories found.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((cat) => (
              <li key={cat.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="flex items-center gap-4">
                  <img
                    src={cat.image || resolveCategoryImageUrl(cat.imageUrl)}
                    alt={cat.name}
                    className="h-14 w-14 rounded-lg object-cover bg-slate-100"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{cat.name}</p>
                    <p className="text-xs text-slate-400">ID: {cat.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  disabled={deletingId === cat.id}
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                >
                  {deletingId === cat.id ? 'Deleting…' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
