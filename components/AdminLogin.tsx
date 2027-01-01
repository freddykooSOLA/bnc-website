'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ShellNav from '@/components/ShellNav';

/** 本機後台登入。口令只走伺服器核對，不寫進畫面。 */
export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '口令不正確，請再試。');
      }

      router.push('/admin/shop');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '口令不正確，請再試。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f4f4] px-4 pb-24">
      <div className="w-full max-w-md rounded-xl border border-[#d9e4e4] bg-white p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-balance text-[#082a2c]">登入</h1>
          <p className="mt-2 text-sm text-[#3e5254]">職員請先登入。</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-[#082a2c]">
              口令
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field min-h-11"
              autoComplete="current-password"
              required
            />
          </div>

          {error ? (
            <p className="text-center text-sm text-[#082a2c]" role="status">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082a2c] disabled:opacity-50"
          >
            {loading ? '登入中…' : '登入'}
          </button>
        </form>
      </div>
      <ShellNav lang="zh-hk" />
    </div>
  );
}
