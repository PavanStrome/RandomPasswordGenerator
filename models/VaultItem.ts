import mongoose, { Schema, Model, Types, models } from 'mongoose';

export interface IVaultItem {
	userId: Types.ObjectId;
	dataCiphertext: string; // base64 AES-GCM of JSON {title, username, password, url, notes}
	iv: string; // base64 IV used for AES-GCM
	createdAt: Date;
	updatedAt: Date;
}

const VaultItemSchema = new Schema<IVaultItem>(
	{
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
		dataCiphertext: { type: String, required: true },
		iv: { type: String, required: true },
	},
	{ timestamps: true }
);

export const VaultItem: Model<IVaultItem> =
	(models.VaultItem as Model<IVaultItem>) ||
	mongoose.model<IVaultItem>('VaultItem', VaultItemSchema);


