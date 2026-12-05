// The seven projects from the Home project grid, each with its own detail page.
export interface ProjectSection {
  heading: string;
  paras?: string[];
  items?: string[];
}

export interface ProjectItem {
  slug: string;
  tag: string;
  title: string;
  text: string;
  lead: string;
  image: string;
  sections: ProjectSection[];
}

export const projects: ProjectItem[] = [
  {
    slug: 'chuyen-doi-so-ai',
    tag: 'Chuyển đổi số',
    title: 'Chuyển đổi số và ứng dụng AI',
    text: 'Ứng dụng công nghệ để số hóa quy trình và nâng cao hiệu quả vận hành.',
    lead: 'Ứng dụng công nghệ để số hóa quy trình và nâng cao hiệu quả vận hành.',
    image: 'img/home/project-1.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Rà soát các thao tác lặp lại, xác định dữ liệu cần chuẩn hóa và chọn quy trình phù hợp để thử nghiệm AI.'],
      },
      {
        heading: 'Hạng mục đề xuất',
        paras: ['Thử nghiệm hỗ trợ phân loại tài liệu, tìm kiếm thông tin hoặc tạo bản nháp. Người phụ trách kiểm tra đầu ra trước khi sử dụng.'],
      },
      {
        heading: 'Cách đánh giá',
        paras: ['Đo thời gian xử lý và tỷ lệ lỗi trước và sau thử nghiệm rồi quyết định phạm vi mở rộng.'],
      },
    ],
  },
  {
    slug: 'camera-an-ninh',
    tag: 'Hạ tầng số',
    title: 'Hệ thống camera an ninh',
    text: 'Giám sát tập trung và tăng cường an toàn.',
    lead: 'Giám sát tập trung và tăng cường an toàn.',
    image: 'img/home/project-2.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Tập trung việc theo dõi và tra cứu camera tại những khu vực cần giám sát.'],
      },
      {
        heading: 'Hạng mục đề xuất',
        paras: ['Khảo sát góc nhìn, độ sáng và kết nối tại từng vị trí. Thiết kế màn hình giám sát và phân quyền xem hoặc trích xuất bản ghi.'],
      },
      {
        heading: 'Cách đánh giá',
        paras: ['Kiểm tra chất lượng hình ảnh và thời gian truy xuất. Xác định thời hạn lưu hình phù hợp với mục đích sử dụng.'],
      },
    ],
  },
  {
    slug: 'ngay-hoi-sinh-vien-vhu',
    tag: 'Công nghệ giáo dục',
    title: 'Đồng hành cùng Ngày hội sinh viên VHU',
    text: 'Kết nối sinh viên với công nghệ và cơ hội nghề nghiệp.',
    lead: 'Kết nối sinh viên với công nghệ và cơ hội nghề nghiệp.',
    image: 'img/home/project-3.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Giới thiệu công nghệ và tạo cơ hội để sinh viên tìm hiểu các hướng nghề nghiệp liên quan.'],
      },
      {
        heading: 'Hình thức trải nghiệm',
        paras: ['Tổ chức nội dung trải nghiệm theo từng chủ đề, từ giới thiệu giải pháp đến trao đổi về kỹ năng và công việc trong lĩnh vực công nghệ.'],
      },
      {
        heading: 'Giá trị dành cho sinh viên',
        paras: ['Sinh viên có thể đặt câu hỏi về chuyên môn, tìm hiểu cách ứng dụng công nghệ và xác định kỹ năng cần trau dồi.'],
      },
    ],
  },
  {
    slug: 'van-phong-so',
    tag: 'Văn phòng số',
    title: 'Giải pháp văn phòng số',
    text: 'Đồng bộ quy trình và không gian làm việc.',
    lead: 'Đồng bộ quy trình và không gian làm việc.',
    image: 'img/home/project-4.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Đưa tài liệu và công việc về một nơi để các bộ phận dễ theo dõi tiến độ và phối hợp.'],
      },
      {
        heading: 'Hạng mục đề xuất',
        paras: ['Số hóa biểu mẫu, thiết lập luồng phê duyệt và ghi nhận người phụ trách ở mỗi bước. Phân quyền tài liệu theo vai trò và bộ phận.'],
      },
      {
        heading: 'Cách đánh giá',
        paras: ['Dùng thông báo và lịch sử xử lý để theo dõi việc đang chờ, hạn chế bỏ sót yêu cầu.'],
      },
    ],
  },
  {
    slug: 'thuong-mai-dien-tu',
    tag: 'Phần mềm',
    title: 'Nền tảng thương mại điện tử',
    text: 'Kết nối sản phẩm với khách hàng trên nền tảng số.',
    lead: 'Kết nối sản phẩm với khách hàng trên nền tảng số.',
    image: 'img/home/project-5.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Giúp khách hàng tìm hiểu sản phẩm và đặt mua qua một nền tảng trực tuyến.'],
      },
      {
        heading: 'Hạng mục đề xuất',
        paras: ['Thiết kế danh mục, bộ lọc, trang sản phẩm và giỏ hàng. Bên bán có thể quản lý thông tin sản phẩm và trạng thái đơn tập trung.'],
      },
      {
        heading: 'Cách đánh giá',
        paras: ['Kiểm tra hành trình từ tìm sản phẩm đến xác nhận đơn trên máy tính và điện thoại.'],
      },
    ],
  },
  {
    slug: 'giai-tri-so',
    tag: 'Chuyển đổi số',
    title: 'Giải pháp giải trí số',
    text: 'Phát triển trải nghiệm giải trí trên môi trường số.',
    lead: 'Phát triển trải nghiệm giải trí trên môi trường số.',
    image: 'img/home/project-6.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Tạo trải nghiệm để người dùng khám phá và tiếp cận nội dung giải trí trên môi trường số.'],
      },
      {
        heading: 'Hạng mục đề xuất',
        paras: ['Tổ chức nội dung theo chủ đề, hỗ trợ tìm kiếm và xây dựng giao diện xem phù hợp với nhiều kích thước màn hình.'],
      },
      {
        heading: 'Cách đánh giá',
        paras: ['Thử nghiệm tốc độ tải, khả năng điều hướng và mức độ dễ đọc trên các thiết bị phổ biến.'],
      },
    ],
  },
  {
    slug: 'ket-noi-hop-tac',
    tag: 'Hoạt động myH',
    title: 'Kết nối và hợp tác',
    text: 'Trao đổi và chia sẻ định hướng hợp tác.',
    lead: 'Trao đổi nhu cầu và định hướng phối hợp để xác định cơ hội triển khai phù hợp.',
    image: 'img/home/project-7.jpg',
    sections: [
      {
        heading: 'Tổng quan',
        paras: ['Công ty Cổ phần myH giới thiệu các hướng trao đổi dành cho doanh nghiệp và cơ sở giáo dục quan tâm đến chuyển đổi số.'],
      },
      {
        heading: 'Nội dung có thể trao đổi',
        paras: ['Chia sẻ bài toán thực tế về quản lý, đào tạo hoặc vận hành. Cùng xác định nhu cầu ưu tiên, nguồn lực hiện có và phạm vi có thể thử nghiệm.'],
      },
      {
        heading: 'Các bước đề xuất',
        paras: ['Hai bên thống nhất mục tiêu và đầu mối làm việc, chọn một hạng mục thử nghiệm, sau đó đánh giá kết quả trước khi quyết định mở rộng.'],
      },
    ],
  },
];

