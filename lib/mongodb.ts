import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
	throw new Error('Please define the MONGODB_URI environment variable');
}

interface GlobalWithMongoose {
	mongoose?: {
		conn: typeof mongoose | null;
		promise: Promise<typeof mongoose> | null;
	};
}

const globalForMongoose = global as unknown as GlobalWithMongoose;

let cached = globalForMongoose.mongoose;
if (!cached) {
	cached = globalForMongoose.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose> {
	if (cached?.conn) {
		return cached.conn;
	}
	if (!cached?.promise) {
		cached!.promise = mongoose.connect(MONGODB_URI).then((mongooseInstance) => {
			return mongooseInstance;
		});
	}
	cached!.conn = await cached!.promise;
	return cached!.conn;
}


