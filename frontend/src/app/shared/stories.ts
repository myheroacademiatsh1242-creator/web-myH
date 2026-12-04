// The eight stories of the design, shown on the Tin tức page and in the Home carousel.
// shortcut: hard-coded; load them from the backend once someone needs to publish news.
const SLUGS = ['ket-noi-tri-thuc', 'gan-ket-cong-dong', 'cung-truong-thanh', 'cmc-telecom', 'ai-chip-nho', 'hoi-thao', 'giai-thuong', 'samsung-horion'];
const files = (i: number) => ({ slug: SLUGS[i], image: `img/pages/news-${i + 1}.jpg`, photo: `img/pages/story-${i + 1}.jpg` });

export const stories = [
  { tag: 'NỘI DUNG GỢI Ý', title: 'Kết nối tri thức với thực tiễn', text: 'Không gian gặp gỡ và trao đổi ý tưởng giữa cộng đồng học tập với những người làm nghề.' },
  { tag: 'NỘI DUNG GỢI Ý', title: 'Gắn kết cộng đồng học tập', text: 'Lan tỏa tinh thần chia sẻ và tạo thêm cơ hội kết nối giữa các thế hệ người học.' },
  { tag: 'NỘI DUNG GỢI Ý', title: 'Cùng học hỏi, cùng trưởng thành', text: 'Khám phá những hoạt động giúp người học rèn kỹ năng giao tiếp, hợp tác và chủ động tham gia.' },
  { tag: 'Sự kiện', title: 'Thảo luận hợp tác với CMC Telecom', text: 'Ngày 21/05/2026, Công ty Cổ phần Lục Giác đã có buổi thảo luận hợp tác quan trọng cùng CMC Telecom.' },
  { tag: 'Sự kiện', title: 'Công nghệ AI trong\nsản xuất chip nhớ', text: 'Trước tình trạng khan hiếm chip nhớ toàn cầu, Lục Giác tiên phong ứng dụng AI để tối ưu hóa hiệu suất.' },
  { tag: 'Sự kiện', title: 'Tinh thần đoàn kết tại Hội thao', text: 'Văn hóa doanh nghiệp không chỉ nằm ở những dòng code mà còn ở tinh thần đoàn kết.' },
  { tag: 'Sự kiện', title: 'Chúc mừng các đơn vị đã xuất sắc giành những giải thưởng cao quý', text: 'Những thành tích này là minh chứng cho tinh thần “làm hết sức, chơi hết mình”.' },
  { tag: 'Sự kiện', title: 'Lục Giác thảo luận với đối tác Samsung & Horion về phòng học', text: 'Chúng tôi bảo vệ giá trị doanh nghiệp để khách hàng an tâm tập trung.' },
].map((s, i) => ({ ...s, ...files(i) }));

// English wording of the same eight stories, in the same order.
export const storiesEn = [
  { tag: 'SUGGESTED CONTENT', title: 'Connecting knowledge with practice', text: 'A space where the learning community meets working professionals and exchanges ideas.' },
  { tag: 'SUGGESTED CONTENT', title: 'Bringing the learning community together', text: 'Spreading a spirit of sharing and creating more connections between generations of learners.' },
  { tag: 'SUGGESTED CONTENT', title: 'Learning and growing together', text: 'Discover activities that help learners build communication and teamwork skills and take part actively.' },
  { tag: 'Events', title: 'Partnership talks with CMC Telecom', text: 'On 21 May 2026, Luc Giac JSC held an important partnership discussion with CMC Telecom.' },
  { tag: 'Events', title: 'AI in memory\nchip manufacturing', text: 'Facing the global memory chip shortage, Luc Giac is a pioneer in applying AI to optimize performance.' },
  { tag: 'Events', title: 'A team spirit at the Sports Festival', text: 'Corporate culture lives not only in lines of code but also in a spirit of solidarity.' },
  { tag: 'Events', title: 'Congratulations to the units that won distinguished awards', text: 'These achievements prove our spirit of “giving everything at work and at play”.' },
  { tag: 'Events', title: 'Luc Giac talks classroom solutions with Samsung & Horion', text: 'We protect business value so customers can focus with confidence.' },
].map((s, i) => ({ ...s, ...files(i) }));