export const projectsEn: ProjectItem[] = [
  {
    slug: 'chuyen-doi-so-ai',
    tag: 'Digital transformation',
    title: 'Digital transformation and AI',
    text: 'Using technology to digitize processes and raise operating efficiency.',
    lead: 'Using technology to digitize processes and raise operating efficiency.',
    image: 'img/home/project-1.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Review repetitive tasks, identify data that needs standardizing, and choose suitable processes to pilot AI.'],
      },
      {
        heading: 'Proposed scope',
        paras: ['Pilot support for classifying documents, searching for information, or drafting content. The person in charge reviews outputs before use.'],
      },
      {
        heading: 'Evaluation approach',
        paras: ['Measure processing time and error rates before and after the pilot before deciding on wider rollout.'],
      },
    ],
  },
  {
    slug: 'camera-an-ninh',
    tag: 'Digital infrastructure',
    title: 'Security camera systems',
    text: 'Centralized monitoring and stronger safety.',
    lead: 'Centralized monitoring and stronger safety.',
    image: 'img/home/project-2.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Centralize live monitoring and footage lookup across areas that require surveillance.'],
      },
      {
        heading: 'Proposed scope',
        paras: ['Survey viewing angles, lighting, and connectivity at each location. Design the monitoring dashboard and set permissions for viewing or exporting recordings.'],
      },
      {
        heading: 'Evaluation approach',
        paras: ['Verify image quality and retrieval speed. Define a retention period suited to the intended use.'],
      },
    ],
  },
  {
    slug: 'ngay-hoi-sinh-vien-vhu',
    tag: 'Education technology',
    title: 'Supporting the VHU Student Festival',
    text: 'Connecting students with technology and career opportunities.',
    lead: 'Connecting students with technology and career opportunities.',
    image: 'img/home/project-3.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Introduce technology and give students a chance to explore related career paths.'],
      },
      {
        heading: 'Experience format',
        paras: ['Organize themed hands-on sessions, from solution showcases to discussions on skills and jobs in the technology sector.'],
      },
      {
        heading: 'Value for students',
        paras: ['Students can ask technical questions, learn how technology is applied, and identify skills to develop.'],
      },
    ],
  },
  {
    slug: 'van-phong-so',
    tag: 'Digital office',
    title: 'Digital office solutions',
    text: 'Aligning processes and the workspace.',
    lead: 'Aligning processes and the workspace.',
    image: 'img/home/project-4.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Bring documents and tasks into one place so departments can easily track progress and collaborate.'],
      },
      {
        heading: 'Proposed scope',
        paras: ['Digitize forms, set up approval workflows, and record the person responsible at each step. Set document permissions by role and department.'],
      },
      {
        heading: 'Evaluation approach',
        paras: ['Use notifications and activity history to track pending tasks and avoid missed requests.'],
      },
    ],
  },
  {
    slug: 'thuong-mai-dien-tu',
    tag: 'Software',
    title: 'E-commerce platform',
    text: 'Connecting products with customers on a digital platform.',
    lead: 'Connecting products with customers on a digital platform.',
    image: 'img/home/project-5.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Help customers explore products and place orders through a single online platform.'],
      },
      {
        heading: 'Proposed scope',
        paras: ['Design categories, filters, product pages, and a shopping cart. Sellers can manage product details and order statuses in one place.'],
      },
      {
        heading: 'Evaluation approach',
        paras: ['Test the end-to-end journey from product search to order confirmation on both desktop and mobile.'],
      },
    ],
  },
  {
    slug: 'giai-tri-so',
    tag: 'Digital transformation',
    title: 'Digital entertainment solutions',
    text: 'Developing entertainment experiences in the digital space.',
    lead: 'Developing entertainment experiences in the digital space.',
    image: 'img/home/project-6.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['Create an experience where users can discover and access entertainment content in a digital environment.'],
      },
      {
        heading: 'Proposed scope',
        paras: ['Organize content by topic, add search support, and build a viewing interface adapted to multiple screen sizes.'],
      },
      {
        heading: 'Evaluation approach',
        paras: ['Test loading speed, navigation, and readability across common devices.'],
      },
    ],
  },
  {
    slug: 'ket-noi-hop-tac',
    tag: 'myH Activities',
    title: 'Connection and cooperation',
    text: 'Discussing and sharing cooperation directions.',
    lead: 'Discussing needs and coordination directions to identify suitable implementation opportunities.',
    image: 'img/home/project-7.jpg',
    sections: [
      {
        heading: 'Overview',
        paras: ['myH Corporation introduces discussion tracks for businesses and educational institutions interested in digital transformation.'],
      },
      {
        heading: 'Topics for discussion',
        paras: ['Share practical challenges in management, training, or operations. Jointly identify priority needs, available resources, and a scope suitable for piloting.'],
      },
      {
        heading: 'Proposed steps',
        paras: ['Both sides align on objectives and points of contact, select a pilot item, and review results before deciding to scale up.'],
      },
    ],
  },
];
