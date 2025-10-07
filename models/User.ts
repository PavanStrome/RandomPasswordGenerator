import mongoose, { Schema, Model, models } from 'mongoose';

export interface IUser {
	email: string;
	passwordHash: string;
	cryptoSalt: string; // base64 salt for PBKDF2
	createdAt: Date;
	updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
	{
		email: { type: String, required: true, unique: true, index: true },
		passwordHash: { type: String, required: true },
		cryptoSalt: { type: String, required: true },
	},
	{ timestamps: true }
);

export const User: Model<IUser> =
	(models.User as Model<IUser>) || mongoose.model<IUser>('User', UserSchema);


