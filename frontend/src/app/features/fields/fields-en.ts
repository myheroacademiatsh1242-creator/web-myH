import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';

@Component({
  // Same selector as the Vietnamese page so both share its styles.
  selector: 'app-fields',
  host: { lang: 'en' },
  imports: [RouterLink, Icon, Modal],
  templateUrl: './fields-en.html',
})
export class FieldsEn {
  /** Index of the project shown in the preview. */
  protected readonly preview = signal<number | null>(null);
  protected readonly majors = [
    ['IT & Software', 'Engineering & AI'],
    ['Business Administration', 'International Business & MarTech'],
    ['Graphic Design', 'UI/UX & 3D Game'],
    ['Engineering Technology', 'IoT & Electronics'],
  ];
  protected readonly labs = [
    ['AI Lab:', 'Big data and Vietnamese language models'],
    ['Robotics & Automation:', 'Industrial robotic arms and AGVs'],
    ['Digital Technology:', 'Blockchain for academic credentials and security'],
  ];
  protected readonly solutions = [
    ['EdTech LMS/ERP ecosystem', 'Educational institutions'],
    ['Business process automation', 'Businesses'],
  ];
  protected readonly exchange = [
    ['35+', 'University partners worldwide'],
    ['100%', 'ECTS-aligned modules'],
    ['800+', 'Student exchanges per year'],
  ];
  protected readonly metrics = [
    { icon: 'book' as const, ring: 82, value: '50+', title: 'Specialist training programs', text: 'Bachelor’s, second-degree and postgraduate programs, plus specialist certificates aligned with international AUN-QA standards.' },
    { icon: 'handshake' as const, ring: 92, value: '100+', title: 'Global strategic partners', text: 'Collaboration with Fortune 500 technology companies, commercial banks and research institutions.' },
    { icon: 'rocket' as const, ring: 60, value: '30+', title: 'Applied research projects', text: 'Technology transfer in manufacturing, digital health, smart logistics and high-tech agriculture.' },
  ];
  protected readonly projects = [
    { tag: 'Research & AI Lab', image: 'img/home/program-5.jpg', partner: 'Ministry of Science and Technology collaboration', title: 'AI-Vision: Computer vision for industrial product recognition', text: 'Lightweight deep learning detects chip manufacturing defects with 99.4% accuracy, cutting manual quality inspection costs by 40%.', state: 'Commercialized', color: '#047857' },
    { tag: 'Digital Transformation', image: 'img/home/program-1.jpg', partner: 'Higher Education Systems', title: 'Smart Campus 4.0: Digital learning and online training', text: 'An adaptive LMS and the MYH-Bot student assistant serve more than 35,000 students across three university sites.', state: 'Operational', color: '#2563d9' },
    { tag: 'International Partnerships', image: 'img/home/program-4.jpg', partner: 'MYH & University of Technology Sydney', title: 'Global Dual Degree in Computer Science', text: 'A two-year pathway in Melbourne or Sydney includes a capstone project with industry engineers.', state: 'Cohort VI now open', color: '#b45309' },
  ];
  protected readonly promises = [
    ['Response within 24 hours', 'Our team is ready to help'],
    ['Confidentiality', 'NDAs protect project information'],
    ['Create value together', 'Long-term benefits for both partners'],
  ];
}
