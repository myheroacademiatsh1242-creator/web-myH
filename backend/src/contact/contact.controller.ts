import { Body, Controller, Post, ValidationPipe } from '@nestjs/common';
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ContactDto } from './contact.dto';

@Controller('contact')
export class ContactController {
  // shortcut: local file, no rate limit; move to Supabase and add @nestjs/throttler before deploying.
  @Post()
  async create(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    dto: ContactDto,
  ) {
    const file = process.env.CONTACT_FILE ?? 'data/contacts.jsonl';
    await mkdir(dirname(file), { recursive: true });
    const row = { ...dto, createdAt: new Date().toISOString() };
    await appendFile(file, JSON.stringify(row) + '\n', 'utf8');
    return { ok: true };
  }
}
