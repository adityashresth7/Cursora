import mongoose, { Document as MongooseDocument } from 'mongoose';

export interface IDocument extends MongooseDocument {
  id: string; // custom string id
  name: string;
  content: string;
  userIds: string[]; // List of account ids that have joined/created this document
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  content: { type: String, default: '' },
  userIds: { type: [String], default: [] },
}, { timestamps: true }); // automatically adds createdAt and updatedAt

export const DocumentModel = mongoose.models.Document || mongoose.model<IDocument>('Document', DocumentSchema);
