import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { Modal } from '../../shared/modal';
import { Projects, basePartners } from './projects';

const tech = 'Technology companies';
const uni = 'International universities';
const gov = 'Government organizations';

@Component({
  selector: 'app-projects',
  host: { lang: 'en' },
  imports: [RouterLink, Count, Modal],
  templateUrl: './projects-en.html',
})
export class ProjectsEn extends Projects {
  protected override readonly source = 'Dự án & Đối tác (EN)';
  protected override readonly pickOne = 'Please choose at least one form of cooperation.';
  protected override readonly groups = ['All', tech, uni, 'Research institutes', gov];

  protected override readonly partners = [
    { ...basePartners[0], group: tech, tag: 'HIGH TECHNOLOGY', role: 'Research partner & embedded semiconductor engineer training', text: 'Developing the Samsung Innovation Campus (SIC) right at MYH, funding a virtual reality lab and awarding engineering talent scholarships to outstanding students.', program: 'SIC & Talent Pool project' },
    { ...basePartners[1], group: tech, tag: 'CLOUD COMPUTING', role: 'Curriculum partner for AI & Cloud', text: 'Providing internationally recognized Azure Certified credentials and Azure cloud resources for more than 1,500 students working on Capstone Project research.', program: 'Azure AI Student Track' },
    { ...basePartners[2], group: tech, tag: 'STRATEGIC RECRUITMENT', role: "'Fast-Track Engineer' partnership program", text: 'Committing to hire 300+ Software and Data Science students directly each year, with senior experts joining the curriculum review.', program: '100% job commitment' },
    { ...basePartners[3], group: tech, tag: 'CHIPS & IOT', role: 'Equipment sponsorship & lab R&D', text: 'Jointly running the Intel Edge AI for Youth program and an automated test and measurement lab for Hardware Engineering students.', program: 'Edge AI Lab program' },
    { ...basePartners[4], group: tech, tag: 'DIGITAL CREATIVITY', role: 'Standardizing the Graphic Design & UI/UX program', text: 'Providing full Creative Cloud licences for students and awarding the international Adobe Certified Professional credential on completing the course.', program: 'Digital Literacy Initiative' },
    { ...basePartners[5], group: tech, tag: 'LARGE DATABASES', role: 'In-depth Data Architect & Enterprise Java training', text: 'Bringing Oracle Cloud Infrastructure (OCI) data architecture into the Management Information Systems and business analysis majors.', program: 'Database Mastery Track' },
    { ...basePartners[6], group: tech, tag: 'BIG DATA & ML', role: 'AI/ML and BigQuery academic resources', text: 'Offering $100,000 in credits for MYH students’ AI startup incubation projects.', program: 'Google Cloud Ready Campus' },
    { ...basePartners[7], group: uni, tag: 'INTERNATIONAL UNIVERSITY', role: '2+2 pathway & academic exchange in Australia', text: 'A dual-degree program for Business Administration and Information Technology students, with full credit recognition and a 30% pathway scholarship.', program: '2+2 study abroad pathway' },
    { ...basePartners[8], group: gov, tag: 'GOVERNMENT AGENCY', name: 'National Innovation Center (NIC)', role: 'Policy support for digital startup incubation', text: 'Under the Ministry of Planning and Investment, it helps connect the technology ecosystem and provides workspace and early-stage funding for outstanding projects at MYH.', program: 'National Innovation' },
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
