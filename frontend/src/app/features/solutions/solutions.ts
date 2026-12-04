import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { Icon } from '../../shared/icon';
import { leadForm, toLead } from '../../shared/lead-form';
import { Modal } from '../../shared/modal';

export const baseModules = [
  { title: 'Quản trị học tập số (LMS & E-learning)', text: 'Nền tảng học tập thông minh tự động hóa phân luồng nội dung, theo dõi tiến độ thời gian thực kết hợp trợ lý AI gợi ý lộ trình phù hợp năng lực từng học viên.', note: 'Chuẩn SCORM / xAPI', icon: 'book' as const, bg: '#e4f1fd', color: '#2563d9' },
  { title: 'Phòng thực hành ảo & Mô phỏng VR/AI', text: 'Môi trường giả lập 3D sống động phục vụ nghiên cứu kỹ thuật, y khoa và công nghệ. Tiết kiệm 70% chi phí xây dựng cơ sở vật chất vật lý rủi ro cao.', note: 'Đồ họa Unreal/Unity', icon: 'cube' as const, bg: '#fff7e6', color: '#b45309' },
  { title: 'Đào tạo tích hợp doanh nghiệp (WIL)', text: 'Cầu nối khép kín giữa giáo trình hàn lâm và bài toán thực tiễn. Đưa dự án thực tế từ mạng lưới đối tác doanh nghiệp vào chương trình tín chỉ chính quy.', note: 'Gắn kết việc làm ngay', icon: 'building' as const, bg: '#e6f9f0', color: '#047857' },
  { title: 'Đánh giá năng lực & Khảo thí chuẩn hóa', text: 'Bộ công cụ trắc nghiệm và đánh giá tự động dựa trên ma trận kỹ năng quốc tế. Ứng dụng AI chống gian lận, trích xuất báo cáo phân tích năng lực đa chiều.', note: 'Chuẩn khung tham chiếu', icon: 'shield' as const, bg: '#e4f1fd', color: '#2563d9' },
];

export const baseSteps = [
  { title: 'Khảo sát nhu cầu', text: 'Phân tích hiện trạng hạ tầng CNTT, năng lực đội ngũ giảng viên và mục tiêu chiến lược cụ thể của cơ sở giáo dục.', time: 'Thời gian: 1 - 2 tuần', color: '#2563d9', icon: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z' },
  { title: 'Tư vấn lộ trình', text: 'Thiết kế kiến trúc giải pháp chuyên biệt, hoạch định danh mục tính năng cốt lõi và lộ trình đầu tư ngân sách khả thi.', time: 'Thời gian: 1 tuần', color: '#8f4f06', icon: 'M22 11V3h-7v3H9V3H2v8h7V8h2v10h4v3h7v-8h-7v3h-2V8h2v3h7zM7 9H4V5h3v4zm10 6h3v4h-3v-4zm0-10h3v4h-3V5z' },
  { title: 'Triển khai & Tích hợp', text: 'Cấu hình hệ thống, số hóa học liệu, kiểm thử khả năng chịu tải và tích hợp đồng bộ dữ liệu vào hệ sinh thái quản lý.', time: 'Thời gian: 4 - 8 tuần', color: '#a94400', icon: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z' },
  { title: 'Chuyển giao & Hỗ trợ', text: 'Tập huấn kỹ năng vận hành chuyên sâu cho giảng viên, bàn giao tài liệu kỹ thuật và duy trì bảo trợ 24/7 lâu dài.', time: 'Đồng hành trọn đời', color: '#10244b', icon: 'M21 12.22C21 6.73 16.74 3 12 3c-4.69 0-9 3.65-9 9.28-.6.34-1 .98-1 1.72v2c0 1.1.9 2 2 2h1v-6.1c0-3.87 3.13-7 7-7s7 3.13 7 7V19h-8v2h8c1.1 0 2-.9 2-2v-1.22c.59-.31 1-.92 1-1.64v-2.3c0-.7-.41-1.31-1-1.62zM9 12a1 1 0 1 0 0 2 1 1 0 1 0 0-2zM15 12a1 1 0 1 0 0 2 1 1 0 1 0 0-2zM18 11.03C17.52 8.18 15.04 6 12.05 6c-3.03 0-6.29 2.51-6.03 6.45 2.47-1.01 4.33-3.21 4.86-5.89 1.31 2.63 4 4.44 7.12 4.47z' },
];

@Component({
  selector: 'app-solutions',
  imports: [RouterLink, Count, Icon, Modal],
  templateUrl: './solutions.html',
})
export class Solutions {
  protected readonly lead = leadForm();
  /** Named in the message the team receives. */
  protected readonly source: string = 'Giải pháp giáo dục';
  /** Index of the module whose details are open. */
  protected readonly detail = signal<number | null>(null);

  protected readonly modules = baseModules;
  protected readonly steps = baseSteps;
  protected readonly audiences = [
    { tag: 'HỌC THUẬT & ĐÀO TẠO', title: 'Trường Đại học - Cao đẳng', text: 'Chuyển đổi giảng đường truyền thống sang mô hình Blended Learning. Nâng cao xếp hạng đại học với hệ thống khảo thí minh bạch và số hóa dữ liệu đồ án tốt nghiệp.', points: ['Quản trị tập trung hàng chục nghìn sinh viên', 'Tích hợp tín chỉ chuẩn quốc tế', 'Hệ thống thư viện số liên kết mở'], link: 'Khám phá giải pháp cho Viện - Trường →', to: '/giai-phap/vien-truong' },
    { tag: 'TỔ CHỨC TƯ THỤC & K12', title: 'Tổ chức Giáo dục & Học viện', text: 'Tối ưu chi phí vận hành chi nhánh, số hóa toàn bộ lộ trình kiểm tra bài giảng, cung cấp cổng thông tin kết nối phụ huynh - học sinh - giáo viên theo thời gian thực.', points: ['Ứng dụng Gamification tạo hứng thú học tập', 'Quản lý tuyển sinh và chăm sóc học viên đa kênh', 'Kiểm soát đồng đều chất lượng giữa các chi nhánh'], link: 'Khám phá giải pháp cho Tổ chức →', to: '/giai-phap/to-chuc' },
    { tag: 'DOANH NGHIỆP & TẬP ĐOÀN', title: 'Trung tâm Đào tạo Doanh nghiệp', text: 'Chuẩn hóa quy trình Onboarding nhân sự mới, đào tạo nâng cao kỹ năng (Upskilling/Reskilling) với hệ thống Microlearning ngắn gọn, đo lường ROI năng suất thực tế.', points: ['Tích hợp khung năng lực chuyên môn từng phòng ban', 'Báo cáo tự động chỉ số hoàn thành khóa học', 'Bảo mật dữ liệu tài liệu nội bộ tuyệt đối'], link: 'Khám phá giải pháp Doanh nghiệp →', to: '/giai-phap/doanh-nghiep' },
  ];
  protected readonly needs = ['Hệ thống LMS & E-learning', 'Phòng thực hành ảo VR/AI', 'Đào tạo chuẩn doanh nghiệp (WIL)', 'Hệ thống khảo thí chuẩn hóa'];

  send(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    this.lead.submit(form, toLead(new FormData(form), this.source));
  }
}
