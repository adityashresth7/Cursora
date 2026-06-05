import mongoose, { Document as MongooseDocument } from 'mongoose';

export interface IAccount extends MongooseDocument {
  id: string; // custom string id
  email: string;
  password: string; // hashed ideally
  name: string;
  createdAt: Date;
}

const AccountSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
}, { timestamps: true });

export const AccountModel = mongoose.models.Account || mongoose.model<IAccount>('Account', AccountSchema);
