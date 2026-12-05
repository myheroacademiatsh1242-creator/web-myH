import { Routes } from '@angular/router';

const topic = () => import('./features/topic/topic').then((m) => m.TopicPage);
const eventDetail = () => import('./features/detail/detail').then((m) => m.EventDetail);
const caseDetail = () => import('./features/detail/detail').then((m) => m.CaseDetail);
const projectDetail = () => import('./features/detail/detail').then((m) => m.ProjectDetail);
const audience = () => import('./features/audience/audience').then((m) => m.AudiencePage);

// Every Vietnamese page has an English twin at the same path under /en; the language switch relies on that.
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home').then((m) => m.Home), title: 'myH Corporation - Trang chủ' },
  { path: 'gioi-thieu', loadComponent: () => import('./features/about/about').then((m) => m.About), title: 'Giới thiệu về myH' },
  { path: 'linh-vuc', loadComponent: () => import('./features/fields/fields').then((m) => m.Fields), title: 'Lĩnh vực hoạt động - myH' },
  { path: 'giai-phap', loadComponent: () => import('./features/solutions/solutions').then((m) => m.Solutions), title: 'Giải pháp giáo dục - myH' },
  { path: 'du-an', loadComponent: () => import('./features/projects/projects').then((m) => m.Projects), title: 'Dự án & Đối tác - myH' },
  { path: 'tin-tuc', loadComponent: () => import('./features/news/news').then((m) => m.News), title: 'Tin tức & Sự kiện - myH' },
  { path: 'lien-he', loadComponent: () => import('./features/contact/contact').then((m) => m.Contact), title: 'Liên hệ với MYH' },
  { path: 'su-kien', loadComponent: () => import('./features/events/events').then((m) => m.Events), title: 'Sự kiện - myH' },
  { path: 'hop-tac', loadComponent: () => import('./shared/connect').then((m) => m.Connect), title: 'Kết nối hợp tác - myH' },
  { path: 'chat-luong', loadComponent: topic, title: 'Chất lượng hàng đầu - myH' },
  { path: 'doi-ngu', loadComponent: topic, title: 'Đội ngũ giảng dạy - myH' },
  { path: 'moi-truong', loadComponent: topic, title: 'Môi trường học tập - myH' },
  { path: 'ket-noi-doanh-nghiep', loadComponent: topic, title: 'Kết nối doanh nghiệp - myH' },
  { path: 'tam-nhin', loadComponent: topic, title: 'Tầm nhìn - myH' },
  { path: 'su-menh', loadComponent: topic, title: 'Sứ mệnh - myH' },
  { path: 'gia-tri-cot-loi', loadComponent: topic, title: 'Giá trị cốt lõi - myH' },
  { path: 'giai-phap/vien-truong', loadComponent: audience, title: 'Giải pháp cho Viện và Trường - myH' },
  { path: 'giai-phap/to-chuc', loadComponent: audience, title: 'Giải pháp cho Tổ chức - myH' },
  { path: 'giai-phap/doanh-nghiep', loadComponent: audience, title: 'Giải pháp cho Doanh nghiệp - myH' },
  { path: 'du-an/phong-lab-ai', loadComponent: () => import('./features/projects/ai-lab').then((m) => m.AiLab), title: 'Phòng Lab AI Thế Hệ Mới - myH' },
  { path: 'du-an/:slug', loadComponent: projectDetail, title: 'Dự án - myH' },
  { path: 'su-kien/:slug', loadComponent: eventDetail, title: 'Sự kiện - myH' },
  { path: 'linh-vuc/:slug', loadComponent: caseDetail, title: 'Dự án tiêu biểu - myH' },

  { path: 'en', loadComponent: () => import('./features/home/home-en').then((m) => m.HomeEn), title: 'myH Corporation - Home' },
  { path: 'en/gioi-thieu', loadComponent: () => import('./features/about/about-en').then((m) => m.AboutEn), title: 'About myH' },
  { path: 'en/linh-vuc', loadComponent: () => import('./features/fields/fields-en').then((m) => m.FieldsEn), title: 'Areas of activity - myH' },
  { path: 'en/giai-phap', loadComponent: () => import('./features/solutions/solutions-en').then((m) => m.SolutionsEn), title: 'Education Solutions - myH' },
  { path: 'en/du-an', loadComponent: () => import('./features/projects/projects-en').then((m) => m.ProjectsEn), title: 'Projects & Partners - myH' },
  { path: 'en/tin-tuc', loadComponent: () => import('./features/news/news-en').then((m) => m.NewsEn), title: 'News & Events - myH' },
  { path: 'en/lien-he', loadComponent: () => import('./features/contact/contact-en').then((m) => m.ContactEn), title: 'Contact MYH' },
  { path: 'en/su-kien', loadComponent: () => import('./features/events/events-en').then((m) => m.EventsEn), title: 'Events - myH' },
  { path: 'en/hop-tac', loadComponent: () => import('./shared/connect-en').then((m) => m.ConnectEn), title: 'Partner with us - myH' },
  { path: 'en/chat-luong', loadComponent: topic, title: 'Leading quality - myH' },
  { path: 'en/doi-ngu', loadComponent: topic, title: 'Teaching staff - myH' },
  { path: 'en/moi-truong', loadComponent: topic, title: 'Learning environment - myH' },
  { path: 'en/ket-noi-doanh-nghiep', loadComponent: topic, title: 'Business connections - myH' },
  { path: 'en/tam-nhin', loadComponent: topic, title: 'Vision - myH' },
  { path: 'en/su-menh', loadComponent: topic, title: 'Mission - myH' },
  { path: 'en/gia-tri-cot-loi', loadComponent: topic, title: 'Core values - myH' },
  { path: 'en/giai-phap/vien-truong', loadComponent: audience, title: 'Solutions for institutes and schools - myH' },
  { path: 'en/giai-phap/to-chuc', loadComponent: audience, title: 'Solutions for organizations - myH' },
  { path: 'en/giai-phap/doanh-nghiep', loadComponent: audience, title: 'Solutions for businesses - myH' },
  { path: 'en/du-an/phong-lab-ai', loadComponent: () => import('./features/projects/ai-lab').then((m) => m.AiLab), title: 'Next-Generation AI Lab - myH' },
  { path: 'en/du-an/:slug', loadComponent: projectDetail, title: 'Projects - myH' },
  { path: 'en/su-kien/:slug', loadComponent: eventDetail, title: 'Events - myH' },
  { path: 'en/linh-vuc/:slug', loadComponent: caseDetail, title: 'Featured project - myH' },
  { path: '**', redirectTo: '' },
];
