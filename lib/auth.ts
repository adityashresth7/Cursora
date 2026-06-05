'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { AccountModel } from '@/lib/models/Account';

export interface Account {
  id: string;
  email: string;
  password?: string;
  name: string;
  createdAt: Date;
}

function generateRandomId(): string {
  return Array.from({ length: 5 }, () =>
    String.fromCharCode(Math.floor(Math.random() * 26) + 65)
  ).join('');
}

export async function createAccount(email: string, password: string, name: string): Promise<Account | null> {
  try {
    await connectToDatabase();
    
    const existing = await AccountModel.findOne({ email }).lean();
    if (existing) {
      return null;
    }

    const id = generateRandomId();
    const account = await AccountModel.create({
      id,
      email,
      password, 
      name
    });

    return {
      id: account.id,
      email: account.email,
      name: account.name,
      createdAt: account.createdAt,
    };
  } catch (error) {
    console.error('Error creating account:', error);
    return null;
  }
}

export async function loginAccount(email: string, password: string): Promise<Account | null> {
  try {
    await connectToDatabase();
    const account = await AccountModel.findOne({ email, password }).lean();
    if (account) {
      return {
        id: account.id,
        email: account.email,
        name: account.name,
        createdAt: account.createdAt,
      };
    }
    return null;
  } catch (error) {
    console.error('Error logging in:', error);
    return null;
  }
}

export async function getAccount(id: string): Promise<Account | null> {
  try {
    await connectToDatabase();
    const account = await AccountModel.findOne({ id }).lean();
    if (account) {
      return {
        id: account.id,
        email: account.email,
        name: account.name,
        createdAt: account.createdAt,
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting account:', error);
    return null;
  }
}

export async function getAllAccounts(): Promise<Account[]> {
  try {
    await connectToDatabase();
    const accs = await AccountModel.find({}).lean();
    return accs.map((a: any) => ({
      id: a.id,
      email: a.email,
      name: a.name,
      createdAt: a.createdAt
    }));
  } catch (error) {
    console.error('Error getting all accounts:', error);
    return [];
  }
}

export async function updateAccount(id: string, updates: Partial<Account>): Promise<Account | null> {
  try {
    await connectToDatabase();
    const account = await AccountModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (account) {
      return {
        id: account.id,
        email: account.email,
        name: account.name,
        createdAt: account.createdAt,
      };
    }
    return null;
  } catch (error) {
    console.error('Error updating account:', error);
    return null;
  }
}

export async function deleteAccount(id: string): Promise<boolean> {
  try {
    await connectToDatabase();
    const result = await AccountModel.findOneAndDelete({ id });
    return result != null;
  } catch (error) {
    console.error('Error deleting account:', error);
    return false;
  }
}
