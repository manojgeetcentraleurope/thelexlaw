// Run with SECURITY_TEST_SESSION_FILE pointing to a managed, secret session file.
// Uses real API authorization; never logs the session or keeps test chats.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
const apiUrl = import.meta.env.VITE_SUPABASE_URL;
const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

let token: string;
let owner: string;
beforeAll(() => {
  const file = process.env.SECURITY_TEST_SESSION_FILE;
  if (!file) throw new Error('Mint a managed test session and set SECURITY_TEST_SESSION_FILE');
  const minted = JSON.parse(readFileSync(file, 'utf8'));
  token = minted.session.access_token;
  owner = minted.session.user.id;
});

async function request(table: string, method = 'GET', body?: unknown, signedIn = false) {
  const response = await fetch(`${apiUrl}/rest/v1/${table}`, {
    method,
    headers: { apikey: apiKey, Authorization: `Bearer ${signedIn ? token : apiKey}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}

describe('blocking database access protections', () => {
  it('document records reject anonymous and forged-owner submissions', async () => {
    expect((await request('document_generations', 'POST', { document_type: 'security-test', user_id: owner })).status).toBe(401);
    expect((await request('document_generations', 'POST', { document_type: 'security-test', user_id: crypto.randomUUID() }, true)).status).toBe(403);
  });
  it('admin profiles are not publicly readable or readable by a non-admin lawyer', async () => {
    expect((await request('admin_profiles')).status).toBe(401);
    expect((await request('admin_profiles', 'GET', undefined, true)).data).toEqual([]);
  });
  it('chat sessions reject anonymous and forged-owner writes; real owners can persist and delete', async () => {
    expect((await request('chat_sessions', 'POST', { title: 'security-test', user_id: owner })).status).toBe(401);
    expect((await request('chat_sessions', 'POST', { title: 'security-test', user_id: crypto.randomUUID() }, true)).status).toBe(403);
    const created = await request('chat_sessions', 'POST', { title: 'Security regression temporary chat', user_id: owner }, true);
    expect(created.status).toBe(201);
    const id = created.data?.[0]?.id;
    if (!id) throw new Error('No owned session created');
    try {
      expect(created.data[0].user_id).toBe(owner);
      expect((await request(`chat_sessions?id=eq.${id}`)).status).toBe(401);
      expect((await request(`chat_sessions?id=eq.${id}`, 'GET', undefined, true)).data).toHaveLength(1);
    } finally {
      expect((await request(`chat_sessions?id=eq.${id}`, 'DELETE', undefined, true)).status).toBe(200);
    }
  });
  it('chat messages reject anonymous and unrelated-session writes; owned messages read back', async () => {
    expect((await request('chat_messages', 'POST', { session_id: crypto.randomUUID(), role: 'user', content: 'test' })).status).toBe(401);
    expect((await request('chat_messages', 'POST', { session_id: crypto.randomUUID(), role: 'user', content: 'test' }, true)).status).toBe(403);
    const created = await request('chat_sessions', 'POST', { title: 'Security regression message fixture', user_id: owner }, true);
    const id = created.data?.[0]?.id;
    if (!id) throw new Error('No owned session created');
    try {
      expect((await request('chat_messages', 'POST', { session_id: id, role: 'user', content: 'Private security regression question' }, true)).status).toBe(201);
      const messages = await request(`chat_messages?session_id=eq.${id}`, 'GET', undefined, true);
      expect(messages.data[0].content).toBe('Private security regression question');
      expect((await request(`chat_messages?session_id=eq.${id}`)).status).toBe(401);
    } finally {
      await request(`chat_sessions?id=eq.${id}`, 'DELETE', undefined, true);
    }
  });
  it('inquiries deny public reads/updates, forged website submissions and delivery-field tampering', async () => {
    expect((await request('subdomain_inquiries')).status).toBe(401);
    expect((await request('subdomain_inquiries?id=eq.' + crypto.randomUUID(), 'PATCH', { is_read: true })).status).toBe(401);
    const inquiry = { lawyer_profile_id: crypto.randomUUID(), lawyer_id: crypto.randomUUID(), slug: 'nonexistent-security-test', visitor_name: 'Test', visitor_phone: '9000000000', inquiry_text: 'Invalid website fixture' };
    expect((await request('subdomain_inquiries', 'POST', inquiry)).status).toBe(401);
    expect((await request('subdomain_inquiries', 'POST', { ...inquiry, email_status: 'sent' })).status).toBe(401);
    expect((await request('subdomain_inquiries?id=eq.' + crypto.randomUUID(), 'PATCH', { email_status: 'sent' }, true)).status).toBe(403);
  });
});