import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { stories } from '../../shared/stories';

@Component({
  selector: 'app-events',
  imports: [RouterLink],
  templateUrl: './events.html',
})
export class Events {
  protected readonly categories = ['Tất cả', 'Tin tức', 'Sự kiện', 'Tuyển sinh', 'Hoạt động sinh viên'];
  protected readonly category = signal('Sự kiện');
  protected readonly shown = computed(() =>
    stories.filter((s) => this.category() === 'Tất cả' || s.tag === this.category()),
  );
}
