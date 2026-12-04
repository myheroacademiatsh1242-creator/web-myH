export interface Audience {
  path: string;
  title: string;
  lead: string;
  items: string[];
}

export const audiences: Audience[] = [
  {
    path: 'giai-phap/vien-truong',
    title: 'Giải pháp cho Viện và Trường',
    lead: 'Số hóa quản lý đào tạo và hỗ trợ giảng dạy.',
    items: [
      'Quản lý học liệu và lớp học',
      'Tổ chức khảo thí và theo dõi kết quả',
      'Tích hợp hệ thống quản lý đào tạo',
    ],
  },
  {
    path: 'giai-phap/to-chuc',
    title: 'Giải pháp cho Tổ chức',
    lead: 'Tổ chức đào tạo linh hoạt và theo dõi tiến độ triển khai.',
    items: [
      'Chuẩn hóa chương trình đào tạo',
      'Quản lý người học và phân quyền',
      'Theo dõi tiến độ và báo cáo',
    ],
  },
  {
    path: 'giai-phap/doanh-nghiep',
    title: 'Giải pháp cho Doanh nghiệp',
    lead: 'Đào tạo nội bộ và phát triển năng lực theo nhu cầu vận hành.',
    items: [
      'Đào tạo hội nhập nhân sự',
      'Xây dựng lộ trình theo vị trí công việc',
      'Đánh giá kỹ năng và kết quả đào tạo',
    ],
  },
];

export const audiencesEn: Audience[] = [
  {
    path: 'giai-phap/vien-truong',
    title: 'Solutions for institutes and schools',
    lead: 'Digitizing training management and supporting teaching.',
    items: [
      'Managing learning materials and classes',
      'Organizing exams and tracking results',
      'Integrating with training management systems',
    ],
  },
  {
    path: 'giai-phap/to-chuc',
    title: 'Solutions for organizations',
    lead: 'Organizing flexible training and tracking rollout progress.',
    items: [
      'Standardizing training programs',
      'Managing learners and permissions',
      'Tracking progress and reporting',
    ],
  },
  {
    path: 'giai-phap/doanh-nghiep',
    title: 'Solutions for businesses',
    lead: 'Internal training and capability development tailored to operational needs.',
    items: [
      'Employee onboarding training',
      'Building role-based learning paths',
      'Assessing skills and training outcomes',
    ],
  },
];
