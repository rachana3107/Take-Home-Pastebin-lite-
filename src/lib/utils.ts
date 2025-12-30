import { kv } from '@vercel/kv';
import { headers } from 'next/headers';
import { Paste } from './types';
import fs from 'fs/promises';

// File-based storage for local development
const STORAGE_FILE = './pastes.json';

async function loadStorage(): Promise<Map<string, string>> {
  try {
    const data = await fs.readFile(STORAGE_FILE, 'utf8');
    const obj = JSON.parse(data);
    return new Map(Object.entries(obj));
  } catch {
    return new Map();
  }
}

async function saveStorage(store: Map<string, string>): Promise<void> {
  const obj = Object.fromEntries(store);
  await fs.writeFile(STORAGE_FILE, JSON.stringify(obj, null, 2));
}

export async function getCurrentTime(): Promise<number> {
  const testMode = process.env.TEST_MODE === '1';
  if (testMode) {
    const headersList = await headers();
    const testNowMs = headersList.get('x-test-now-ms');
    if (testNowMs) {
      return parseInt(testNowMs, 10);
    }
  }
  return Date.now();
}

export async function isPasteExpired(paste: Paste): Promise<boolean> {
  const now = await getCurrentTime();
  if (paste.ttl_seconds) {
    const expiresAt = paste.created_at + paste.ttl_seconds * 1000;
    if (now >= expiresAt) {
      return true;
    }
  }
  if (paste.max_views && paste.views_count >= paste.max_views) {
    return true;
  }
  return false;
}

export async function getPaste(id: string): Promise<Paste | null> {
  try {
    const paste = await kv.get<Paste>(`paste:${id}`);
    return paste;
  } catch {
    // Fallback to file-based storage if KV fails
    const store = await loadStorage();
    const data = store.get(`paste:${id}`);
    return data ? JSON.parse(data) : null;
  }
}

export async function savePaste(paste: Paste): Promise<void> {
  try {
    await kv.set(`paste:${paste.id}`, paste);
  } catch {
    // Fallback to file-based storage if KV fails
    const store = await loadStorage();
    store.set(`paste:${paste.id}`, JSON.stringify(paste));
    await saveStorage(store);
  }
}

export async function incrementViews(id: string): Promise<void> {
  try {
    await kv.incr(`views:${id}`);
  } catch {
    // Fallback to file-based storage if KV fails
    const store = await loadStorage();
    const current = parseInt(store.get(`views:${id}`) || '0');
    store.set(`views:${id}`, (current + 1).toString());
    await saveStorage(store);
  }
  // Also update the paste's views_count
  const paste = await getPaste(id);
  if (paste) {
    paste.views_count += 1;
    await savePaste(paste);
  }
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function getBaseUrl(): string {
  // In production, use the deployed URL; locally, use localhost
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}
