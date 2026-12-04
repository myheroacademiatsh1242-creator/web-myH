/** The seven sub-pages of the design share one layout; only this content differs. */
export interface Topic {
  path: string;
  title: string;
  note?: string;
  eyebrow: string;
  lead: string;
  text: string;
  image: string;
  alt: string;
  cardsTitle: string;
  cards: { title: string; text: string; image?: string }[];
  stepsTitle: string;
  steps: string[];
  ask: { title?: string; text?: string; label: string; link: string; fragment?: string };
}

const draft = 'NỘI DUNG ĐỀ XUẤT · ẢNH MINH HỌA';
const form = { link: '/lien-he', fragment: 'form' };
const partner = { link: '/hop-tac' };

export const topics: Topic[] = [
  {
    path: 'chat-luong',
    title: 'Chất lượng hàng đầu',
    note: draft,
    eyebrow: 'CHẤT LƯỢNG ĐÀO TẠO',
    lead: 'Học để hiểu sâu. Thực hành để làm được.',
    text: 'Lấy năng lực người học làm trung tâm, kết nối kiến thức nền tảng với trải nghiệm thực hành và phản hồi trong suốt quá trình học.',
    image: 'img/topics/chat-luong.jpg',
    alt: 'Lễ khai giảng: nhận giấy chứng nhận đạt chuẩn kiểm định chất lượng chương trình đào tạo',
    cardsTitle: 'Chất lượng bắt đầu từ trải nghiệm học',
    cards: [
      { title: 'Kiến thức có định hướng', text: 'Nội dung học được tổ chức theo mục tiêu rõ ràng, giúp người học biết mình đang học gì và vận dụng như thế nào.' },
      { title: 'Thực hành gắn với tình huống', text: 'Bài tập, dự án nhóm và sản phẩm cá nhân tạo cơ hội thử nghiệm, nhìn lại và cải thiện kỹ năng.' },
      { title: 'Phản hồi để tiến bộ', text: 'Tiêu chí đánh giá dễ hiểu và phản hồi cụ thể giúp người học nhận diện điểm mạnh, chủ động khắc phục hạn chế.' },
    ],
    stepsTitle: 'Hành trình cải tiến liên tục',
    steps: ['Xác định mục tiêu học tập', 'Thiết kế hoạt động thực hành', 'Lắng nghe phản hồi người học', 'Điều chỉnh nội dung và cách dạy'],
    ask: { label: 'Tìm chương trình phù hợp', ...form },
  },
  {
    path: 'doi-ngu',
    title: 'Đội ngũ giảng dạy',
    note: draft,
    eyebrow: 'NGƯỜI ĐỒNG HÀNH',
    lead: 'Truyền kiến thức, khơi mở tiềm năng',
    text: 'Định hướng xây dựng đội ngũ kết hợp chuyên môn, phương pháp sư phạm và trải nghiệm thực tiễn để đồng hành cùng người học.',
    image: 'img/topics/doi-ngu.jpg',
    alt: 'Sinh viên chăm chú nghe giảng trong phòng học',
    cardsTitle: 'Những góc nhìn bổ trợ cho nhau',
    cards: [
      { title: 'Giảng viên chuyên môn', text: 'Giúp người học xây nền tảng, hiểu bản chất vấn đề và hình thành tư duy giải quyết bài toán.' },
      { title: 'Chuyên gia thực hành', text: 'Chia sẻ tình huống nghề nghiệp, cách làm việc và những yêu cầu thực tế của từng lĩnh vực.' },
      { title: 'Cố vấn học tập', text: 'Lắng nghe mục tiêu cá nhân, gợi ý phương pháp học và hỗ trợ xây dựng kế hoạch phù hợp.' },
    ],
    stepsTitle: 'Đồng hành trong từng chặng học',
    steps: ['Giải đáp kiến thức và bài tập', 'Góp ý dự án và sản phẩm học tập', 'Gợi mở lộ trình phát triển nghề nghiệp'],
    ask: { label: 'Nhận tư vấn lộ trình học', ...form },
  },
  {
    path: 'moi-truong',
    title: 'Môi trường học tập',
    note: draft,
    eyebrow: 'KHÔNG GIAN PHÁT TRIỂN',
    lead: 'Một môi trường để học hỏi và kết nối',
    text: 'Không gian học tập cởi mở, khuyến khích trao đổi, thực hành và phát triển những ý tưởng mới cùng cộng đồng.',
    image: 'img/topics/moi-truong.jpg',
    alt: 'Nhóm sinh viên trò chuyện trước tòa nhà học',
    cardsTitle: 'Khám phá không gian học tập',
    cards: [
      { title: 'Phòng thực hành công nghệ', text: 'Không gian trải nghiệm các bài tập lập trình, dữ liệu và dự án công nghệ theo nhóm.', image: 'img/topics/moi-truong-1.jpg' },
      { title: 'Thư viện và tự học', text: 'Một góc yên tĩnh để đọc, nghiên cứu tài liệu và duy trì thói quen học tập chủ động.', image: 'img/topics/moi-truong-2.jpg' },
      { title: 'Không gian sáng tạo', text: 'Nơi cùng nhau phát triển ý tưởng, phác thảo giải pháp và trao đổi về sản phẩm thiết kế.', image: 'img/topics/moi-truong-3.jpg' },
    ],
    stepsTitle: 'Học tập không chỉ trong giảng đường',
    steps: ['Thảo luận cùng bạn học', 'Tham gia hoạt động cộng đồng', 'Chia sẻ ý tưởng và cùng thực hiện dự án'],
    ask: { label: 'Đăng ký tìm hiểu môi trường học', ...form },
  },
  {
    path: 'ket-noi-doanh-nghiep',
    title: 'Kết nối doanh nghiệp',
    note: draft,
    eyebrow: 'HỌC TẬP GẮN VỚI NGHỀ NGHIỆP',
    lead: 'Kết nối hôm nay, mở lối ngày mai',
    text: 'Đề xuất những hoạt động kết nối người học với môi trường làm việc để hiểu nghề, rèn kỹ năng và chuẩn bị cho bước chuyển tiếp.',
    image: 'img/topics/ket-noi.jpg',
    alt: 'Đội ngũ myH tại lễ triển khai kế hoạch hoạt động năm',
    cardsTitle: 'Những điểm chạm với nghề nghiệp',
    cards: [
      { title: 'Gặp gỡ người trong nghề', text: 'Lắng nghe chia sẻ về công việc, văn hóa doanh nghiệp và những kỹ năng cần chuẩn bị.' },
      { title: 'Trải nghiệm bài toán thực tế', text: 'Thử sức với tình huống chuyên môn, xây dựng sản phẩm và trình bày phương án giải quyết.' },
      { title: 'Chuẩn bị hành trang ứng tuyển', text: 'Hoàn thiện hồ sơ, giới thiệu năng lực và luyện cách trao đổi về kinh nghiệm học tập.' },
    ],
    stepsTitle: 'Lộ trình kết nối đề xuất',
    steps: ['Khám phá lĩnh vực và mục tiêu nghề nghiệp', 'Chuẩn bị kỹ năng, hồ sơ và sản phẩm cá nhân', 'Tìm hiểu hoạt động phù hợp với nhu cầu'],
    ask: { label: 'Trao đổi nhu cầu hợp tác', ...partner },
  },
  {
    path: 'tam-nhin',
    title: 'Tầm nhìn',
    eyebrow: 'ĐỊNH HƯỚNG TƯƠNG LAI',
    lead: 'Kiến tạo một cộng đồng học tập không ngừng',
    text: 'Hướng tới môi trường giáo dục nơi tri thức, công nghệ và tinh thần chủ động giúp mỗi người tự tin phát triển trên hành trình riêng.',
    image: 'img/topics/tam-nhin.jpg',
    alt: 'Tập thể xếp thành chữ myH trên bãi cỏ, nhìn từ trên cao',
    cardsTitle: 'Ba hướng phát triển',
    cards: [
      { title: 'Học tập mở và linh hoạt', text: 'Mở rộng cách tiếp cận kiến thức, tôn trọng sự khác biệt về xuất phát điểm và mục tiêu học tập.' },
      { title: 'Công nghệ phục vụ con người', text: 'Ứng dụng công nghệ để hỗ trợ học tập, tăng khả năng tiếp cận và tạo thêm thời gian cho tương tác có ý nghĩa.' },
      { title: 'Kết nối tạo giá trị', text: 'Thúc đẩy trao đổi giữa người học, người dạy và cộng đồng để tri thức được vận dụng trong đời sống.' },
    ],
    stepsTitle: 'Tương lai bắt đầu từ việc học hôm nay',
    steps: ['Nuôi dưỡng sự tò mò', 'Rèn tư duy độc lập', 'Sẵn sàng học hỏi trước thay đổi'],
    ask: { label: 'Khám phá MYH', link: '/gioi-thieu' },
  },
  {
    path: 'su-menh',
    title: 'Sứ mệnh',
    eyebrow: 'LÝ DO CHÚNG TÔI ĐỒNG HÀNH',
    lead: 'Kết nối nguồn lực, thúc đẩy chuyển đổi số',
    text: 'Kết nối sức mạnh công nghệ, tri thức và nguồn lực để kiến tạo những giải pháp đột phá, đồng hành cùng doanh nghiệp và tổ chức trên hành trình chuyển đổi, tối ưu vận hành và phát triển bền vững, góp phần mở ra những cơ hội mới và thúc đẩy sự tiến bộ của cộng đồng trong kỷ nguyên số.',
    image: 'img/topics/su-menh.jpg',
    alt: 'Hoạt động tập thể ngoài trời của myH',
    cardsTitle: 'Giá trị mang lại cho doanh nghiệp và tổ chức',
    cards: [
      { title: 'Chuyển đổi số', text: 'Kết nối công nghệ, tri thức và nguồn lực để xây dựng giải pháp phù hợp với mục tiêu chuyển đổi của từng tổ chức.' },
      { title: 'Tối ưu vận hành', text: 'Đồng bộ hệ thống và quy trình để giảm thao tác lặp lại, sử dụng nguồn lực hiệu quả hơn.' },
      { title: 'Phát triển bền vững', text: 'Xây dựng nền tảng có thể mở rộng và tạo thêm cơ hội hợp tác cho doanh nghiệp và cộng đồng.' },
    ],
    stepsTitle: 'Đồng hành trong từng giai đoạn',
    steps: ['Tìm hiểu nhu cầu và hiện trạng', 'Đề xuất giải pháp phù hợp', 'Hỗ trợ triển khai và vận hành'],
    ask: { title: 'Cùng myH kết nối hợp tác', text: 'Chia sẻ nhu cầu để myH tư vấn giải pháp phù hợp.', label: 'Kết nối hợp tác', ...partner },
  },
  {
    path: 'gia-tri-cot-loi',
    title: 'Giá trị cốt lõi',
    note: 'CÔNG TY CỔ PHẦN myH',
    eyebrow: 'NHỮNG ĐIỀU ĐỊNH HƯỚNG CHÚNG TÔI',
    lead: 'Bốn giá trị định hướng myH',
    text: 'Công nghệ, thay đổi, tăng tốc và tiên phong định hướng cách myH phát triển giải pháp và đồng hành cùng doanh nghiệp.',
    image: 'img/topics/gia-tri.jpg',
    alt: 'Toàn đội myH trong chuyến gắn kết tập thể',
    cardsTitle: 'Giá trị thể hiện qua từng hành động',
    cards: [
      { title: 'Technology', text: 'Lấy công nghệ làm nền tảng phát triển, không ngừng nghiên cứu, ứng dụng và khai thác sức mạnh công nghệ để kiến tạo giải pháp thiết thực, hiệu quả và có khả năng thích ứng với tương lai.' },
      { title: 'Thay đổi', text: 'Chủ động thích ứng, sẵn sàng đổi mới tư duy và phương thức vận hành, xem sự thay đổi là động lực để hoàn thiện năng lực và mở ra những cơ hội phát triển mới.' },
      { title: 'Tăng tốc', text: 'Tối ưu nguồn lực, nâng cao hiệu suất và thúc đẩy tốc độ triển khai, biến ý tưởng thành hành động, đưa chiến lược thành kết quả thực tiễn.' },
      { title: 'Tiên phong', text: 'Chủ động dẫn đầu xu hướng, mạnh dạn khai phá những hướng đi mới và không ngừng tạo ra những chuẩn mực phát triển mới trong lĩnh vực công nghệ.' },
    ],
    stepsTitle: 'Từ giá trị đến hành động',
    steps: ['Nghiên cứu và ứng dụng công nghệ vào nhu cầu thực tế', 'Cải tiến cách vận hành để tăng hiệu quả triển khai', 'Chủ động thử nghiệm và phát triển giải pháp mới'],
    ask: { text: 'Trao đổi với myH về nhu cầu và cơ hội hợp tác.', label: 'Kết nối với myH', ...partner },
  },
];
