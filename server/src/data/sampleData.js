export const DEMO_RESUME = `Asha Menon
asha.menon@example.com | +91 98450 22110 | Bengaluru
https://linkedin.com/in/ashamenon | https://github.com/ashamenon

Summary
Final-year information science student who enjoys building calm, usable interfaces. I have shipped two React projects used by classmates, and I write short notes about what I learn while building them. I am looking for a full stack role where I can keep owning the interface and grow into API work with a patient team.

Skills
JavaScript, HTML, CSS, React, Git, Tailwind CSS, Communication, Teamwork

Experience
Frontend intern, Campus Labs, Bengaluru — May 2025 to July 2025
- Built a React registration page that 180 students used during the college fest
- Reduced form drop-off by 18% after rewriting the error messages with the design club
- Shared weekly progress in Git and paired with a senior student on code review
- Wrote a README so the next intern could run the page locally without a walkthrough

Education
B.E. Information Science, Riverstone Institute of Technology — 2022 to 2026
CGPA 8.6

Projects
Placement notebook
- React and Tailwind CSS app for tracking applications, with filters for status and company
- Published the source on GitHub with a README that explains how to run it locally
- Used by 12 classmates during the placement season to remember interview dates

Fest volunteer portal
- Coordinated a team of 6 volunteers and turned their spreadsheet into a React checklist
- Kept the checklist updated through the week and demoed it to the faculty coordinator
`;

