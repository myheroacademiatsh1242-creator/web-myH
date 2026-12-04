import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

// Figma: "MYH-AILab · Chi tiết dự án · Laptop". The picture is the project card's own, so the two stay the same.
const VI = {
  back: 'Quay lại Dự án & Đối tác', crumb: 'DỰ ÁN / NGHIÊN CỨU & ĐÀO TẠO', title: 'Phòng Lab AI Thế Hệ Mới',
  lead: 'Đề xuất không gian thực hành AI cho sinh viên, tập trung vào thị giác máy tính, mô hình ngôn ngữ lớn và bài toán ứng dụng.',
  tags: ['Hạ tầng GPU', 'Thực hành AI', 'Nghiên cứu ứng dụng'],
  alt: 'Hai người bắt tay trong phòng học thông minh có màn hình tương tác',
  practice: 'Sinh viên có thể thực hành gì?',
  topics: [
    ['Thị giác máy tính', 'Xây dựng và đánh giá mô hình nhận diện đối tượng trên ảnh hoặc video. Ví dụ thực hành là đếm phương tiện trong dữ liệu giao thông mẫu.'],
    ['Mô hình ngôn ngữ lớn (LLM)', 'Thử nghiệm tóm tắt tài liệu và hỏi đáp trên bộ dữ liệu mẫu, sau đó kiểm tra độ chính xác của câu trả lời.'],
    ['Hạ tầng tính toán', 'Tìm hiểu cách GPU tăng tốc huấn luyện và suy luận. NVIDIA Hopper là kiến trúc được đề cập trong đề xuất trên bản thiết kế.'],
  ],
  info: 'Thông tin đề xuất',
  facts: [['2025–2028', 'Giai đoạn ghi trong bản thiết kế'], ['25 tỷ đồng', 'Vốn đầu tư được nêu trong bản thiết kế']],
  goals: '1.200+ sinh viên/năm · 14+ bằng sáng chế',
  note: 'Chỉ tiêu đề xuất. Chưa tìm thấy nguồn công khai xác nhận tiến độ, ngân sách hoặc kết quả của dự án.',
  doc: 'Xem tài liệu NVIDIA Hopper',
};

const EN: typeof VI = {
  back: 'Back to Projects & Partners', crumb: 'PROJECTS / RESEARCH & TRAINING', title: 'Next-Generation AI Lab',
  lead: 'A proposed AI practice space for students, focused on computer vision, large language models and applied problems.',
  tags: ['GPU infrastructure', 'AI practice', 'Applied research'],
  alt: 'Two people shaking hands in a smart classroom with an interactive screen',
  practice: 'What can students practise?',
  topics: [
    ['Computer vision', 'Build and evaluate models that detect objects in images or video. A sample exercise is counting vehicles in example traffic data.'],
    ['Large language models (LLM)', 'Try document summarisation and question answering on a sample dataset, then check how accurate the answers are.'],
    ['Computing infrastructure', 'Learn how GPUs speed up training and inference. NVIDIA Hopper is the architecture named in the proposal in the design.'],
  ],
  info: 'Proposal details',
  facts: [['2025–2028', 'Period stated in the design'], ['VND 25 billion', 'Investment stated in the design']],
  goals: '1,200+ students a year · 14+ patents',
  note: 'Proposed targets. No public source has been found confirming the progress, budget or results of the project.',
  doc: 'Read about NVIDIA Hopper',
};

@Component({
  selector: 'app-ai-lab',
  host: { class: 'app-detail', '[attr.lang]': "en ? 'en' : null" },
  imports: [RouterLink],
  templateUrl: './ai-lab.html',
})
export class AiLab {
  protected readonly en = inject(ActivatedRoute).snapshot.routeConfig!.path!.startsWith('en/');
  protected readonly t = this.en ? EN : VI;
}
