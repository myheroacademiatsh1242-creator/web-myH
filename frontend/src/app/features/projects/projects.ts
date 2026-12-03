import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { leadForm, toLead } from '../../shared/lead-form';
import { Modal } from '../../shared/modal';

export const basePartners = [
  { code: 'SEC', group: 'Doanh nghiệp công nghệ', tag: 'CÔNG NGHỆ CAO', color: '#2563d9', bg: '#e4f1fd', name: 'Samsung Electronics', role: 'Đối tác nghiên cứu & Đào tạo kỹ sư nhúng bán dẫn', text: 'Phát triển trung tâm Samsung Innovation Campus (SIC) ngay tại MYH, tài trợ phòng thí nghiệm thực tế ảo và cấp học bổng kỹ thuật tài năng cho sinh viên xuất sắc.', program: 'Dự án SIC & Talent Pool' },
  { code: 'MSFT', group: 'Doanh nghiệp công nghệ', tag: 'ĐIỆN TOÁN ĐÁM MÂY', color: '#b45309', bg: '#fef3c7', name: 'Microsoft\nAzure Academy', role: 'Đối tác chuyển giao giáo trình AI & Cloud', text: 'Cung cấp hệ thống chứng chỉ chuẩn quốc tế Azure Certified, tài trợ tài nguyên đám mây Azure cho hơn 1.500 sinh viên phục vụ nghiên cứu Capstone Project.', program: 'Azure AI Student Track' },
  { code: 'FPT', group: 'Doanh nghiệp công nghệ', tag: 'TUYỂN DỤNG CHIẾN LƯỢC', color: '#9a4506', bg: '#ffedd5', name: 'FPT Software', role: "Chương trình liên kết 'Fast-Track Engineer'", text: 'Cam kết tuyển dụng trực tiếp 300+ sinh viên ngành Phần mềm và Khoa học dữ liệu mỗi năm, kết hợp đưa chuyên gia cấp cao tham gia thẩm định giáo trình.', program: 'Cam kết việc làm 100%' },
  { code: 'INTC', group: 'Doanh nghiệp công nghệ', tag: 'VI MẠCH & IOT', color: '#0e7490', bg: '#cffafe', name: 'Intel Products Vietnam', role: 'Tài trợ trang thiết bị & R&D phòng thực nghiệm', text: 'Hợp tác triển khai chương trình Intel Edge AI for Youth và phòng Lab đo kiểm tự động hóa cho sinh viên khối Kỹ thuật phần cứng.', program: 'Chương trình Edge AI Lab' },
  { code: 'ADBE', group: 'Doanh nghiệp công nghệ', tag: 'SÁNG TẠO SỐ', color: '#be123c', bg: '#ffe4e6', name: 'Adobe Creative Campus', role: 'Chuẩn hóa chương trình Thiết kế đồ họa & UI/UX', text: 'Cung cấp bản quyền Creative Cloud trọn gói cho sinh viên, đồng cấp chứng nhận chuyên gia quốc tế Adobe Certified Professional sau khi hoàn tất khoá học.', program: 'Digital Literacy Initiative' },
  { code: 'ORCL', group: 'Doanh nghiệp công nghệ', tag: 'CƠ SỞ DỮ LIỆU LỚN', color: '#b91c1c', bg: '#fee2e2', name: 'Oracle University', role: 'Đào tạo chuyên sâu Data Architect & Enterprise Java', text: 'Tích hợp hệ thống kiến trúc dữ liệu Oracle Cloud Infrastructure (OCI) vào chuyên ngành Hệ thống thông tin quản lý và phân tích nghiệp vụ.', program: 'Database Mastery Track' },
  { code: 'GOOG', group: 'Doanh nghiệp công nghệ', tag: 'BIG DATA & ML', color: '#047857', bg: '#d1fae5', name: 'Google Cloud Academic', role: 'Tài nguyên học thuật AI/ML và BigQuery', text: 'Cung cấp học bổng trị giá $100,000 credit cho dự án ươm tạo doanh nghiệp khởi nghiệp của sinh viên MYH thuộc lĩnh vực trí tuệ nhân tạo.', program: 'Google Cloud Ready Campus' },
  { code: 'UQ', group: 'Đại học quốc tế', tag: 'ĐẠI HỌC QUỐC TẾ', color: '#7e22ce', bg: '#f3e8ff', name: 'University of Queensland', role: 'Chuyển tiếp 2+2 & Trao đổi học thuật Australia', text: 'Chương trình song bằng cho sinh viên ngành Quản trị kinh doanh và Công nghệ thông tin, công nhận tín chỉ toàn phần với học bổng chuyển tiếp 30%.', program: 'Du học chuyển tiếp 2+2' },
  { code: 'NIC', group: 'Tổ chức chính phủ', tag: 'CƠ QUAN NHÀ NƯỚC', color: '#b45309', bg: '#fef3c7', name: 'Trung tâm Đổi mới sáng tạo (NIC)', role: 'Hỗ trợ chính sách ươm mầm khởi nghiệp số', text: 'Trực thuộc Bộ Kế hoạch và Đầu tư, hỗ trợ kết nối hệ sinh thái công nghệ, cấp không gian làm việc và quỹ đầu tư giai đoạn sớm cho đề tài xuất sắc tại MYH.', program: 'Đổi mới sáng tạo Quốc gia' },
];

