export const DEFAULT_STUDENT = {
  id: 'STU-2026-0418',
  name: 'Ananya Sharma',
  firstName: 'Ananya',
  email: 'ananya.sharma@demo-university.edu',
  year: 'Year 2 • B.Sc. Computer Science',
  preferredContact: 'Private written request',
  campusResidence: 'Oakridge Hostel, Block C',
  accessibilityPrefs: {
    simpleLanguage: false,
    highContrastFocus: true,
    preferredTone: 'Calm & direct',
  },
};

export const DEMO_STUDENTS = [
  DEFAULT_STUDENT,
  {
    id: 'STU-2026-0512',
    name: 'Rohan Verma',
    firstName: 'Rohan',
    email: 'rohan.verma@demo-university.edu',
    year: 'Year 3 • Mechanical Engineering',
    preferredContact: 'Speak with someone',
  },
  {
    id: 'STU-2026-0609',
    name: 'Maya Chen',
    firstName: 'Maya',
    email: 'maya.chen@demo-university.edu',
    year: 'Year 1 • Economics',
    preferredContact: 'Request a callback',
  },
  {
    id: 'STU-2026-0731',
    name: "Liam O'Connor",
    firstName: 'Liam',
    email: 'liam.oconnor@demo-university.edu',
    year: 'Postgraduate • Data Science',
    preferredContact: 'In-person appointment',
  },
  {
    id: 'STU-2026-0844',
    name: 'Priya Nair',
    firstName: 'Priya',
    email: 'priya.nair@demo-university.edu',
    year: 'Year 2 • Architecture',
    preferredContact: 'Private written request',
  },
  {
    id: 'STU-2026-0915',
    name: 'David Kim',
    firstName: 'David',
    email: 'david.kim@demo-university.edu',
    year: 'Year 4 • Psychology',
    preferredContact: 'Speak with someone',
  },
];

export const STUDENT_BY_ID = Object.fromEntries(
  DEMO_STUDENTS.map((s) => [s.id, s])
);
