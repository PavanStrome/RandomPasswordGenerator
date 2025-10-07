"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

export default function SignupPage() {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		const res = await fetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
		if (!res.ok) {
			const data = await res.json().catch(() => ({}));
			setError(data.error ?? 'Signup failed');
			return;
		}
		await signIn('credentials', { email, password, redirect: true, callbackUrl: '/vault' });
	}

	if (!mounted) return null;

	return (
		<main className="max-w-sm mx-auto p-6 space-y-4">
			<h1 className="text-xl font-semibold">Sign up</h1>
			<form onSubmit={onSubmit} className="space-y-3">
				<input className="w-full border rounded px-3 py-2" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input className="w-full border rounded px-3 py-2" type="password" autoComplete="new-password" placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} />
				{error && <p className="text-red-600 text-sm">{error}</p>}
				<button className="w-full bg-blue-600 text-white rounded px-3 py-2" type="submit">Create account</button>
			</form>
			<p className="text-sm">Have an account? <Link href="/login" className="text-blue-600 underline">Log in</Link></p>
		</main>
	);
}


