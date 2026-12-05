import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConnectEn } from '../../shared/connect-en';
import { Modal } from '../../shared/modal';
import { storiesEn } from '../../shared/stories';
import { projectsEn } from '../detail/projects';
import { Home, baseHighlights, basePills } from './home';
import { Orbit } from './orbit';

@Component({
  selector: 'app-home',
  host: { lang: 'en' },
  imports: [RouterLink, Orbit, ConnectEn, Modal],
  templateUrl: './home-en.html',
})
export class HomeEn extends Home {
  protected override readonly slides = [
    'Expanding potential with myH, spreading value',
    'A new look, a new ambition',
    'Growing together, achieving together 2026',
    '2027: Pioneering steadily, aiming higher',
  ];
  protected override readonly stories = storiesEn;

  protected override readonly highlights = [
    { ...baseHighlights[0], link: '/en/chat-luong', title: 'Leading quality', text: 'Internationally accredited' },
    { ...baseHighlights[1], link: '/en/doi-ngu', title: 'Expert team', text: 'Experienced instructors' },
    { ...baseHighlights[2], link: '/en/moi-truong', title: 'Modern environment', text: 'Comfortable facilities' },
    { ...baseHighlights[3], link: '/en/ket-noi-doanh-nghiep', title: 'Business connections', text: 'Job placement commitment' },
  ];

  protected override readonly steps = [
    {
      title: 'SMART START',
      lead: 'Begin by understanding the problem properly before choosing technology.',
      items: ['Understand real needs and goals', 'Survey and assess the current system', 'Advise on a solution that fits your scale and budget', 'Define the scope and rollout plan'],
    },
    {
      title: 'CREATING VALUE',
      lead: 'Turn a technology plan into a system that works in practice.',
      items: ['Supply equipment and technology solutions', 'Build, install and integrate the system', 'Configure, test and optimize', 'Hand over, train and go live'],
    },
    {
      title: 'ACCELERATING GROWTH',
      lead: 'myH stays with you as your needs change after handover.',
      items: ['Monitoring, maintenance and technical support', 'Performance review and system optimization', 'Infrastructure upgrades as you grow', 'Extending solutions to new branches and sites'],
    },
  ];

  protected override readonly levels = ['Ready to scale', 'Optimized', 'Meets needs', 'Basic'];

  protected override readonly pills = [
    { ...basePills[0], label: 'Infrastructure', text: 'Assess servers, the network and how well they handle today’s load.' },
    { ...basePills[1], label: 'Devices', text: 'Check the condition, performance and compatibility of devices.' },
    { ...basePills[2], label: 'Scalability', text: 'Review the ability to add capacity and roll out to more branches.' },
    { ...basePills[3], label: 'Connectivity', text: 'Review connection quality and how well systems integrate.' },
    { ...basePills[4], label: 'Operations', text: 'Assess monitoring, maintenance and incident handling.' },
    { ...basePills[5], label: 'Security', text: 'Review access rights, backup and data protection.' },
  ];

  protected override readonly categories = ['All', 'Digital office', 'Digital infrastructure', 'Digital transformation', 'Software', 'Education technology'];
  protected override readonly projects = projectsEn.map((p, i) => ({ ...p, big: i === 0 }));

  constructor() {
    super();
    this.category.set('All');
  }
}
