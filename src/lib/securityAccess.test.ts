// Integration tests exercise the actual deployed database roles, inside rolled-back transactions.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import postgres from 'postgres';

const url = process.env.SUPABASE_DB_URL;
if (!url) throw new Error('Security integration tests require the database connection');
const sql = postgres(url, { max: 1, prepare: false });
let owner: string;
let other: string;

beforeAll(async () => {
  const users = await sql`select id from auth.users order by created_at limit 2`;
  if (users.length < 2) throw new Error('Two existing identities are needed for isolation tests');
  owner = users[0].id;
  other = users[1].id;
});
afterAll(() => sql.end());

async function transaction(run: (connection: postgres.ReservedSql) => Promise<void>) {
  const connection = await sql.reserve();
  await connection`begin`;
  try { await run(connection); }
  finally { await connection`rollback`; connection.release(); }
}

async function role(connection: postgres.ReservedSql, user?: string) {
  await connection`reset role`;
  await connection`select set_config('request.jwt.claims', ${JSON.stringify(user ? { sub: user, role: 'authenticated' } : { role: 'anon' })}, true)`;
  if (user) await connection`set local role authenticated`;
  else await connection`set local role anon`;
}

async function rejected(connection: postgres.ReservedSql, run: () => Promise<unknown>) {
  await connection`savepoint denied_action`;
  let code: string | undefined;
  try { await run(); } catch (error) { code = (error as { code?: string }).code; }
  await connection`rollback to savepoint denied_action`;
  expect(code).toBe('42501');
}

describe('blocking database access protections', () => {
  it('document records require the signed-in owner, not a supplied alternative owner', () => transaction(async c => {
    await role(c);
    await rejected(c, () => c`insert into public.document_generations(document_type,user_id) values('security-test',${owner})`);
    await role(c, owner);
    await c`insert into public.document_generations(document_type,user_id) values('security-test',${owner})`;
    await rejected(c, () => c`insert into public.document_generations(document_type,user_id) values('security-test',${other})`);
  }));

  it('admin profiles are not publicly readable', () => transaction(async c => {
    await role(c);
    await rejected(c, () => c`select * from public.admin_profiles`);
    await c`reset role`;
    const admins = await c`select user_id from public.user_roles where role='admin' limit 1`;
    expect(admins.length).toBe(1);
    await role(c, admins[0].user_id);
    await c`select * from public.admin_profiles`;
  }));

  it('chat sessions reject guests and forged owners and isolate reads and writes', () => transaction(async c => {
    await role(c);
    await rejected(c, () => c`insert into public.chat_sessions(user_id,title) values(${owner},'security-test')`);
    await role(c, owner);
    const [session] = await c`insert into public.chat_sessions(user_id,title) values(${owner},'security-test') returning id,user_id`;
    expect(session.user_id).toBe(owner);
    await rejected(c, () => c`insert into public.chat_sessions(user_id,title) values(${other},'forged')`);
    await role(c, other);
    expect(await c`select id from public.chat_sessions where id=${session.id}`).toHaveLength(0);
    expect(await c`update public.chat_sessions set title='tampered' where id=${session.id} returning id`).toHaveLength(0);
    expect(await c`delete from public.chat_sessions where id=${session.id} returning id`).toHaveLength(0);
  }));

  it('chat messages can only be added to and read from an owned conversation', () => transaction(async c => {
    const [session] = await c`insert into public.chat_sessions(user_id,title) values(${owner},'security-test') returning id`;
    await role(c, owner);
    await c`insert into public.chat_messages(session_id,role,content) values(${session.id},'user','Private test')`;
    expect(await c`select content from public.chat_messages where session_id=${session.id}`).toHaveLength(1);
    await role(c, other);
    await rejected(c, () => c`insert into public.chat_messages(session_id,role,content) values(${session.id},'user','forged')`);
    expect(await c`select content from public.chat_messages where session_id=${session.id}`).toHaveLength(0);
  }));

  it('public inquiries require an active matching website; only its owner can manage the lead', () => transaction(async c => {
    const [lawyer] = await c`select id from public.lawyers where user_id=${owner} limit 1`;
    // Temporary fixture, rolled back: do not mutate a seed lawyer.
    const [testLawyer] = await c`insert into public.lawyers(name,city,state,specializations,experience_years,consultation_fee,is_verified,is_active,user_id) values('Security Transaction Fixture','Pune','Maharashtra',ARRAY['Civil'],1,500,true,true,${owner}) returning id`;
    const slug = 'security-' + crypto.randomUUID();
    const [profile] = await c`insert into public.lawyer_profiles(lawyer_id,slug,subdomain_status) values(${testLawyer.id},${slug},'active') returning id`;
    const id = crypto.randomUUID();
    await role(c);
    await c`insert into public.subdomain_inquiries(id,lawyer_profile_id,lawyer_id,slug,visitor_name,visitor_phone,inquiry_text) values(${id},${profile.id},${testLawyer.id},${slug},'Security visitor','9000000000','Test inquiry')`;
    await rejected(c, () => c`select * from public.subdomain_inquiries where id=${id}`);
    await rejected(c, () => c`update public.subdomain_inquiries set is_read=true where id=${id}`);
    await rejected(c, () => c`insert into public.subdomain_inquiries(lawyer_profile_id,lawyer_id,slug,visitor_name,visitor_phone,inquiry_text) values(${profile.id},${testLawyer.id},'wrong-slug','Security visitor','9000000000','Test inquiry')`);
    await role(c, other);
    expect(await c`select id from public.subdomain_inquiries where id=${id}`).toHaveLength(0);
    expect(await c`update public.subdomain_inquiries set is_read=true where id=${id} returning id`).toHaveLength(0);
    await role(c, owner);
    expect(await c`update public.subdomain_inquiries set is_read=true,status='contacted' where id=${id} returning id`).toHaveLength(1);
    await rejected(c, () => c`update public.subdomain_inquiries set lawyer_id=${lawyer?.id ?? testLawyer.id} where id=${id}`);
    await rejected(c, () => c`update public.subdomain_inquiries set email_status='sent' where id=${id}`);
    await c`reset role`;
    expect(await c`select id from public.lawyer_leads where lawyer_id=${testLawyer.id} and requester_name='Security visitor'`).toHaveLength(1);
    await c`update public.lawyer_profiles set subdomain_status='pending_verification' where id=${profile.id}`;
    await role(c);
    await rejected(c, () => c`insert into public.subdomain_inquiries(lawyer_profile_id,lawyer_id,slug,visitor_name,visitor_phone,inquiry_text) values(${profile.id},${testLawyer.id},${slug},'Security visitor','9000000000','Test inquiry')`);
  }));
});