export const SAMPLE_JOBS = [
  {
    seedKey: 'northwind-frontend',
    title: 'Frontend Engineer Intern',
    company: 'Northwind Labs',
    location: 'Bengaluru',
    workplace: 'onsite',
    type: 'internship',
    experienceLevel: 'fresher',
    salaryRange: '₹18,000 – ₹25,000 / month',
    requiredSkills: ['javascript', 'html', 'css', 'react', 'git'],
    preferredSkills: ['tailwind css'],
    description:
      'Northwind Labs builds internal tools for college placement cells. You will pair with a designer to ship small React screens, tidy CSS, and fix bugs students actually hit.\n\nYou will join stand-up, open a pull request every week, and write a short note about what you learned. The internship is a good fit if you have built at least one React project you can explain.',
  },
  {
    seedKey: 'harborstack-backend',
    title: 'Junior Backend Developer',
    company: 'Harborstack',
    location: 'Hyderabad',
    workplace: 'hybrid',
    type: 'full-time',
    experienceLevel: 'junior',
    salaryRange: '₹6 – 9 LPA',
    requiredSkills: ['javascript', 'node.js', 'express', 'mongodb', 'rest apis', 'git'],
    preferredSkills: ['jwt'],
    description:
      'Harborstack stores shipping updates for small warehouses. The team is hiring a junior developer to extend an Express API, write MongoDB queries, and add tests around one existing route.\n\nYou should be comfortable reading someone else\'s code. You do not need production experience, but you do need a project where you designed a REST endpoint.',
  },
  {
    seedKey: 'kite-analyst',
    title: 'Data Analyst',
    company: 'Kite Analytics',
    location: 'Pune',
    workplace: 'onsite',
    type: 'full-time',
    experienceLevel: 'fresher',
    salaryRange: '₹5 – 7 LPA',
    requiredSkills: ['excel', 'sql', 'python', 'data analysis', 'communication'],
    preferredSkills: ['pandas'],
    description:
      'Kite Analytics helps retail chains understand which stores miss their weekly plan. You will clean spreadsheets, write SQL for a question a manager asked, and explain the answer in plain language.\n\nBring a project or coursework where you started with a question rather than a chart.',
  },
  {
    seedKey: 'saffron-fullstack',
    title: 'Full Stack Developer',
    company: 'Saffron Retail Tech',
    location: 'Bengaluru',
    workplace: 'hybrid',
    type: 'full-time',
    experienceLevel: 'junior',
    salaryRange: '₹7 – 10 LPA',
    requiredSkills: ['javascript', 'react', 'node.js', 'express', 'mongodb', 'rest apis'],
    preferredSkills: ['git', 'tailwind css'],
    description:
      'Saffron Retail Tech replaces paper stock counts with a small web app. You will work across a React screen and the Express API behind it, including the MongoDB documents that store a count.\n\nThe team expects you to ask when a requirement is unclear. A full stack college project is enough to start the conversation.',
  },
  {
    seedKey: 'bluepeak-react',
    title: 'React Developer',
    company: 'Bluepeak Systems',
    location: 'Remote',
    workplace: 'remote',
    type: 'full-time',
    experienceLevel: 'junior',
    salaryRange: '₹6 – 8 LPA',
    requiredSkills: ['react', 'javascript', 'css', 'git'],
    preferredSkills: ['typescript', 'tailwind css'],
    description:
      'Bluepeak builds a scheduling tool for tutoring centers. This role is remote within India and focuses on React screens, accessible forms, and careful review of pull requests.\n\nShow us a repository with a README, a clear commit history, and one interface you are proud of.',
  },
  {
    seedKey: 'lumen-java',
    title: 'Junior Software Engineer',
    company: 'Lumen Health',
    location: 'Chennai',
    workplace: 'onsite',
    type: 'full-time',
    experienceLevel: 'fresher',
    salaryRange: '₹5 – 7 LPA',
    requiredSkills: ['java', 'sql', 'git', 'problem solving'],
    preferredSkills: ['spring boot'],
    description:
      'Lumen Health maintains appointment software for clinics. Freshers join a Java team, start with bug fixes, and learn how a SQL report is reviewed before it reaches a clinic manager.\n\nCoursework in Java and a willingness to read an existing codebase matter more than a long list of frameworks.',
  },
  {
    seedKey: 'orbit-qa',
    title: 'QA Automation Intern',
    company: 'OrbitPay',
    location: 'Remote',
    workplace: 'remote',
    type: 'internship',
    experienceLevel: 'fresher',
    salaryRange: '₹15,000 – ₹22,000 / month',
    requiredSkills: ['javascript', 'playwright', 'git', 'rest apis'],
    preferredSkills: ['postman'],
    description:
      'OrbitPay wants an intern who can turn a manual test checklist into a Playwright script. You will also call an API with Postman and describe what a failing response means.\n\nYou should already have written a small automated test, even if it only covered a login form.',
  },
  {
    seedKey: 'fieldnote-ml',
    title: 'Machine Learning Intern',
    company: 'Fieldnote AI',
    location: 'Bengaluru',
    workplace: 'hybrid',
    type: 'internship',
    experienceLevel: 'fresher',
    salaryRange: '₹20,000 – ₹30,000 / month',
    requiredSkills: ['python', 'machine learning', 'pandas', 'sql'],
    preferredSkills: ['git'],
    description:
      'Fieldnote AI prototypes models that sort student feedback. The internship is about clean data, a simple baseline, and an honest note about where the model fails.\n\nBring a notebook you can walk through. The team will ask what you would refuse to automate.',
  },
  {
    seedKey: 'copperline-devops',
    title: 'DevOps Intern',
    company: 'Copperline Logistics',
    location: 'Noida',
    workplace: 'onsite',
    type: 'internship',
    experienceLevel: 'fresher',
    salaryRange: '₹15,000 – ₹20,000 / month',
    requiredSkills: ['linux', 'docker', 'git', 'ci/cd'],
    preferredSkills: ['aws'],
    description:
      'Copperline runs a tracking API for regional warehouses. The intern will containerize a sample service, add a workflow that runs tests, and document the commands a new teammate needs.\n\nPractice on your own machine first. The interview includes reading a short log and saying what you would check next.',
  },
  {
    seedKey: 'pebble-ui',
    title: 'UI Engineer',
    company: 'Pebble Studio',
    location: 'Remote',
    workplace: 'remote',
    type: 'contract',
    experienceLevel: 'junior',
    salaryRange: '₹35,000 – ₹50,000 / month',
    requiredSkills: ['html', 'css', 'react', 'figma', 'tailwind css'],
    preferredSkills: ['javascript'],
    description:
      'Pebble Studio is a three-month contract to turn an approved Figma file into a responsive React interface. You will work directly with the designer and keep spacing, type, and states faithful to the file.\n\nA portfolio link is required. Course-only screenshots are a weak substitute for a page you deployed or can run.',
  },
  {
    seedKey: 'arcadia-node',
    title: 'Node.js Developer',
    company: 'Arcadia Campus',
    location: 'Mumbai',
    workplace: 'hybrid',
    type: 'full-time',
    experienceLevel: 'junior',
    salaryRange: '₹6 – 8 LPA',
    requiredSkills: ['node.js', 'express', 'mongodb', 'jwt', 'rest apis'],
    preferredSkills: ['mongoose', 'git'],
    description:
      'Arcadia Campus builds a portal where students track workshop attendance. You will add authenticated routes, store sessions carefully, and keep error messages useful.\n\nBe ready to explain why a password hash is stored and why a token should not be readable by every script on the page.',
  },
  {
    seedKey: 'nimbus-analyst',
    title: 'Product Analyst Intern',
    company: 'Nimbus Learning',
    location: 'Remote',
    workplace: 'remote',
    type: 'internship',
    experienceLevel: 'fresher',
    salaryRange: '₹12,000 – ₹18,000 / month',
    requiredSkills: ['excel', 'sql', 'communication', 'problem solving'],
    preferredSkills: ['data analysis'],
    description:
      'Nimbus Learning wants an intern to study where learners drop out of a short course. You will use Excel and SQL, then write a one-page note a product manager can act on.\n\nThe interview is a small dataset and a conversation about what you would measure first.',
  },
];
