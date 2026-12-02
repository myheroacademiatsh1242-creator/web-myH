import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Connect } from './connect';

/** English twin of Connect; same selector, so the Home page and /en/hop-tac share its styles. */
@Component({
  selector: 'app-connect',
  host: { lang: 'en' },
  imports: [RouterLink],
  templateUrl: './connect-en.html',
})
export class ConnectEn extends Connect {
  override readonly source = input('Kết nối hợp tác (EN)');
}
