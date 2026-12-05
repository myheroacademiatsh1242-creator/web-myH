import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { leadForm, toLead } from '../../shared/lead-form';

export const basePartners = [
  { code: 'SEC', url: 'https://news.samsung.com/vn/tag/samsung-innovation-campus', group: 'Doanh nghiệp công nghệ', tag: 'NHÂN TÀI CÔNG NGHỆ', color: '#2563d9', bg: '#e4f1fd', name: 'Samsung Electronics', role: 'Chương trình đào tạo nhân tài công nghệ Samsung Innovation Campus', text: 'Samsung Innovation Campus là chương trình đào tạo nhân tài công nghệ của Samsung dành cho sinh viên và người trẻ, kèm các sự kiện như SIC Tech Day. MYH giúp sinh viên theo dõi chương trình và chuẩn bị hồ sơ tham gia.', program: 'Samsung Innovation Campus' },
  { code: 'MSFT', url: 'https://learn.microsoft.com/vi-vn/azure/education-hub/about-azure-for-students', group: 'Doanh nghiệp công nghệ', tag: 'ĐIỆN TOÁN ĐÁM MÂY', color: '#b45309', bg: '#fef3c7', name: 'Microsoft\nAzure', role: 'Chương trình Azure for Students cho sinh viên', text: 'Azure for Students tặng sinh viên 100 USD tín dụng Azure trong một năm, không cần thẻ tín dụng, kèm quyền dùng miễn phí một số dịch vụ như máy ảo và Azure SQL Database. MYH hướng dẫn sinh viên đăng ký bằng email của trường để thực hành Cloud.', program: 'Azure for Students' },
  { code: 'FPT', url: 'https://daihoc.fpt.edu.vn/en/hm/fpt-software-early-career/', group: 'Doanh nghiệp công nghệ', tag: 'KHỞI ĐẦU SỰ NGHIỆP', color: '#9a4506', bg: '#ffedd5', name: 'FPT Software', role: 'Chương trình Early Career của FPT Software', text: 'Early Career mở các vị trí Junior Fresher, OJT và thực tập cho sinh viên, người mới ra trường ngành công nghệ, làm dự án thực tế cho đối tác toàn cầu cùng chuyên gia kèm cặp. MYH giúp sinh viên chuẩn bị hồ sơ và kỹ năng để ứng tuyển.', program: 'FPT Software Early Career' },
  { code: 'INTC', url: 'https://www.intel.com/content/www/us/en/corporate/certification-training.html', group: 'Doanh nghiệp công nghệ', tag: 'AI & VI MẠCH', color: '#0e7490', bg: '#cffafe', name: 'Intel', role: 'Khoá học và chứng chỉ AI, Edge AI, FPGA của Intel', text: 'Intel mở các khoá AI tự học miễn phí kèm chứng chỉ, cùng đào tạo cho nhà phát triển về edge AI, oneAPI và FPGA, dành cho đối tác, sinh viên và cộng đồng. MYH gợi ý lộ trình học phù hợp cho sinh viên khối kỹ thuật.', program: 'Intel Training & Certification' },
  { code: 'ADBE', url: 'https://www.adobe.com/content/dam/cc/uk/education/higher-education/Creative-Campus-brochure.pdf', group: 'Doanh nghiệp công nghệ', tag: 'SÁNG TẠO SỐ', color: '#be123c', bg: '#ffe4e6', name: 'Adobe Creative Campus', role: 'Chương trình Adobe Creative Campus cho trường đại học', text: 'Adobe Creative Campus giúp trường đại học đưa Creative Cloud vào giảng dạy để sinh viên rèn kỹ năng sáng tạo số trong thiết kế, video, UX. MYH định hướng sinh viên làm quen và dùng bộ công cụ này trong học tập.', program: 'Adobe Creative Campus' },
  { code: 'ORCL', url: 'https://www.oracle.com/education/training/', group: 'Doanh nghiệp công nghệ', tag: 'CLOUD & DỮ LIỆU', color: '#b91c1c', bg: '#fee2e2', name: 'Oracle University', role: 'Đào tạo và chứng chỉ Oracle Cloud, AI, Database', text: 'Oracle University có khoá Foundations miễn phí và chứng chỉ về Oracle Cloud Infrastructure, Fusion Applications và AI, cùng học liệu Java, MySQL, Oracle Database theo gói học tập. MYH hướng dẫn sinh viên chọn lộ trình và luyện thi chứng chỉ.', program: 'Oracle Training & Certification' },
  { code: 'GOOG', url: 'https://cloud.google.com/edu/students', group: 'Doanh nghiệp công nghệ', tag: 'CLOUD & AI', color: '#047857', bg: '#d1fae5', name: 'Google Cloud for Education', role: 'Chương trình học Google Cloud dành cho sinh viên', text: 'Sinh viên nhận 200 credit Google Skills miễn phí (hạn một năm) để làm lab thực hành, lấy skill badge, theo học Google Cloud Certificates và tham gia Skills Arcade. MYH hướng dẫn sinh viên đăng ký và xây lộ trình học.', program: 'Google Skills cho sinh viên' },
  { code: 'UQ', url: 'https://my.uq.edu.au/information-and-services/student-support/orientation/bel/international-undergraduate-students', group: 'Đại học quốc tế', tag: 'ĐẠI HỌC QUỐC TẾ', color: '#7e22ce', bg: '#f3e8ff', name: 'University of Queensland', role: 'Định hướng nhập học cho sinh viên quốc tế tại UQ', text: 'UQ hướng dẫn sinh viên quốc tế bậc đại học khoa Kinh doanh, Kinh tế & Luật cách ghi danh học phần, theo kế hoạch học tập, dự buổi giới thiệu và học tiếng Anh học thuật. MYH giúp sinh viên muốn du học Úc nắm các bước này trước khi nhập học.', program: 'Orientation sinh viên quốc tế' },
  { code: 'NIC', url: 'https://vnic.nic.gov.vn/', group: 'Tổ chức chính phủ', tag: 'CƠ QUAN NHÀ NƯỚC', color: '#b45309', bg: '#fef3c7', name: 'Trung tâm Đổi mới sáng tạo Quốc gia (NIC)', role: 'Hỗ trợ đổi mới sáng tạo và khởi nghiệp quốc gia', text: 'Trực thuộc Bộ Tài chính, NIC vận hành Quỹ Đổi mới sáng tạo Quốc gia, tổ hợp ươm tạo Hoà Lạc và các chương trình ươm tạo, tăng tốc cho startup. MYH giúp sinh viên có ý tưởng tìm hiểu các chương trình này.', program: 'Ươm tạo & tăng tốc NIC' },
];

@Component({
  selector: 'app-projects',
  imports: [RouterLink, Count],
  templateUrl: './projects.html',
})
export class Projects {
  protected readonly lead = leadForm();
  /** Named in the message the team receives. */
  protected readonly source: string = 'Dự án & Đối tác';
  protected readonly pickOne: string = 'Bạn chọn ít nhất một hình thức hợp tác.';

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
