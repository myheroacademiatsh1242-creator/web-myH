import { HttpClient } from '@angular/common/http';
import { inject, signal } from '@angular/core';

/** Sending state shared by every form that posts to /api/contact. Call from a component field. */
export function leadForm() {
  const http = inject(HttpClient);
  const status = signal('');
  const sent = signal(false);
  const sending = signal(false);

  function submit(form: HTMLFormElement, body: object) {
    sending.set(true);
    sent.set(false);
    status.set('');
    http.post('/api/contact', body).subscribe({
      next: () => {
        form.reset();
        sending.set(false);
        sent.set(true);
        status.set('Đã gửi thông tin. Cảm ơn bạn!');
      },
      // Keep what the visitor typed so they can retry.
      error: (e: { status: number }) => {
        sending.set(false);
        status.set(
          e.status === 400
            ? 'Thông tin chưa hợp lệ, bạn kiểm tra lại các ô.'
            : 'Gửi không thành công, bạn thử lại sau.',
        );
      },
    });
  }

  return { status, sent, sending, submit };
}

/** The API takes name, phone, email and message; every other field is folded into the message. */
export function toLead(data: FormData, source: string) {
  const text = (key: string) => String(data.get(key) ?? '');
  const extra = [...new Set(data.keys())]
    .filter((key) => !['name', 'phone', 'email'].includes(key))
    .map((key) => [key, data.getAll(key).filter(Boolean).join(', ')])
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`);
  return {
    name: text('name'),
    phone: text('phone'),
    email: text('email'),
    message: [`Nguồn: ${source}`, ...extra].join('\n'),
  };
}
