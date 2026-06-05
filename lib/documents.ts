import { connectToDatabase } from '@/lib/mongodb';
import { DocumentModel } from '@/lib/models/Document';

export interface Document {
  id: string;
  name: string;
  content: string;
  userIds?: string[];
  createdAt: Date;
  updatedAt: Date;
}

function generateRandomId(): string {
  return Array.from({ length: 5 }, () =>
    String.fromCharCode(Math.floor(Math.random() * 26) + 65)
  ).join('');
}

export async function createDocument(name: string, userId?: string): Promise<Document> {
  await connectToDatabase();
  const id = generateRandomId();
  const docName = (name && name.trim()) ? name.trim() : 'Untitled Document';
  const userIds = userId ? [userId] : [];

  const doc = await DocumentModel.create({
    id,
    name: docName,
    userIds,
    content: ''
  });

  return {
    id: doc.id,
    name: doc.name,
    content: doc.content,
    userIds: doc.userIds,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function getDocument(id: string): Promise<Document | undefined> {
  await connectToDatabase();
  const doc = await DocumentModel.findOne({ id });
  if (!doc) return undefined;
  return {
    id: doc.id,
    name: doc.name,
    content: doc.content,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function updateDocument(id: string, content: string): Promise<Document | undefined> {
  await connectToDatabase();
  const doc = await DocumentModel.findOneAndUpdate({ id }, { content, updatedAt: new Date() }, { new: true });
  if (!doc) return undefined;
  return {
    id: doc.id,
    name: doc.name,
    content: doc.content,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function deleteDocument(id: string): Promise<boolean> {
  await connectToDatabase();
  const res = await DocumentModel.findOneAndDelete({ id });
  return res != null;
}

export async function getAllDocuments(userId?: string): Promise<Document[]> {
  await connectToDatabase();
  
  // If a userId is given, only find documents where the userId is in the userIds array
  const query = userId ? { userIds: userId } : {};
  
  const docs = await DocumentModel.find(query).sort({ updatedAt: -1 }).lean();
  return docs.map((doc: any) => ({
    id: String(doc.id),
    name: String(doc.name),
    content: String(doc.content),
    userIds: doc.userIds || [],
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt)
  }));
}

export async function joinDocument(id: string, userId: string): Promise<boolean> {
  await connectToDatabase();
  const doc = await DocumentModel.findOne({ id });
  if (!doc) return false;
  
  if (!doc.userIds) {
    doc.userIds = [];
  }
  
  if (!doc.userIds.includes(userId)) {
    doc.userIds.push(userId);
    await doc.save();
  }
  return true;
}

export async function updateDocumentName(id: string, name: string): Promise<Document | undefined> {
  await connectToDatabase();
  const doc = await DocumentModel.findOneAndUpdate({ id }, { name, updatedAt: new Date() }, { new: true });
  if (!doc) return undefined;
  return {
    id: doc.id,
    name: doc.name,
    content: doc.content,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function getDocumentByIdOrName(query: string): Promise<Document | undefined> {
  await connectToDatabase();
  // Try to find by ID first (exact match)
  let doc = await DocumentModel.findOne({ id: query.toUpperCase() }).lean();
  
  // If not found by ID, search by name (case-insensitive)
  if (!doc) {
    doc = await DocumentModel.findOne({ 
      name: { $regex: query, $options: 'i' } 
    }).lean();
  }
  
  if (!doc) return undefined;
  return {
    id: String(doc.id),
    name: String(doc.name),
    content: String(doc.content),
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt)
  };
}
