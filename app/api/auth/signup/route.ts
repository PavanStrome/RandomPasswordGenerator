import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';
import bcrypt from 'bcryptjs';
import { bytesToBase64 } from '@/lib/crypto';

export async function POST(req: Request) {
	const { email, password } = await req.json();
	if (!email || !password || password.length < 8) {
		return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
	}
	await connectToDatabase();
	const existing = await User.findOne({ email });
	if (existing) {
		return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
	}
	const passwordHash = await bcrypt.hash(password, 12);
	const saltBytes = crypto.getRandomValues(new Uint8Array(16));
	const cryptoSalt = bytesToBase64(saltBytes.buffer);
	await User.create({ email, passwordHash, cryptoSalt });
	return NextResponse.json({ ok: true });
}


