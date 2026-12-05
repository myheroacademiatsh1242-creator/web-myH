import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { Projects, basePartners } from './projects';

const tech = 'Technology companies';
const uni = 'International universities';
const gov = 'Government organizations';

@Component({
  selector: 'app-projects',
  host: { lang: 'en' },
  imports: [RouterLink, Count],
  templateUrl: './projects-en.html',
})
export class ProjectsEn extends Projects {
  protected override readonly source = 'Dự án & Đối tác (EN)';
  protected override readonly pickOne = 'Please choose at least one form of cooperation.';
  protected override readonly groups = ['All', tech, uni, 'Research institutes', gov];

  protected override readonly partners = [
    { ...basePartners[0], group: tech, tag: 'TECH TALENT', role: 'Samsung Innovation Campus technology talent program', text: 'Samsung Innovation Campus is Samsung’s technology talent development program for students and young people, with events such as SIC Tech Day. MYH helps students follow the program and prepare their applications.', program: 'Samsung Innovation Campus' },
    { ...basePartners[1], group: tech, tag: 'CLOUD COMPUTING', role: 'Azure for Students program', text: 'Azure for Students gives students $100 in Azure credits for one year with no credit card, plus free access to select services such as virtual machines and Azure SQL Database. MYH guides students through signing up with their school email to practise Cloud skills.', program: 'Azure for Students' },
    { ...basePartners[2], group: tech, tag: 'CAREER START', role: 'FPT Software Early Career program', text: 'Early Career opens Junior Fresher, OJT and internship roles for students and new tech graduates, working on real projects for global partners with expert mentors. MYH helps students prepare their profile and skills to apply.', program: 'FPT Software Early Career' },
    { ...basePartners[3], group: tech, tag: 'AI & CHIPS', role: 'Intel AI, Edge AI and FPGA courses and certifications', text: 'Intel offers free self-paced AI courses with certifications, plus developer training on edge AI, oneAPI and FPGA for partners, students and the public. MYH suggests learning paths that suit Engineering students.', program: 'Intel Training & Certification' },
    { ...basePartners[4], group: tech, tag: 'DIGITAL CREATIVITY', role: 'Adobe Creative Campus program for universities', text: 'Adobe Creative Campus helps universities bring Creative Cloud into teaching so students build digital creativity skills in design, video and UX. MYH points students toward using these tools in their studies.', program: 'Adobe Creative Campus' },
    { ...basePartners[5], group: tech, tag: 'CLOUD & DATA', role: 'Oracle Cloud, AI and Database training and certifications', text: 'Oracle University offers free Foundations training and certifications in Oracle Cloud Infrastructure, Fusion Applications and AI, plus Java, MySQL and Oracle Database learning content through its subscriptions. MYH guides students in choosing a path and preparing for the exams.', program: 'Oracle Training & Certification' },
    { ...basePartners[6], group: tech, tag: 'CLOUD & AI', role: 'Google Cloud learning program for students', text: 'Students receive 200 free Google Skills credits (valid for one year) for hands-on labs, skill badges, Google Cloud Certificates and the Skills Arcade. MYH guides students through signing up and building a learning path.', program: 'Google Skills for students' },
    { ...basePartners[7], group: uni, tag: 'INTERNATIONAL UNIVERSITY', role: 'Orientation for international students at UQ', text: 'UQ guides international undergraduates in Business, Economics and Law through course enrolment, study plans, information sessions and academic English support. MYH helps students planning to study in Australia understand these steps before they start.', program: 'International student orientation' },
    { ...basePartners[8], group: gov, tag: 'GOVERNMENT AGENCY', name: 'National Innovation Center (NIC)', role: 'National innovation and startup support', text: 'Under the Ministry of Finance, NIC runs the National Innovation Fund, the Hoa Lac incubation complex and incubation and acceleration programs for startups. MYH helps students with an idea learn about these programs.', program: 'NIC incubation & acceleration' },
  ];

  protected override readonly scholarship = [
    ['200', 'Places', 'Full scholarships'],
    ['100%', '', 'Early internship opportunities'],
    ['6', 'Months', '1-on-1 mentorship'],
  ];
  protected override readonly commitments = [
    'Curriculum updated every 6 months to match current market technology',
    'Taught directly by industry Technical Architects and Lead Engineers',
    'A formal employment contract signed before graduating from university',
  ];
  protected override readonly reviews = [
    { name: 'Mr. Tran Khac Hoang', role: 'Chief Technology Officer (CTO), FPT Global Solutions', text: 'MYH graduates always stand out for their critical thinking, teamwork and how quickly they adapt to the latest cloud technologies. We always give priority to high-quality talent from the academy.' },
    { name: 'Ms. Katherine Nguyen', role: 'Head of Academic Relations, APAC Cloud Partner', text: 'The AI Lab research program at MYH is highly practical. Third-year students can already read international academic papers and apply them directly to building experimental product prototypes.' },
    { name: 'Mr. Le Minh Quan', role: 'Head of Talent Acquisition, Samsung R&D Center', text: 'Discipline, an international communication style and fluent foreign-language skills are strong advantages that let MYH students join multinational projects in Singapore and Japan right away.' },
  ];
  protected override readonly benefits = [
    ['Access to elite talent', 'Selective hiring and internships to international output standards.'],
    ['Technology transfer & R&D', 'Joint research on cutting-edge technology topics with our experts.'],
    ['Building your employer brand', 'Raise brand awareness among students and parents.'],
  ];
  protected override readonly forms = ['Hosting interns & recruitment', 'Scholarship & lab sponsorship', 'Training made to order', 'Scientific research & technology transfer'];

  constructor() {
    super();
    this.group.set('All');
  }
}
