import mongoose, { Document as MongooseDocument } from 'mongoose';

export interface IPresence extends MongooseDocument {
  docId: string;
  userId: string;
  userName: string;
  color: string;
  status: 'online' | 'idle';
  lastActive: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PresenceSchema = new mongoose.Schema({
  docId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  color: { type: String, required: true },
  status: { type: String, enum: ['online', 'idle'], default: 'online' },
  lastActive: { type: Date, default: Date.now }
}, { timestamps: true });

PresenceSchema.index({ docId: 1, userId: 1 }, { unique: true });
// Optional TTL index to clean up unused presence records after 2 hours
PresenceSchema.index({ lastActive: 1 }, { expireAfterSeconds: 7200 });

export const PresenceModel = mongoose.models.Presence || mongoose.model<IPresence>('Presence', PresenceSchema);
