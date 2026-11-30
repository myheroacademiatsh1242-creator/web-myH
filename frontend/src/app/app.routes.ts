import { Routes } from '@angular/router';

const topic = () => import('./features/topic/topic').then((m) => m.TopicPage);

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home').then((m) => m.Home), title: 'MYH Academy - Trang chủ' },
  { path: 'gioi-thieu', loadComponent: () => import('./features/about/about').then((m) => m.About), title: 'Giới thiệu về myH' },
  { path: 'linh-vuc', loadComponent: () => import('./features/fields/fields').then((m) => m.Fields), title: 'Lĩnh vực hoạt động - myH' },
  { path: 'giai-phap', loadComponent: () => import('./features/solutions/solutions').then((m) => m.Solutions), title: 'Giải pháp giáo dục - myH' },
  { path: 'du-an', loadComponent: () => import('./features/projects/projects').then((m) => m.Projects), title: 'Dự án & Đối tác - myH' },
  { path: 'tin-tuc', loadComponent: () => import('./features/news/news').then((m) => m.News), title: 'Tin tức & Sự kiện - myH' },
  { path: 'lien-he', loadComponent: () => import('./features/contact/contact').then((m) => m.Contact), title: 'Liên hệ với MYH' },
  { path: 'su-kien', loadComponent: () => import('./features/events/events').then((m) => m.Events), title: 'Sự kiện - myH' },
  { path: 'hop-tac', loadComponent: () => import('./shared/connect').then((m) => m.Connect), title: 'Kết nối hợp tác - myH' },
  { path: 'en/linh-vuc', loadComponent: () => import('./features/fields/fields-en').then((m) => m.FieldsEn), title: 'Areas of activity - myH' },
  { path: 'chat-luong', loadComponent: topic, title: 'Chất lượng hàng đầu - myH' },
  { path: 'doi-ngu', loadComponent: topic, title: 'Đội ngũ giảng dạy - myH' },
  { path: 'moi-truong', loadComponent: topic, title: 'Môi trường học tập - myH' },
  { path: 'ket-noi-doanh-nghiep', loadComponent: topic, title: 'Kết nối doanh nghiệp - myH' },
  { path: 'tam-nhin', loadComponent: topic, title: 'Tầm nhìn - myH' },
  { path: 'su-menh', loadComponent: topic, title: 'Sứ mệnh - myH' },
  { path: 'gia-tri-cot-loi', loadComponent: topic, title: 'Giá trị cốt lõi - myH' },
  { path: '**', redirectTo: '' },
];
