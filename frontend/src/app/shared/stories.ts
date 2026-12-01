// The eight stories of the design, shown on the Tin tức page and in the Home carousel.
// shortcut: hard-coded; load them from the backend once someone needs to publish news.
export const stories = [
  { tag: 'NỘI DUNG GỢI Ý', title: 'Kết nối tri thức với thực tiễn', text: 'Không gian gặp gỡ và trao đổi ý tưởng giữa cộng đồng học tập với những người làm nghề.' },
  { tag: 'NỘI DUNG GỢI Ý', title: 'Gắn kết cộng đồng học tập', text: 'Lan tỏa tinh thần chia sẻ và tạo thêm cơ hội kết nối giữa các thế hệ người học.' },
  { tag: 'NỘI DUNG GỢI Ý', title: 'Cùng học hỏi, cùng trưởng thành', text: 'Khám phá những hoạt động giúp người học rèn kỹ năng giao tiếp, hợp tác và chủ động tham gia.' },
  { tag: 'Sự kiện', title: 'Thảo luận hợp tác với CMC Telecom', text: 'Ngày 21/05/2026, Công ty Cổ phần Lục Giác đã có buổi thảo luận hợp tác quan trọng cùng CMC Telecom.' },
  { tag: 'Sự kiện', title: 'Công nghệ AI trong\nsản xuất chip nhớ', text: 'Trước tình trạng khan hiếm chip nhớ toàn cầu, Lục Giác tiên phong ứng dụng AI để tối ưu hóa hiệu suất.' },
  { tag: 'Sự kiện', title: 'Tinh thần đoàn kết tại Hội thao', text: 'Văn hóa doanh nghiệp không chỉ nằm ở những dòng code mà còn ở tinh thần đoàn kết.' },
  { tag: 'Sự kiện', title: 'Chúc mừng các đơn vị đã xuất sắc giành những giải thưởng cao quý', text: 'Những thành tích này là minh chứng cho tinh thần “làm hết sức, chơi hết mình”.' },
  { tag: 'Sự kiện', title: 'Lục Giác thảo luận với đối tác Samsung & Horion về phòng học', text: 'Chúng tôi bảo vệ giá trị doanh nghiệp để khách hàng an tâm tập trung.' },
].map((s, i) => ({ ...s, image: `img/pages/news-${i + 1}.jpg` }));
