"use client";
import { signIn } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		const res = await signIn('credentials', { email, password, redirect: true, callbackUrl: '/vault' });
		if (res?.error) setError('Invalid credentials');
	}

	if (!mounted) return null;

	return (
		<main className="max-w-sm mx-auto p-6 space-y-4">
			<h1 className="text-xl font-semibold">Log in</h1>
			<form onSubmit={onSubmit} className="space-y-3">
				<input className="w-full border rounded px-3 py-2" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input className="w-full border rounded px-3 py-2" type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
				{error && <p className="text-red-600 text-sm">{error}</p>}
				<button className="w-full bg-blue-600 text-white rounded px-3 py-2" type="submit">Log in</button>
			</form>
			<p className="text-sm">No account? <Link href="/signup" className="text-blue-600 underline">Sign up</Link></p>
		</main>
	);
}


