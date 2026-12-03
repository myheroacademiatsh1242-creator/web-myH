import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Connect } from '../../shared/connect';
import { Modal } from '../../shared/modal';
import { stories } from '../../shared/stories';
import { Orbit } from './orbit';

export const baseHighlights = [
  { link: '/chat-luong', title: 'Chất lượng hàng đầu', text: 'Kiểm định chuẩn quốc tế', color: '#1d5fd6', bg: '#dbeafe', icon: 'M12 3l2.5 2h3.5v3.5L21 12l-3 3.5V19h-3.500L12 21l-2.500-2H6v-3.500L3 12l3-3.500V5h3.500zM8.500 12l2.500 2.500 4.500-5' },
  { link: '/doi-ngu', title: 'Đội ngũ chuyên gia', text: 'Giảng viên giàu kinh nghiệm', color: '#b45309', bg: '#fef3c7', icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.500a4 4 0 0 1 0 7.500M18 14.500a7 7 0 0 1 4 6.500' },
  { link: '/moi-truong', title: 'Môi trường hiện đại', text: 'Cơ sở vật chất tiện nghi', color: '#047857', bg: '#d1fae5', icon: 'M5 21V3h14v18M3 21h18M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-5h4v5' },
  { link: '/ket-noi-doanh-nghiep', title: 'Kết nối doanh nghiệp', text: 'Cam kết việc làm đầu ra', color: '#7e22ce', bg: '#f3e8ff', icon: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18M12 12v3' },
];

export const basePills = [
  { label: 'Hạ tầng', text: 'Đánh giá máy chủ, hệ thống mạng và khả năng đáp ứng tải hiện tại.', x: 716, y: 702, w: 118, line: 'M834 721 863 754', end: [863, 754] },
  { label: 'Thiết bị', text: 'Kiểm tra tình trạng, hiệu suất và khả năng tương thích của thiết bị.', x: 1029, y: 702, w: 124, line: 'M1029 721 987 754', end: [987, 754] },
  { label: 'Khả năng mở rộng', text: 'Xem xét khả năng tăng công suất và triển khai thêm tại chi nhánh.', x: 594, y: 838, w: 164, line: 'M758 857 801 862', end: [801, 862] },
  { label: 'Kết nối', text: 'Rà soát chất lượng kết nối và khả năng tích hợp giữa các hệ thống.', x: 1089, y: 838, w: 146, line: 'M1089 857 1049 862', end: [1049, 862] },
  { label: 'Vận hành', text: 'Đánh giá quy trình giám sát, bảo trì và xử lý sự cố.', x: 701, y: 975, w: 124, line: 'M825 994 863 969', end: [863, 969] },
  { label: 'An toàn', text: 'Xem xét phân quyền, sao lưu và bảo vệ dữ liệu.', x: 1035, y: 975, w: 132, line: 'M1035 994 987 969', end: [987, 969] },
];

@Component({
  selector: 'app-home',
  imports: [RouterLink, Orbit, Connect, Modal],
  templateUrl: './home.html',
})
export class Home {
  protected readonly slides = [
    'Cùng myH mở rộng tiềm năng, lan tỏa giá trị',
    'Diện mạo mới, khát vọng mới',
    'Growing together, achieving together 2026',
    '2027: Vững bước tiên phong, khát vọng vươn tầm',
  ];
  protected readonly slide = signal(0);
  protected readonly paused = signal(false);

  // Photos of the opening scene, left to right, top to bottom.
  protected readonly tiles = [
    'img/pages/solution-hero.jpg', 'img/wall/laptop.jpg', 'img/about/story-1.jpg', 'img/wall/phong-van.jpg',
    'img/wall/lop-hoc.jpg', 'img/pages/news-1.jpg', 'img/wall/tap-the.jpg', 'img/wall/bo-nhiem.jpg',
  ];

  protected readonly partners = [
    ['fpt', 'FPT'], ['samsung', 'Samsung'], ['microsoft', 'Microsoft'], ['viettel', 'Viettel'],
    ['cellphones', 'CellphoneS'], ['vnpt', 'VNPT'], ['dss', 'DSS Digital Smart Systems'],
  ].map(([file, name]) => ({ image: `img/partners/${file}.png`, name }));

  protected readonly stories = stories;
  protected readonly story = signal(0);
  /** Which way the news slides in: 1 from the right, -1 from the left. */
  protected readonly direction = signal(1);
  protected readonly criterion = signal<{ label: string; text: string } | null>(null);

  protected readonly highlights = baseHighlights;

  protected readonly steps = [
    {
      title: 'KHỞI ĐẦU THÔNG MINH',
      lead: 'Bắt đầu bằng việc hiểu đúng bài toán trước khi lựa chọn công nghệ.',
      items: ['Tìm hiểu nhu cầu và mục tiêu thực tế', 'Khảo sát, đánh giá hiện trạng hệ thống', 'Tư vấn giải pháp phù hợp với quy mô và ngân sách', 'Xác định phạm vi và kế hoạch triển khai'],
    },
    {
      title: 'KIẾN TẠO GIÁ TRỊ',
      lead: 'Biến phương án công nghệ thành một hệ thống có thể vận hành thực tế.',
      items: ['Cung cấp thiết bị và giải pháp công nghệ', 'Thi công, lắp đặt và tích hợp hệ thống', 'Cấu hình, kiểm thử và tối ưu', 'Bàn giao, hướng dẫn và đưa vào vận hành'],
    },
    {
      title: 'TĂNG TỐC PHÁT TRIỂN',
      lead: 'myH tiếp tục đồng hành khi nhu cầu doanh nghiệp thay đổi sau bàn giao.',
      items: ['Giám sát, bảo trì và hỗ trợ kỹ thuật', 'Đánh giá hiệu suất và tối ưu hệ thống', 'Nâng cấp hạ tầng theo nhu cầu phát triển', 'Mở rộng giải pháp cho chi nhánh, địa điểm mới'],
    },
  ];

  protected readonly levels = ['Sẵn sàng mở rộng', 'Tối ưu', 'Đáp ứng', 'Cơ bản'];
  protected readonly level = signal(4);
  protected readonly still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  protected readonly pills = basePills;

  protected readonly categories = ['Tất cả', 'Văn phòng số', 'Hạ tầng số', 'Chuyển đổi số', 'Phần mềm', 'Công nghệ giáo dục'];
  protected readonly category = signal('Tất cả');
  // shortcut: cards without `text` have their wording baked into the picture; give each one `text` when its real photo arrives.
  protected readonly projects = [
    { category: 'Chuyển đổi số', title: 'Chuyển đổi số và ứng dụng AI', text: 'Ứng dụng công nghệ để số hóa quy trình và nâng cao hiệu quả vận hành.' },
    { category: 'Hạ tầng số', title: 'Hệ thống camera an ninh' },
    { category: 'Công nghệ giáo dục', title: 'Đồng hành cùng Ngày hội sinh viên VHU' },
    { category: 'Văn phòng số', title: 'Giải pháp văn phòng số' },
    { category: 'Phần mềm', title: 'Nền tảng thương mại điện tử' },
    { category: 'Chuyển đổi số', title: 'Giải pháp giải trí số' },
  ].map((p, i) => ({ ...p, image: `img/home/project-${i + 1}.jpg`, big: i === 0, baked: false }));
  protected readonly shownProjects = computed(() =>
    this.projects.filter((p) => this.category() === this.categories[0] || p.category === this.category()),
  );

  // As in the design: each level moves the white dots one stop out from the hexagon to the labels.
  protected dotShift({ line, end }: (typeof basePills)[number]) {
    const [x, y] = line.slice(1).split(' ').map(Number); // the label end of "M834 721 863 754"
    const t = [0.2, 0.4, 0.6, 0.85][this.level() - 1];
    return `${(x - end[0]) * t}px ${(y - end[1]) * t}px`;
  }

  constructor() {
    const slider = setInterval(() => {
      if (!this.still && !this.paused()) this.move(1);
    }, 5000);
    // The rating scale climbs 01 to 04 and starts over, at the pace of the design.
    const scale = setInterval(() => {
      if (!this.still) this.level.update((l) => (l % 4) + 1);
    }, 900);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(slider);
      clearInterval(scale);
    });
  }

  protected turnStory(step: number) {
    this.direction.set(step);
    this.story.update((i) => (i + step + stories.length) % stories.length);
  }

  protected showStory(i: number) {
    this.direction.set(i < this.story() ? -1 : 1);
    this.story.set(i);
  }

  protected move(step: number) {
    this.slide.update((i) => (i + step + this.slides.length) % this.slides.length);
  }
}
