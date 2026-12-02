import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Count } from '../../shared/count';
import { About, baseValues } from './about';

@Component({
  selector: 'app-about',
  host: { lang: 'en' },
  imports: [RouterLink, Count],
  templateUrl: './about-en.html',
})
export class AboutEn extends About {
  protected override readonly story = [
    'On 13 October 2015, myH was founded to help businesses connect their technology systems and run more efficiently.',
    'As it grew, myH saw that many businesses had invested in equipment, software and infrastructure, yet their systems still ran in isolation. They needed an overall solution that fits how they operate and their long-term growth plans.',
    'Starting from devices, networks and servers, myH gradually expanded into software, management platforms, digital transformation and education technology. Every solution starts from a real need and aims to work together as one.',
    'Over more than a decade, myH has kept building its capabilities and rounding out its ecosystem of solutions. The team learns what a customer needs before advising, chooses the right option and stays alongside them throughout operation.',
    'myH measures the value of technology by the concrete improvements its solutions bring to customers.',
  ];

  protected override readonly numbers = [
    { value: '10+', title: 'Years of experience', text: 'Working with businesses to adopt and transform technology.' },
    { value: '200+', title: 'Businesses and partners', text: 'Advising on and deploying solutions that fit each business.' },
    { value: '99.9%', title: 'Infrastructure availability commitment', text: 'Aiming to keep systems stable and running continuously.' },
    { value: '24/7', title: 'Dedicated support engineers', text: 'Receiving, supporting and resolving issues that arise during operation.' },
  ];

  protected override readonly values = [
    { ...baseValues[0], link: '/en/tam-nhin', title: 'Vision', text: 'Towards a learning community that is proactive, open and ready for change.' },
    { ...baseValues[1], link: '/en/su-menh', title: 'Mission', text: 'Helping everyone build knowledge, practise skills and develop their potential.' },
    { ...baseValues[2], link: '/en/gia-tri-cot-loi', title: 'Core values', text: 'Integrity in action, creativity in thinking, collaboration and constant learning.' },
  ];
}
