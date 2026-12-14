import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  Ip,
  Logger,
  Post,
  ServiceUnavailableException,
  ValidationPipe,
} from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ContactDto } from './contact.dto';

@Controller('contact')
export class ContactController {
  private readonly log = new Logger(ContactController.name);

  @Post()
  async create(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    dto: ContactDto,
    @Headers('x-forwarded-for') forwarded: string | undefined,
    @Ip() ip: string,
  ) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (url && key) {
      // Vercel overwrites x-forwarded-for, so a visitor cannot forge it there.
      await this.save(url, key, dto, forwarded?.split(',')[0].trim() || ip);
    } else if (process.env.VERCEL) {
      // No disk to keep it on: fail loudly rather than lose the message.
      this.log.error('SUPABASE_URL / SUPABASE_SECRET_KEY are not set');
      throw new ServiceUnavailableException();
    } else {
      // Development: a local file, no rate limit.
      const file = process.env.CONTACT_FILE ?? 'data/contacts.jsonl';
      await mkdir(dirname(file), { recursive: true });
      const row = { ...dto, createdAt: new Date().toISOString() };
      await appendFile(file, JSON.stringify(row) + '\n', 'utf8');
    }
    return { ok: true };
  }

  /** For the daily check (.github/workflows/ci.yml): proves the form can save, without writing a row. */
  @Get('health')
  async health() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) {
      if (process.env.VERCEL)
        throw new ServiceUnavailableException('Supabase not configured');
      return { ok: true, store: 'file' };
    }
    try {
      // A real read, so it also counts as activity and keeps a free project from pausing.
      const res = await fetch(`${url}/rest/v1/contacts?select=id&limit=1`, {
        headers: { apikey: key },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}`);
    } catch (error) {
      this.log.error(String(error));
      throw new ServiceUnavailableException('Supabase unreachable');
    }
    return { ok: true, store: 'supabase' };
  }

  /** Stores the message through submit_contact (backend/supabase.sql), which also applies the rate limit. */
  private async save(url: string, key: string, dto: ContactDto, ip: string) {
    let saved: unknown;
    try {
      const res = await fetch(`${url}/rest/v1/rpc/submit_contact`, {
        method: 'POST',
        headers: { apikey: key, 'content-type': 'application/json' },
        body: JSON.stringify({
          p_name: dto.name,
          p_phone: dto.phone,
          p_email: dto.email ?? null,
          p_message: dto.message,
          // Only a keyed hash of the address is stored.
          p_ip_hash: createHmac('sha256', key).update(ip).digest('hex'),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}`);
      saved = await res.json();
    } catch (error) {
      this.log.error(String(error));
      throw new ServiceUnavailableException();
    }
    if (saved !== true) throw new HttpException('Too many requests', 429);
  }
}
