import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function GET() {
	const session = await getServerSession(authOptions);
	if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	await connectToDatabase();
	const user = await User.findById(session.userId).lean();
	if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	return NextResponse.json({ cryptoSalt: user.cryptoSalt, email: user.email });
}


