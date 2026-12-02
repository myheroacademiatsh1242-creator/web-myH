import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { storiesEn } from '../../shared/stories';
import { News } from './news';

@Component({
  selector: 'app-news',
  host: { lang: 'en' },
  imports: [RouterLink],
  templateUrl: './news-en.html',
})
export class NewsEn extends News {
  protected override readonly stories = storiesEn;
}
