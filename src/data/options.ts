// Option lists for forms (onboarding, edit profile, filters). Replaced by Supabase tables later.
export const SKILLS = [
  'UI/UX Design', 'Software Development', 'Mobile Development', 'Data & AI', 'Marketing',
  'Accounting & Finance', 'Medicine', 'Teaching', 'Law', 'Engineering', 'Photography',
  'Handicrafts', 'Cooking', 'Writing', 'Business', 'Agriculture',
];

export const OFFERS = [
  'Job referrals', 'Mentoring', 'Career advice', 'Study abroad advice', 'Portfolio reviews',
  'Relocation tips', 'Housing tips', 'Business introductions', 'Exam guidance',
];

export const NEEDS = [
  'A job', 'Freelance clients', 'A mentor', 'Co-founder', 'Housing',
  'Study abroad advice', 'Business partners', 'Buyers for my work', 'New friends',
];

export const LANGUAGES = ['Kashmiri', 'Urdu', 'English', 'Hindi', 'Arabic'];

export const DISTRICTS = [
  'Anantnag', 'Bandipora', 'Baramulla', 'Budgam', 'Ganderbal', 'Kulgam', 'Kupwara',
  'Pulwama', 'Shopian', 'Srinagar', 'Jammu', 'Other',
];

export const PROFESSIONS = [
  'Student', 'Software Engineer', 'UX Designer', 'Doctor', 'Teacher', 'Accountant',
  'Artisan', 'Entrepreneur', 'Photographer', 'Marketer',
];

// Cities are suggestions only. City level is the finest location we ever store.
export const COUNTRIES: Record<string, string[]> = {
  India: ['Srinagar', 'Jammu', 'Delhi', 'Mumbai', 'Bengaluru'],
  'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam'],
  UAE: ['Dubai', 'Abu Dhabi', 'Sharjah'],
  'United Kingdom': ['London', 'Birmingham', 'Manchester'],
  Canada: ['Toronto', 'Vancouver'],
  'United States': ['New York', 'San Francisco', 'Houston'],
  Pakistan: ['Islamabad', 'Lahore'],
};
