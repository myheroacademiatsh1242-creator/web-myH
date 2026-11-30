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
});
