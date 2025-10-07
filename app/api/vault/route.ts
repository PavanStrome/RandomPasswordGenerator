import { NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getServerSession } from 'next-auth';
import { connectToDatabase } from '@/lib/mongodb';
import { VaultItem } from '@/models/VaultItem';
import { Types } from 'mongoose';

export async function GET() {
	const session = await getServerSession(authOptions);
	if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	await connectToDatabase();
	const items = await VaultItem.find({ userId: new Types.ObjectId(session.userId) })
		.sort({ updatedAt: -1 })
		.lean();
	return NextResponse.json(items.map(({ _id, dataCiphertext, iv, createdAt, updatedAt }) => ({ _id, dataCiphertext, iv, createdAt, updatedAt })));
}

export async function POST(req: Request) {
	const session = await getServerSession(authOptions);
	if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const { dataCiphertext, iv } = await req.json();
	if (!dataCiphertext || !iv) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
	await connectToDatabase();
	const created = await VaultItem.create({ userId: new Types.ObjectId(session.userId), dataCiphertext, iv });
	return NextResponse.json({ _id: created._id, dataCiphertext, iv, createdAt: created.createdAt, updatedAt: created.updatedAt });
}

export async function PUT(req: Request) {
	const session = await getServerSession(authOptions);
	if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const { id, dataCiphertext, iv } = await req.json();
	if (!id || !dataCiphertext || !iv) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
	await connectToDatabase();
	const updated = await VaultItem.findOneAndUpdate(
		{ _id: new Types.ObjectId(id), userId: new Types.ObjectId(session.userId) },
		{ dataCiphertext, iv },
		{ new: true }
	).lean();
	if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
	return NextResponse.json({ _id: updated._id, dataCiphertext: updated.dataCiphertext, iv: updated.iv, createdAt: updated.createdAt, updatedAt: updated.updatedAt });
}

export async function DELETE(req: Request) {
	const session = await getServerSession(authOptions);
	if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const { id } = await req.json();
	if (!id) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
	await connectToDatabase();
	await VaultItem.deleteOne({ _id: new Types.ObjectId(id), userId: new Types.ObjectId(session.userId) });
	return NextResponse.json({ ok: true });
}


