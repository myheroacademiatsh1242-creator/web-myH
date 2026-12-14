import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Contact (e2e)', () => {
  let app: INestApplication<App>;
  const dir = mkdtempSync(join(tmpdir(), 'contact-'));
  const file = join(dir, 'contacts.jsonl');
  const valid = {
    name: ' Nguyễn Văn A ',
    phone: '0912 345 678',
    email: '',
    message: 'Xin tư vấn',
  };

  beforeAll(async () => {
    process.env.CONTACT_FILE = file;
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it.each([
    { ...valid, name: '   ' },
    { ...valid, phone: 'abc' },
    { ...valid, email: 'sai-email' },
    { ...valid, message: 'x'.repeat(2001) },
    {},
  ])('rejects invalid input %#', async (body) => {
    await request(app.getHttpServer()).post('/contact').send(body).expect(400);
    expect(existsSync(file)).toBe(false);
  });

  it('saves a valid message, trimmed, without unknown fields', async () => {
    await request(app.getHttpServer())
      .post('/contact')
      .send({ ...valid, admin: true })
      .expect(201);
    const row = JSON.parse(readFileSync(file, 'utf8')) as object;
    expect(row).toEqual({
      name: 'Nguyễn Văn A',
      phone: '0912 345 678',
      message: 'Xin tư vấn',
      createdAt: expect.any(String) as string,
    });
  });

  describe('with Supabase', () => {
    const answer = (status: number, body: unknown) =>
      jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(new Response(JSON.stringify(body), { status }));
    const send = () =>
      request(app.getHttpServer())
        .post('/contact')
        .set('x-forwarded-for', '203.0.113.7')
        .send(valid);

    beforeEach(() => {
      process.env.SUPABASE_URL = 'https://x.supabase.co';
      process.env.SUPABASE_SECRET_KEY = 'sb_secret_test';
      rmSync(file, { force: true });
    });

    afterEach(() => {
      delete process.env.SUPABASE_URL;
      delete process.env.SUPABASE_SECRET_KEY;
      delete process.env.VERCEL;
      jest.restoreAllMocks();
    });

    it('stores through the RPC, never the raw address or the local file', async () => {
      const spy = answer(200, true);
      await send().expect(201);
      const [url, init] = spy.mock.calls[0] as [string, RequestInit];
      expect(url).toBe('https://x.supabase.co/rest/v1/rpc/submit_contact');
      expect(init.headers).toMatchObject({ apikey: 'sb_secret_test' });
      expect(init.body).not.toContain('203.0.113.7');
      expect(existsSync(file)).toBe(false);
    });

    it('answers 429 when the database refuses', async () => {
      answer(200, false);
      await send().expect(429);
    });

    it('does not report success when Supabase fails', async () => {
      answer(500, { message: 'boom' });
      await send().expect(503);
    });

    it('health reads the table and fails loudly when Supabase is down', async () => {
      const spy = answer(200, []);
      await request(app.getHttpServer()).get('/contact/health').expect(200);
      const [url, init] = spy.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(
        'https://x.supabase.co/rest/v1/contacts?select=id&limit=1',
      );
      expect(init.headers).toMatchObject({ apikey: 'sb_secret_test' });
      answer(401, { message: 'bad key' });
      await request(app.getHttpServer()).get('/contact/health').expect(503);
      delete process.env.SUPABASE_URL;
      process.env.VERCEL = '1';
      await request(app.getHttpServer()).get('/contact/health').expect(503);
    });

    it('does not report success on Vercel without configuration', async () => {
      delete process.env.SUPABASE_URL;
      process.env.VERCEL = '1';
      await send().expect(503);
      expect(existsSync(file)).toBe(false);
    });
  });
});
