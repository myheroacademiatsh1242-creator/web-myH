import type { Topic } from './topics';
import { topics } from './topics';

// English wording of the seven sub-pages. Paths, images and layout come from the Vietnamese entries.
const draft = 'SUGGESTED CONTENT · ILLUSTRATIVE IMAGE';
const form = { link: '/en/lien-he', fragment: 'form' };
const partner = { link: '/en/hop-tac' };

const words: Record<string, Omit<Topic, 'path' | 'image'>> = {
  'chat-luong': {
    title: 'Leading quality',
    note: draft,
    eyebrow: 'TRAINING QUALITY',
    lead: 'Learn to understand deeply. Practise to get things done.',
    text: 'Centered on the learner’s ability, we link foundational knowledge with hands-on experience and feedback throughout the course.',
    alt: 'Opening ceremony: receiving certificates of programme quality accreditation',
    cardsTitle: 'Quality starts with the learning experience',
    cards: [
      { title: 'Knowledge with direction', text: 'Content is organized around clear goals, so learners know what they are learning and how to apply it.' },
      { title: 'Practice tied to real situations', text: 'Exercises, group projects and personal work give learners a chance to try, reflect and improve their skills.' },
      { title: 'Feedback to improve', text: 'Clear assessment criteria and specific feedback help learners see their strengths and work on their weak points.' },
    ],
    stepsTitle: 'A journey of continuous improvement',
    steps: ['Set learning goals', 'Design practice activities', 'Listen to learner feedback', 'Adjust content and teaching methods'],
    ask: { label: 'Find the right program', ...form },
  },
  'doi-ngu': {
    title: 'Teaching staff',
    note: draft,
    eyebrow: 'PEOPLE BESIDE YOU',
    lead: 'Passing on knowledge, unlocking potential',
    text: 'We aim to build a team that combines expertise, teaching method and real-world experience to stay alongside learners.',
    alt: 'Students attending a lecture in a classroom',
    cardsTitle: 'Perspectives that complement each other',
    cards: [
      { title: 'Subject instructors', text: 'Help learners build a foundation, understand the essence of a problem and develop problem-solving thinking.' },
      { title: 'Practising experts', text: 'Share real career situations, ways of working and the practical demands of each field.' },
      { title: 'Learning advisors', text: 'Listen to personal goals, suggest study methods and help build a suitable plan.' },
    ],
    stepsTitle: 'With you at every stage of learning',
    steps: ['Answering questions about knowledge and exercises', 'Giving feedback on projects and coursework', 'Opening up career development paths'],
    ask: { label: 'Get advice on a study path', ...form },
  },
  'moi-truong': {
    title: 'Learning environment',
    note: draft,
    eyebrow: 'SPACE TO GROW',
    lead: 'An environment to learn and connect',
    text: 'An open learning space that encourages discussion, practice and developing new ideas with the community.',
    alt: 'A group of students chatting in front of a campus building',
    cardsTitle: 'Explore the learning spaces',
    cards: [
      { title: 'Technology practice rooms', text: 'A space to try programming exercises, data work and group technology projects.' },
      { title: 'Library and self-study', text: 'A quiet corner to read, study materials and keep up a habit of active learning.' },
      { title: 'Creative space', text: 'A place to develop ideas together, sketch solutions and talk about design products.' },
    ],
    stepsTitle: 'Learning is not only in the lecture hall',
    steps: ['Discuss with classmates', 'Join community activities', 'Share ideas and carry out projects together'],
    ask: { label: 'Register to learn about the environment', ...form },
  },
  'ket-noi-doanh-nghiep': {
    title: 'Business connections',
    note: draft,
    eyebrow: 'LEARNING TIED TO CAREERS',
    lead: 'Connect today, open doors tomorrow',
    text: 'Suggested activities that link learners with the workplace to understand the profession, build skills and prepare for the next step.',
    alt: 'The myH team at the annual activity plan launch',
    cardsTitle: 'Touchpoints with a career',
    cards: [
      { title: 'Meet people in the field', text: 'Hear about the work, company culture and the skills to prepare.' },
      { title: 'Try real-world problems', text: 'Take on professional situations, build a product and present a solution.' },
      { title: 'Prepare to apply', text: 'Polish your CV, present your abilities and practise talking about your learning experience.' },
    ],
    stepsTitle: 'Suggested connection path',
    steps: ['Explore fields and career goals', 'Prepare skills, a CV and a personal portfolio', 'Find activities that fit your needs'],
    ask: { label: 'Discuss partnership needs', ...partner },
  },
  'tam-nhin': {
    title: 'Vision',
    eyebrow: 'DIRECTION FOR THE FUTURE',
    lead: 'Building a community that never stops learning',
    text: 'Towards an educational environment where knowledge, technology and initiative help everyone grow with confidence on their own journey.',
    alt: 'People forming the letters myH on a lawn, seen from above',
    cardsTitle: 'Three directions of growth',
    cards: [
      { title: 'Open and flexible learning', text: 'Widening how knowledge is approached, respecting differences in starting points and learning goals.' },
      { title: 'Technology that serves people', text: 'Using technology to support learning, widen access and free up time for meaningful interaction.' },
      { title: 'Connection that creates value', text: 'Encouraging exchange between learners, teachers and the community so knowledge is used in daily life.' },
    ],
    stepsTitle: 'The future begins with today’s learning',
    steps: ['Nurture curiosity', 'Build independent thinking', 'Stay ready to learn through change'],
    ask: { label: 'Discover MYH', link: '/en/gioi-thieu' },
  },
  'su-menh': {
    title: 'Mission',
    eyebrow: 'WHY WE STAND BESIDE YOU',
    lead: 'Connecting resources, driving digital transformation',
    text: 'Connecting the power of technology, knowledge and resources to create breakthrough solutions, working with businesses and organizations on their journey of transformation, operational optimization and sustainable growth, and helping open new opportunities and advance the community in the digital era.',
    alt: 'An outdoor team activity at myH',
    cardsTitle: 'Value for businesses and organizations',
    cards: [
      { title: 'Digital transformation', text: 'Connecting technology, knowledge and resources to build solutions that fit each organization’s transformation goals.' },
      { title: 'Operational optimization', text: 'Aligning systems and processes to cut repetitive work and use resources more efficiently.' },
      { title: 'Sustainable growth', text: 'Building a scalable foundation and creating more opportunities for businesses and the community to work together.' },
    ],
    stepsTitle: 'With you at every stage',
    steps: ['Understanding needs and the current state', 'Proposing a suitable solution', 'Supporting rollout and operation'],
    ask: { title: 'Partner with myH', text: 'Share your needs so myH can advise on a suitable solution.', label: 'Partner with us', ...partner },
  },
  'gia-tri-cot-loi': {
    title: 'Core values',
    note: 'myH JOINT STOCK COMPANY',
    eyebrow: 'WHAT GUIDES US',
    lead: 'Four values that guide myH',
    text: 'Technology, Change, Acceleration and Pioneering shape how myH develops solutions and works with businesses.',
    alt: 'The whole myH team on a team-building trip',
    cardsTitle: 'Values shown in every action',
    cards: [
      { title: 'Technology', text: 'Making technology the foundation of growth, constantly researching, applying and harnessing it to create practical, effective solutions that can adapt to the future.' },
      { title: 'Change', text: 'Adapting proactively, ready to renew how we think and operate, and treating change as the drive to improve our abilities and open new opportunities.' },
      { title: 'Acceleration', text: 'Optimizing resources, raising efficiency and speeding up delivery, turning ideas into action and strategy into real results.' },
      { title: 'Pioneering', text: 'Leading trends, boldly exploring new directions and constantly setting new standards of progress in technology.' },
    ],
    stepsTitle: 'From values to action',
    steps: ['Researching and applying technology to real needs', 'Improving how we operate to deliver more effectively', 'Experimenting proactively and developing new solutions'],
    ask: { text: 'Talk with myH about your needs and partnership opportunities.', label: 'Connect with myH', ...partner },
  },
};

export const topicsEn: Topic[] = topics.map((t) => {
  const en = words[t.path];
  // Keep the images of the Vietnamese cards; only the wording changes.
  return { ...en, path: t.path, image: t.image, cards: en.cards.map((c, i) => ({ ...c, image: t.cards[i].image })) };
});
