import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';

export const baseValues = [
  { link: '/tam-nhin', title: 'Tầm nhìn', color: '#12376b', bg: '#eef5fd', icon: 'M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', text: 'Hướng tới một cộng đồng học tập chủ động, cởi mở và sẵn sàng trước thay đổi.' },
  { link: '/su-menh', title: 'Sứ mệnh', color: '#e0a21c', bg: '#fff9e8', icon: 'M13 2 4 14h7l-1 8 9-12h-7z', text: 'Đồng hành để mỗi người có cơ hội xây dựng kiến thức, rèn kỹ năng và phát triển tiềm năng.' },
  { link: '/gia-tri-cot-loi', title: 'Giá trị cốt lõi', color: '#047857', bg: '#fff', icon: 'M4 9h16v11H4zM4 14h16M8 9V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3', text: 'Chính trực trong hành động, sáng tạo trong tư duy, hợp tác và không ngừng học hỏi.' },
];

@Component({
  selector: 'app-about',
  imports: [RouterLink, Count],
  templateUrl: './about.html',
})
export class About {
  protected readonly story = [
    'Ngày 13/10/2015, myH được thành lập với mục tiêu giúp doanh nghiệp kết nối các hệ thống công nghệ và nâng cao hiệu quả vận hành.',
    'Trong quá trình phát triển, myH nhận thấy nhiều doanh nghiệp đã đầu tư vào thiết bị, phần mềm và hạ tầng nhưng các hệ thống vẫn vận hành riêng lẻ. Doanh nghiệp cần một giải pháp tổng thể, phù hợp với nhu cầu vận hành và kế hoạch phát triển lâu dài.',
    'Từ nền tảng thiết bị, hệ thống mạng và máy chủ, myH từng bước mở rộng sang phần mềm, nền tảng quản trị, chuyển đổi số và công nghệ giáo dục. Các giải pháp đều xuất phát từ nhu cầu thực tế và hướng đến khả năng ứng dụng đồng bộ.',
    'Hơn một thập kỷ qua, myH tiếp tục mở rộng năng lực và hoàn thiện hệ sinh thái giải pháp. Đội ngũ tìm hiểu nhu cầu trước khi tư vấn, lựa chọn phương án phù hợp và đồng hành cùng khách hàng trong suốt quá trình vận hành.',
    'myH đánh giá giá trị của công nghệ qua những cải thiện cụ thể mà giải pháp mang lại cho khách hàng.',
  ];

  protected readonly numbers = [
    { value: '10+', title: 'Năm kinh nghiệm', text: 'Đồng hành cùng doanh nghiệp trong ứng dụng và chuyển đổi công nghệ.' },
    { value: '200+', title: 'Doanh nghiệp và đối tác', text: 'Tư vấn và triển khai giải pháp phù hợp với đặc thù từng doanh nghiệp.' },
    { value: '99,9%', title: 'Cam kết độ sẵn sàng hạ tầng', text: 'Hướng đến duy trì hệ thống ổn định và vận hành liên tục.' },
    { value: '24/7', title: 'Kỹ sư hỗ trợ chuyên trách', text: 'Tiếp nhận, hỗ trợ và xử lý các vấn đề phát sinh trong quá trình vận hành.' },
  ];

  // "Nội dung đề xuất" is shown in the design as a note that this copy is still a draft.
  protected readonly values = baseValues;
}
