export interface LmsClass {
  id: string;
  subject: string;
  grade: string;
  teacher: string;
  schedule: string;
  fee: string;
}

export const MOCK_CLASSES: LmsClass[] = [
  {
    id: 'mock-maths-2026',
    subject: 'සංයුක්ත ගණිතය (Combined Maths)',
    grade: '2026 A/L',
    teacher: 'චමත් දිසානායක',
    schedule: 'සෑම සෙනසුරාදාම පෙ.ව. 8.00 - 12.00',
    fee: 'රු. 2,500 / මාසිකව',
  },
  {
    id: 'mock-physics-2026',
    subject: 'භෞතික විද්‍යාව (Physics)',
    grade: '2026 A/L',
    teacher: 'නුවන් පෙරේරා',
    schedule: 'සෑම ඉරිදාම ප.ව. 2.00 - 5.30',
    fee: 'රු. 2,500 / මාසිකව',
  },
];