@Component({
  selector: 'app-projects',
  imports: [RouterLink, Count, Modal],
  templateUrl: './projects.html',
})
export class Projects {
  protected readonly lead = leadForm();
  /** Named in the message the team receives. */
  protected readonly source: string = 'Dự án & Đối tác';
  protected readonly pickOne: string = 'Bạn chọn ít nhất một hình thức hợp tác.';
  protected readonly partner = signal<{ name: string; role: string; text: string; program: string } | null>(null);

  protected readonly groups = ['Tất cả', 'Doanh nghiệp công nghệ', 'Đại học quốc tế', 'Viện nghiên cứu', 'Tổ chức chính phủ'];
  protected readonly group = signal('Tất cả');
  protected readonly partners = basePartners;
  protected readonly shown = computed(() =>
    this.partners.filter((p) => this.group() === this.groups[0] || p.group === this.group()),
  );

  protected readonly scholarship = [
    ['200', 'Suất', 'Học bổng toàn phần'],
    ['100%', '', 'Cơ hội thực tập sớm'],
    ['6', 'Tháng', 'Mentorship 1-kèm-1'],
  ];
  protected readonly commitments = [
    'Giáo trình cập nhật mỗi 6 tháng dựa trên công nghệ thị trường thực tế',
    'Giảng dạy trực tiếp bởi Technical Architect và Lead Engineer của doanh nghiệp',
    'Ký hợp đồng lao động chính thức trước thời điểm tốt nghiệp đại học',
  ];
  protected readonly reviews = [
    { name: 'Ông Trần Khắc Hoàng', role: 'Giám đốc Công nghệ (CTO), FPT Global Solutions', text: 'Sinh viên tốt nghiệp MYH luôn nổi trội về tư duy phản biện, kỹ năng làm việc nhóm và khả năng thích nghi nhanh chóng với các công nghệ đám mây mới nhất. Chúng tôi luôn ưu tiên nguồn nhân lực chất lượng cao từ học viện.' },
    { name: 'Bà Katherine Nguyen', role: 'Head of Academic Relations, APAC Cloud Partner', text: 'Chương trình nghiên cứu phòng Lab AI tại MYH mang tính thực tiễn rất cao. Các bạn sinh viên năm 3 đã có thể đọc hiểu và ứng dụng trực tiếp các paper học thuật quốc tế vào phát triển nguyên mẫu sản phẩm thử nghiệm.' },
    { name: 'Ông Lê Minh Quân', role: 'Trưởng ban Tuyển dụng Nhân tài, Samsung R&D Center', text: 'Thái độ kỷ luật, tác phong giao tiếp quốc tế cùng nền tảng ngoại ngữ lưu loát là những ưu thế vượt trội giúp các bạn sinh viên MYH hòa nhập ngay tức thì vào các dự án đa quốc gia tại Singapore và Nhật Bản.' },
  ];
  protected readonly benefits = [
    ['Tiếp cận nguồn nhân lực tinh hoa', 'Tuyển dụng và thực tập sinh chọn lọc theo chuẩn đầu ra quốc tế.'],
    ['Chuyển giao công nghệ & R&D', 'Hợp tác nghiên cứu các đề tài công nghệ mũi nhọn cùng đội ngũ chuyên gia.'],
    ['Xây dựng thương hiệu nhà tuyển dụng', 'Tăng nhận diện thương hiệu với cộng đồng học sinh, sinh viên và phụ huynh.'],
  ];
  protected readonly forms = ['Tiếp nhận thực tập & Tuyển dụng', 'Tài trợ học bổng & Phòng Lab', 'Đặt hàng đào tạo theo nhu cầu', 'Nghiên cứu khoa học & Chuyển giao'];

  send(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    // HTML cannot require "at least one" of a checkbox group.
    if (!data.has('Hình thức')) {
      this.lead.sent.set(false);
      this.lead.status.set(this.pickOne);
      return;
    }
    this.lead.submit(form, toLead(data, this.source));
  }
}
