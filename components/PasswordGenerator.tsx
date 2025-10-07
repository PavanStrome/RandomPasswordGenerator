"use client";
import { useMemo, useState } from 'react';

const LOOK_ALIKES = new Set([...'O0oIl1I|S5B8G6Z2']);

function buildCharset(opts: { lower: boolean; upper: boolean; digits: boolean; symbols: boolean; excludeLookAlikes: boolean }): string {
	let chars = '';
	if (opts.lower) chars += 'abcdefghijklmnopqrstuvwxyz';
	if (opts.upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	if (opts.digits) chars += '0123456789';
	if (opts.symbols) chars += '!@#$%^&*()-_=+[]{};:,.?/';
	if (opts.excludeLookAlikes) chars = [...chars].filter((c) => !LOOK_ALIKES.has(c)).join('');
	return chars;
}

export default function PasswordGenerator({ onGenerate }: { onGenerate?: (pwd: string) => void }) {
	const [length, setLength] = useState(16);
	const [lower, setLower] = useState(true);
	const [upper, setUpper] = useState(true);
	const [digits, setDigits] = useState(true);
	const [symbols, setSymbols] = useState(true);
	const [excludeLookAlikes, setExcludeLookAlikes] = useState(true);
	const [current, setCurrent] = useState('');

	const charset = useMemo(() => buildCharset({ lower, upper, digits, symbols, excludeLookAlikes }), [lower, upper, digits, symbols, excludeLookAlikes]);

	function generate() {
		if (!charset) return;
		const array = new Uint32Array(length);
		crypto.getRandomValues(array);
		let pwd = '';
		for (let i = 0; i < length; i++) {
			pwd += charset[array[i] % charset.length];
		}
		setCurrent(pwd);
		onGenerate?.(pwd);
	}

	return (
		<div className="space-y-3">
			<div className="flex items-center gap-3">
				<label className="w-24">Length</label>
				<input type="range" min={8} max={64} value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="flex-1" />
				<span className="w-10 text-right">{length}</span>
			</div>
			<div className="grid grid-cols-2 gap-2">
				<label className="flex items-center gap-2"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />Lowercase</label>
				<label className="flex items-center gap-2"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />Uppercase</label>
				<label className="flex items-center gap-2"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} />Digits</label>
				<label className="flex items-center gap-2"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />Symbols</label>
				<label className="flex items-center gap-2 col-span-2"><input type="checkbox" checked={excludeLookAlikes} onChange={(e) => setExcludeLookAlikes(e.target.checked)} />Exclude look-alikes</label>
			</div>
			<div className="flex items-center gap-2">
				<input className="input input-bordered flex-1 px-3 py-2 rounded border" value={current} readOnly />
				<button className="px-3 py-2 rounded bg-blue-600 text-white" type="button" onClick={generate}>Generate</button>
			</div>
		</div>
	);
}


