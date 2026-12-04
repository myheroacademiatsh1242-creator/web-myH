import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';

@Component({
  selector: 'app-fields',
  imports: [RouterLink, Icon, Modal],
  templateUrl: './fields.html',
})
export class Fields {
  /** Index of the project shown in the preview. */
  protected readonly preview = signal<number | null>(null);
  protected readonly majors = [
    ['CNTT & Phần mềm', 'Kỹ thuật & AI'],
    ['Quản trị kinh doanh', 'Quốc tế & MarTech'],
    ['Thiết kế đồ họa', 'UI/UX & 3D Game'],
    ['Kỹ thuật công nghệ', 'IoT & Điện tử'],
  ];
  protected readonly labs = [
    ['AI Lab:', 'Xử lý dữ liệu lớn & mô hình ngôn ngữ tiếng Việt'],
    ['Robotics & Automation:', 'Cánh tay robot công nghiệp & AGV'],
    ['Công nghệ số:', 'Blockchain trong chứng chỉ học thuật & bảo mật'],
  ];
  protected readonly solutions = [
    ['Hệ sinh thái EdTech LMS/ERP', 'Cơ sở đào tạo'],
    ['Tự động hóa quy trình nghiệp vụ', 'Doanh nghiệp'],
  ];
  protected readonly exchange = [
    ['35+', 'Đại học đối tác toàn cầu'],
    ['100%', 'Học phần chuẩn hóa ECTS'],
    ['800+', 'Lượt sinh viên trao đổi/năm'],
  ];
  protected readonly metrics = [
    { icon: 'book' as const, ring: 82, value: '50+', title: 'Chương trình đào tạo chuyên sâu', text: 'Từ cử nhân chính quy, văn bằng 2, cao học đến các chứng chỉ kỹ năng mũi nhọn đạt kiểm định chất lượng quốc tế AUN-QA.' },
    { icon: 'handshake' as const, ring: 92, value: '100+', title: 'Đối tác chiến lược toàn cầu', text: 'Hợp tác mật thiết với các tập đoàn công nghệ Fortune 500, ngân hàng thương mại và viện hàn lâm uy tín trong và ngoài nước.' },
    { icon: 'rocket' as const, ring: 60, value: '30+', title: 'Đề tài ứng dụng thực tiễn', text: 'Chuyển giao công nghệ trực tiếp vào sản xuất công nghiệp, y tế số, logistics thông minh và nông nghiệp công nghệ cao.' },
  ];
  protected readonly projects = [
    { tag: 'Nghiên cứu & AI Lab', image: 'img/home/program-5.jpg', partner: 'Hợp tác Bộ Khoa học & Công nghệ', title: 'Nền tảng Thị giác máy tính nhận diện sản phẩm công nghiệp AI-Vision', text: 'Ứng dụng mô hình deep learning siêu nhẹ để phát hiện khuyết tật dây chuyền chế tạo vi mạch với độ chính xác đạt 99.4%, giảm thiểu 40% chi phí kiểm tra chất lượng thủ công.', state: 'Đã thương mại hóa', color: '#047857' },
    { tag: 'Chuyển đổi số', image: 'img/home/program-1.jpg', partner: 'Hệ thống giáo dục Đại học', title: 'Smart Campus 4.0: Số hóa hệ sinh thái học tập và đào tạo trực tuyến', text: 'Tích hợp nền tảng quản trị người học LMS thích ứng cùng trợ lý ảo sinh viên MYH-Bot, phục vụ trên 35.000 sinh viên tại 3 cụm cơ sở đại học liên kết.', state: 'Vận hành ổn định', color: '#2563d9' },
    { tag: 'Liên kết quốc tế', image: 'img/home/program-4.jpg', partner: 'MYH & University of Technology Sydney', title: 'Chương trình Cử nhân Khoa học Máy tính Song bằng Toàn cầu', text: 'Chuyển tiếp giai đoạn 2 năm tại Melbourne/Sydney, cam kết 100% học viên hoàn thành đồ án tốt nghiệp cùng các kỹ sư cao cấp tại doanh nghiệp đối tác.', state: 'Đang tuyển sinh khóa VI', color: '#b45309' },
  ];
  protected readonly promises = [
    ['Phản hồi 24h', 'Đội ngũ chuyên viên tư vấn tiếp nhận tức thì'],
    ['Cam kết bảo mật', 'Ký kết thỏa thuận NDA bảo vệ dữ liệu dự án'],
    ['Đồng kiến tạo giá trị', 'Lợi ích song phương bền vững lâu dài'],
  ];
}
