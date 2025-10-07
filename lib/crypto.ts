// Client-side crypto helpers using Web Crypto API (AES-GCM + PBKDF2)

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function bytesToBase64(bytes: ArrayBuffer): string {
	const arr = new Uint8Array(bytes);
	let str = '';
	for (let i = 0; i < arr.length; i++) str += String.fromCharCode(arr[i]);
	return btoa(str);
}

export function base64ToBytes(base64: string): Uint8Array {
	const str = atob(base64);
	const bytes = new Uint8Array(str.length);
	for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
	return bytes;
}

export async function deriveKeyFromPassword(password: string, saltBase64: string, iterations = 150000): Promise<CryptoKey> {
	const salt = base64ToBytes(saltBase64);
	const keyMaterial = await crypto.subtle.importKey(
		'raw',
		textEncoder.encode(password),
		{ name: 'PBKDF2' },
		false,
		['deriveKey']
	);
	return await crypto.subtle.deriveKey(
		{ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
		keyMaterial,
		{ name: 'AES-GCM', length: 256 },
		false,
		['encrypt', 'decrypt']
	);
}

export function generateRandomBase64(lengthBytes: number): string {
	const iv = crypto.getRandomValues(new Uint8Array(lengthBytes));
	return bytesToBase64(iv.buffer);
}

export type EncryptedPayload = { ciphertext: string; iv: string };

export async function encryptString(plaintext: string, key: CryptoKey): Promise<EncryptedPayload> {
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const encoded = textEncoder.encode(plaintext);
	const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
	return { ciphertext: bytesToBase64(ciphertext), iv: bytesToBase64(iv.buffer) };
}

export async function decryptToString(payload: EncryptedPayload, key: CryptoKey): Promise<string> {
	const iv = base64ToBytes(payload.iv);
	const data = base64ToBytes(payload.ciphertext);
	const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
	return textDecoder.decode(decrypted);
}


