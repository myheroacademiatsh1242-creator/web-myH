import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { Solutions, baseModules, baseSteps } from './solutions';

@Component({
  selector: 'app-solutions',
  host: { lang: 'en' },
  imports: [RouterLink, Count, Icon, Modal],
  templateUrl: './solutions-en.html',
})
export class SolutionsEn extends Solutions {
  protected override readonly source = 'Giải pháp giáo dục (EN)';

  protected override readonly modules = [
    { ...baseModules[0], title: 'Digital learning management (LMS & E-learning)', text: 'A smart learning platform that automates content routing, tracks progress in real time and uses an AI assistant to suggest a path that fits each learner’s ability.', note: 'SCORM / xAPI standard' },
    { ...baseModules[1], title: 'Virtual labs & VR/AI simulation', text: 'Vivid 3D simulated environments for engineering, medical and technology research. They save 70% of the cost of building high-risk physical facilities.', note: 'Unreal/Unity graphics' },
    { ...baseModules[2], title: 'Work-Integrated Learning (WIL)', text: 'A closed loop between academic curricula and real-world problems. Real projects from our network of business partners enter the regular credit-based program.', note: 'Direct link to jobs' },
    { ...baseModules[3], title: 'Competency assessment & standardized testing', text: 'Automated testing and assessment tools built on an international skills matrix. AI prevents cheating and produces multi-dimensional competency reports.', note: 'Reference framework standard' },
  ];
  protected override readonly steps = [
    { ...baseSteps[0], title: 'Needs survey', text: 'We analyze the IT infrastructure, the capability of the teaching staff and the institution’s specific strategic goals.', time: 'Duration: 1 - 2 weeks' },
    { ...baseSteps[1], title: 'Roadmap consulting', text: 'We design a tailored solution architecture and plan the core feature set and a feasible investment roadmap.', time: 'Duration: 1 week' },
    { ...baseSteps[2], title: 'Deployment & integration', text: 'We configure the system, digitize learning materials, load-test and sync data into the management ecosystem.', time: 'Duration: 4 - 8 weeks' },
    { ...baseSteps[3], title: 'Handover & support', text: 'We train instructors in advanced operation, hand over technical documents and provide long-term 24/7 support.', time: 'Support for life' },
  ];
  protected override readonly audiences = [
    { tag: 'ACADEMIA & TRAINING', title: 'Universities & colleges', text: 'Move traditional lecture halls to a Blended Learning model. Raise university rankings with transparent testing and digitized thesis data.', points: ['Centralized management of tens of thousands of students', 'Integrated international credit standards', 'Open, linked digital library system'], link: 'Explore solutions for institutes & schools →', to: '/en/giai-phap/vien-truong' },
    { tag: 'PRIVATE & K12 ORGANIZATIONS', title: 'Educational organizations & academies', text: 'Cut branch operating costs, digitize the whole lesson-checking process and provide a portal that connects parents, students and teachers in real time.', points: ['Gamification to make learning engaging', 'Admissions and multi-channel learner care', 'Consistent quality across branches'], link: 'Explore solutions for organizations →', to: '/en/giai-phap/to-chuc' },
    { tag: 'BUSINESSES & CORPORATIONS', title: 'Corporate training centers', text: 'Standardize onboarding for new staff and upskill or reskill with concise Microlearning, measuring the real ROI on productivity.', points: ['Competency frameworks for each department', 'Automated course-completion reports', 'Absolute security for internal documents'], link: 'Explore solutions for businesses →', to: '/en/giai-phap/doanh-nghiep' },
  ];
  protected override readonly needs = ['LMS & E-learning system', 'VR/AI virtual labs', 'Corporate-standard training (WIL)', 'Standardized testing system'];
}
