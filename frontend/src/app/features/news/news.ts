import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { stories } from '../../shared/stories';

@Component({
  selector: 'app-news',
  imports: [RouterLink],
  templateUrl: './news.html',
})
export class News {
  protected readonly stories = stories;
}
