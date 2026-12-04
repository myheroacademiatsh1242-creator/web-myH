// The three projects of the Lĩnh vực page, each with its own page. `more` is the full text of the card.
import { fieldProjects } from '../fields/fields';
import { fieldProjectsEn } from '../fields/fields-en';

const SLUGS = ['ai-vision', 'smart-campus', 'song-bang'];
const build = (list: { tag: string; text: string; image: string }[], words: string[][]) =>
  words.map(([title, short, lead], i) => ({
    slug: SLUGS[i], title, short, lead, tag: list[i].tag, more: list[i].text, image: list[i].image, // the card's own picture, so the two never drift apart
  }));

export const cases = build(fieldProjects, [
  ['Nền tảng thị giác máy tính AI-Vision', 'AI-Vision', 'Ứng dụng thị giác máy tính để kiểm tra sản phẩm công nghiệp. Mô hình học sâu gọn nhẹ hỗ trợ phát hiện khuyết tật trên dây chuyền chế tạo vi mạch.'],
  ['Smart Campus 4.0', 'Smart Campus 4.0', 'Số hóa môi trường học tập và đào tạo trực tuyến bằng nền tảng quản lý học tập LMS, kết hợp trợ lý ảo myH-Bot để hỗ trợ sinh viên.'],
  ['Chương trình Cử nhân Khoa học Máy tính song bằng', 'Chương trình song bằng', 'Chương trình đào tạo Khoa học Máy tính theo hướng liên kết quốc tế. Nội dung giới thiệu gồm lộ trình chuyển tiếp và thực hiện đồ án tốt nghiệp.'],
]);

export const casesEn = build(fieldProjectsEn, [
  ['AI-Vision computer vision platform', 'AI-Vision', 'Computer vision for inspecting industrial products. A lightweight deep learning model helps detect defects on chip manufacturing lines.'],
  ['Smart Campus 4.0', 'Smart Campus 4.0', 'Digitizing the learning environment and online training with an LMS learning platform, plus the myH-Bot virtual assistant to support students.'],
  ['Dual Degree Bachelor of Computer Science', 'Dual degree programme', 'A Computer Science programme built on international partnerships. It covers the transfer pathway and the graduation project.'],
]);
