"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { base64ToBytes, bytesToBase64, decryptToString, deriveKeyFromPassword, encryptString, EncryptedPayload } from '@/lib/crypto';
import { copyWithAutoClear } from '@/lib/clipboard';

type VaultEntry = { _id?: string; title: string; username: string; password: string; url?: string; notes?: string };

export default function VaultPage() {
	const { data: session, status } = useSession();
	const [masterPassword, setMasterPassword] = useState('');
	const [cryptoSalt, setCryptoSalt] = useState<string | null>(null);
	const [key, setKey] = useState<CryptoKey | null>(null);
	const [items, setItems] = useState<any[]>([]);
	const [query, setQuery] = useState('');
	const [form, setForm] = useState<VaultEntry>({ title: '', username: '', password: '', url: '', notes: '' });
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (status === 'unauthenticated') window.location.href = '/login';
	}, [status]);

	useEffect(() => {
		(async () => {
			const res = await fetch('/api/me');
			if (res.ok) {
				const data = await res.json();
				setCryptoSalt(data.cryptoSalt);
			}
		})();
	}, []);

	async function handleDeriveKey() {
		if (!cryptoSalt || !masterPassword) return;
		const k = await deriveKeyFromPassword(masterPassword, cryptoSalt);
		setKey(k);
		await loadItems(k);
	}

	async function loadItems(k: CryptoKey) {
		const res = await fetch('/api/vault');
		if (!res.ok) return;
		const rows = await res.json();
		setItems(rows);
	}

	const filtered = useMemo(() => {
		if (!query.trim()) return items;
		return items.filter((it) => it.dataCiphertext && it.iv);
	}, [items, query]);

	async function decodeItem(row: any): Promise<VaultEntry> {
		if (!key) throw new Error('No key');
		const plaintext = await decryptToString({ ciphertext: row.dataCiphertext, iv: row.iv }, key);
		return JSON.parse(plaintext);
	}

	async function onSave() {
		if (!key) return;
		setLoading(true);
		try {
			const payload = await encryptString(JSON.stringify(form), key);
			if (form._id) {
				const res = await fetch('/api/vault', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: form._id, dataCiphertext: payload.ciphertext, iv: payload.iv }) });
				if (res.ok) setForm({ title: '', username: '', password: '', url: '', notes: '' });
			} else {
				const res = await fetch('/api/vault', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataCiphertext: payload.ciphertext, iv: payload.iv }) });
				if (res.ok) setForm({ title: '', username: '', password: '', url: '', notes: '' });
			}
			await loadItems(key);
		} finally {
			setLoading(false);
		}
	}

	async function onEdit(row: any) {
		const entry = await decodeItem(row);
		setForm({ ...entry, _id: row._id });
	}

	async function onDelete(id: string) {
		await fetch('/api/vault', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
		if (key) await loadItems(key);
	}

	async function onCopyPassword(row: any) {
		const entry = await decodeItem(row);
		await copyWithAutoClear(entry.password);
	}

	if (status === 'loading') return null;

	return (
		<main className="max-w-3xl mx-auto p-6 space-y-6">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Your Vault</h1>
				<div className="flex items-center gap-4">
					<Link href="/" className="underline">Generator</Link>
					<button className="text-red-600" onClick={() => signOut({ callbackUrl: '/login' })}>Log out</button>
				</div>
			</header>

			{!key && (
				<section className="space-y-3">
					<p className="text-sm text-gray-600">Enter your master password to unlock. It never leaves your device.</p>
					<input className="w-full border rounded px-3 py-2" type="password" placeholder="Master password" value={masterPassword} onChange={(e) => setMasterPassword(e.target.value)} />
					<button className="bg-blue-600 text-white rounded px-3 py-2" onClick={handleDeriveKey} disabled={!masterPassword || !cryptoSalt}>Unlock</button>
				</section>
			)}

			{key && (
				<>
					<section className="space-y-3">
						<h2 className="text-lg font-medium">Add / Edit Item</h2>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<input className="border rounded px-3 py-2" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
							<input className="border rounded px-3 py-2" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
							<input className="border rounded px-3 py-2" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
							<input className="border rounded px-3 py-2" placeholder="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
							<textarea className="border rounded px-3 py-2 sm:col-span-2" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
						</div>
						<div className="flex items-center gap-2">
							<button className="bg-blue-600 text-white rounded px-3 py-2" onClick={onSave} disabled={loading}>{form._id ? 'Update' : 'Save'}</button>
							<button className="px-3 py-2 rounded border" onClick={() => setForm({ title: '', username: '', password: '', url: '', notes: '' })}>Clear</button>
						</div>
					</section>

					<section className="space-y-3">
						<div className="flex items-center justify-between">
							<h2 className="text-lg font-medium">Items</h2>
							<input className="border rounded px-3 py-2" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
						</div>
						<div className="divide-y border rounded">
							{filtered.map((row) => (
								<div key={row._id} className="p-3 flex items-center gap-2 justify-between">
									<div className="text-sm text-gray-700">Encrypted entry</div>
									<div className="flex items-center gap-2">
										<button className="px-2 py-1 border rounded" onClick={() => onEdit(row)}>Edit</button>
										<button className="px-2 py-1 border rounded" onClick={() => onCopyPassword(row)}>Copy password</button>
										<button className="px-2 py-1 border rounded text-red-600" onClick={() => onDelete(row._id)}>Delete</button>
									</div>
								</div>
							))}
							{filtered.length === 0 && <div className="p-3 text-sm text-gray-500">No items</div>}
						</div>
					</section>
				</>
			)}
		</main>
	);
}


