// Mock data for front-end work. Replaced by Supabase queries later.
import type { ProfileLinks } from '@/lib/links';

export type Person = ProfileLinks & {
  id: string;
  name: string;
  headline: string;
  profession: string;
  city: string;
  country: string;
  district: string;
  skills: string[];
  offers: string[];
  needs: string[];
  verified: boolean;
  /** Set to 'pending' while an admin review is open. Not verified and not pending shows nothing. */
  verification?: 'pending';
  languages?: string[];
  /** Missing means visible to members. 'hidden' people never appear in search. */
  visibility?: 'members' | 'hidden';
};

export type Group = {
  id: string;
  name: string;
  description: string;
  kind: 'city' | 'profession' | 'interest';
  members: number;
};

export const PEOPLE: Person[] = [
  { id: '1', name: 'Aamir Dar', headline: 'Senior UX designer in fintech', profession: 'UX Designer', city: 'Riyadh', country: 'Saudi Arabia', district: 'Srinagar', languages: ['Kashmiri', 'English', 'Urdu'], skills: ['UI/UX Design', 'Figma'], offers: ['Portfolio reviews', 'Design mentoring'], needs: ['Freelance clients'], verified: true, website: 'https://example.com/aamir', linkedin: 'https://linkedin.com/in/example-aamir', instagram: 'https://instagram.com/example', cv: 'https://example.com/cv/aamir-dar.pdf' },
  { id: '2', name: 'Dr. Sana Mir', headline: 'Pediatrician, happy to guide medical students', profession: 'Doctor', city: 'Toronto', country: 'Canada', district: 'Baramulla', languages: ['Kashmiri', 'English'], skills: ['Medicine'], offers: ['Study abroad advice', 'Exam guidance'], needs: [], verified: true, linkedin: 'https://linkedin.com/in/example-sana', facebook: 'https://facebook.com/example' },
  { id: '3', name: 'Bilal Khan', headline: 'Full-stack developer, remote', profession: 'Software Engineer', city: 'Dubai', country: 'UAE', district: 'Anantnag', languages: ['Kashmiri', 'Urdu', 'Arabic'], skills: ['Software Development', 'Mobile Development'], offers: ['Job referrals', 'Code reviews'], needs: ['Co-founder'], verified: true, website: 'https://example.com/bilal', linkedin: 'https://linkedin.com/in/example-bilal', cv: 'https://example.com/cv/bilal-khan.pdf' },
  { id: '4', name: 'Mehvish Shah', headline: 'Pashmina and papier-mâché artisan', profession: 'Artisan', city: 'Srinagar', country: 'India', district: 'Srinagar', skills: ['Handicrafts'], offers: ['Custom orders', 'Wholesale'], needs: ['International buyers'], verified: true, website: 'https://example.com/shop', instagram: 'https://instagram.com/example', facebook: 'https://facebook.com/example' },
  { id: '5', name: 'Tariq Lone', headline: 'Chartered accountant, Gulf markets', profession: 'Accountant', city: 'Riyadh', country: 'Saudi Arabia', district: 'Kupwara', skills: ['Accounting & Finance'], offers: ['Career advice', 'Job referrals'], needs: [], verified: true },
  { id: '6', name: 'Zainab Qazi', headline: 'Data scientist at a London startup', profession: 'Data Scientist', city: 'London', country: 'United Kingdom', district: 'Pulwama', skills: ['Data & AI'], offers: ['Mentoring', 'Visa and UK relocation tips'], needs: [], verified: true },
  { id: '7', name: 'Irfan Bhat', headline: 'Photographer and travel storyteller', profession: 'Photographer', city: 'Srinagar', country: 'India', district: 'Ganderbal', skills: ['Photography'], offers: ['Photo shoots', 'Workshops'], needs: ['Brand projects'], verified: true },
  { id: '8', name: 'Rubina Wani', headline: 'Marketing lead, e-commerce', profession: 'Marketer', city: 'Dubai', country: 'UAE', district: 'Budgam', skills: ['Marketing'], offers: ['Job referrals', 'Marketing help'], needs: [], verified: true },
  { id: '10', name: 'Nadia Rather', headline: 'Product manager, new to the community', profession: 'Product Manager', city: 'Toronto', country: 'Canada', district: 'Sopore', languages: ['Kashmiri', 'English'], skills: ['Product Management'], offers: ['Interview prep'], needs: ['Mentors'], verified: false, verification: 'pending' },
  { id: '9', name: 'Hidden Example', headline: 'Opted out of search', profession: 'Teacher', city: 'Riyadh', country: 'Saudi Arabia', district: 'Shopian', skills: ['Teaching'], offers: [], needs: [], verified: false, visibility: 'hidden' },
];

export const GROUPS: Group[] = [
  { id: 'g1', name: 'Kashmiris in Riyadh', description: 'Meetups, housing tips and jobs for Kashmiris in Saudi Arabia.', kind: 'city', members: 412 },
  { id: 'g2', name: 'Kashmiri Designers', description: 'UI/UX, graphic and product designers sharing work and gigs.', kind: 'profession', members: 188 },
  { id: 'g3', name: 'Kashmiris in Dubai', description: 'Community, business and events across the UAE.', kind: 'city', members: 356 },
  { id: 'g4', name: 'Doctors of Kashmir', description: 'Doctors and medical students: guidance, exams, jobs.', kind: 'profession', members: 241 },
  { id: 'g5', name: 'Kashmiri Artisans Market', description: 'Handicrafts, pashmina and saffron: buy and sell direct.', kind: 'interest', members: 97 },
  { id: 'g6', name: 'Kashmiris in Toronto', description: 'Newcomer support and community in Canada.', kind: 'city', members: 143 },
];

export const ME: Person = {
  id: 'me', name: 'Yasir Nabi', headline: 'UX manager', profession: 'UX Manager', city: 'Riyadh', country: 'Saudi Arabia',
  district: 'Srinagar', skills: ['UI/UX Design', 'Product Design'], offers: ['Design mentoring', 'Portfolio reviews'],
  needs: ['Senior designers'], verified: true,
  website: 'https://example.com/yasir', linkedin: 'https://linkedin.com/in/example-yasir', instagram: 'https://instagram.com/example', cv: 'https://example.com/cv/yasir-nabi.pdf',
};
