// Canonical skill names are lowercase. Job posts, resumes, and the profile
// all pass through canonicalSkill() so "ReactJS" and "react" count as one skill.

export const SKILLS = [
  'javascript',
  'typescript',
  'python',
  'java',
  'c++',
  'c#',
  'html',
  'css',
  'tailwind css',
  'bootstrap',
  'react',
  'next.js',
  'angular',
  'vue',
  'redux',
  'node.js',
  'express',
  'mongodb',
  'mongoose',
  'postgresql',
  'mysql',
  'sql',
  'redis',
  'rest apis',
  'graphql',
  'docker',
  'kubernetes',
  'aws',
  'git',
  'github',
  'linux',
  'pandas',
  'numpy',
  'excel',
  'power bi',
  'tableau',
  'figma',
  'jest',
  'playwright',
  'django',
  'flask',
  'spring boot',
  'php',
  'firebase',
  'jwt',
  'ci/cd',
  'postman',
  'agile',
  'data analysis',
  'machine learning',
  'communication',
  'teamwork',
  'problem solving',
];

const ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  reactjs: 'react',
  'react.js': 'react',
  node: 'node.js',
  nodejs: 'node.js',
  'node.js': 'node.js',
  'express.js': 'express',
  expressjs: 'express',
  mongo: 'mongodb',
  'mongo db': 'mongodb',
  postgres: 'postgresql',
  py: 'python',
  nextjs: 'next.js',
  next: 'next.js',
  tailwind: 'tailwind css',
  tailwindcss: 'tailwind css',
  powerbi: 'power bi',
  'power-bi': 'power bi',
  ml: 'machine learning',
  rest: 'rest apis',
  'rest api': 'rest apis',
  'restful apis': 'rest apis',
  restful: 'rest apis',
  html5: 'html',
  css3: 'css',
  'ci cd': 'ci/cd',
  cicd: 'ci/cd',
  'problem-solving': 'problem solving',
};

const SKILL_SET = new Set(SKILLS);

export const ROLE_TEMPLATES = [
  {
    name: 'Frontend Developer',
    blurb: 'Interfaces built with HTML, CSS, JavaScript, and React.',
    skills: ['html', 'css', 'javascript', 'react', 'git', 'tailwind css'],
  },
  {
    name: 'Backend Developer',
    blurb: 'APIs, authentication, and databases behind a product.',
    skills: ['javascript', 'node.js', 'express', 'mongodb', 'rest apis', 'git'],
  },
  {
    name: 'Full Stack Developer',
    blurb: 'The interface, the API, and the database in one role.',
    skills: ['javascript', 'react', 'node.js', 'express', 'mongodb', 'rest apis', 'git'],
  },
  {
    name: 'Data Analyst',
    blurb: 'Questions answered with spreadsheets, SQL, and Python.',
    skills: ['excel', 'sql', 'python', 'data analysis', 'communication'],
  },
  {
    name: 'QA Engineer',
    blurb: 'Exploratory testing and automated browser checks.',
    skills: ['javascript', 'playwright', 'git', 'rest apis', 'communication'],
  },
  {
    name: 'Machine Learning Engineer',
    blurb: 'Python, data work, and introductory model building.',
    skills: ['python', 'machine learning', 'pandas', 'sql', 'git'],
  },
  {
    name: 'DevOps Engineer',
    blurb: 'Linux, containers, and a simple delivery pipeline.',
    skills: ['linux', 'docker', 'git', 'ci/cd', 'aws'],
  },
];

const LEARNING = {
  javascript: [
    'Re-implement array methods such as map, filter, and reduce without copying a tutorial.',
    'Explain the event loop in one minute using a fetch call as the example.',
    'Write a small DOM-free script that parses text and prints a summary.',
  ],
  react: [
    'Build a list with add, edit, and delete, keeping state in one component and then splitting it.',
    'Practice when state belongs in a parent versus inside a single input.',
    'Read the React docs page on rendering and describe one bug you have hit.',
  ],
  'node.js': [
    'Create an HTTP server that reads a JSON file and returns one record by id.',
    'Learn how async errors reach Express and why a rejected promise needs a handler.',
    'Explain the difference between a runtime, a framework, and a library using Node and Express.',
  ],
  express: [
    'Build three routes: list, create, and delete, with validation on the create body.',
    'Add one middleware that runs before every route and one that handles errors at the end.',
    'Return the right status codes: 201 for create, 400 for bad input, 404 for a missing record.',
  ],
  mongodb: [
    'Model a one-to-many relationship with a user id stored on each application.',
    'Write a filter, a sort, and a projection for a jobs collection.',
    'Explain an index in plain language and add one on the field you search most.',
  ],
  'rest apis': [
    'Design resource URLs for jobs and applications, using nouns rather than verbs.',
    'Document one request and response pair, including the error shape.',
    'Practice pagination with limit and skip, then explain why a large app would use a cursor.',
  ],
  git: [
    'Make a small change on a branch, write a commit message about why, and merge it.',
    'Use git diff to review your own work before you commit.',
    'Explain what a commit, a branch, and a remote each represent.',
  ],
  html: [
    'Rebuild a simple profile page using headings, lists, and a form with labels.',
    'Check the page with only a keyboard and fix the first focus problem you find.',
    'Read one page of the MDN HTML elements reference and use an element you have not used before.',
  ],
  css: [
    'Lay out a card list with flexbox, then the same list with grid.',
    'Replace fixed widths with a layout that works at 360px and at 1200px.',
    'Create one reusable color and spacing system with custom properties.',
  ],
  'tailwind css': [
    'Build the same card in Tailwind and say which classes control spacing, type, and color.',
    'Extract a repeated button style into a component instead of copying a long class string.',
    'Check contrast of your accent color on both light and dark backgrounds.',
  ],
  sql: [
    'Write SELECT, WHERE, ORDER BY, and a JOIN across students and applications.',
    'Explain the difference between WHERE and HAVING with a tiny example.',
    'Practice grouping application counts by status.',
  ],
  python: [
    'Read a CSV and print the top five values in a column.',
    'Write functions with clear inputs and return values, and test the edge cases.',
    'Use a dictionary to count how often each skill appears in a list.',
  ],
  excel: [
    'Clean a placement sheet with filters, freeze panes, and a pivot table.',
    'Write SUMIF and COUNTIF to summarize applications by status.',
    'Explain a chart you would show a placement officer and why.',
  ],
  'data analysis': [
    'Take a small dataset and write three questions before you calculate anything.',
    'Show a result as a sentence, a table, and a chart, and pick the clearest one.',
    'List the limits of the data so you do not over-claim.',
  ],
  communication: [
    'Rewrite a project bullet so a non-engineer can understand the result.',
    'Record a two-minute story: situation, action, result.',
    'Ask a friend to repeat your point back, and tighten anything they missed.',
  ],
  teamwork: [
    'Describe a disagreement on a project and what you changed after it.',
    'Write a short status update that says what is done, what is blocked, and what is next.',
    'Practice dividing a task so two people can work without overwriting each other.',
  ],
  playwright: [
    'Automate one happy path: open a page, fill a form, and assert the success message.',
    'Add one test for the empty state and one for a validation error.',
    'Explain why a selector tied to visible text can be more stable than a CSS class.',
  ],
  'machine learning': [
    'Split a tiny dataset into train and test and explain why the split matters.',
    'Train a simple baseline and compare it with a majority-class guess.',
    'Describe one way a model can look accurate and still be the wrong tool.',
  ],
  pandas: [
    'Load a CSV, drop empty rows, and compute a group average.',
    'Select rows with boolean filters and explain the result in a sentence.',
    'Save a cleaned table and note what you changed.',
  ],
  linux: [
    'Practice pwd, ls, cd, mkdir, cp, and rm in a folder you created for practice.',
    'Read a log file with less and search inside it.',
    'Explain file permissions in one example, such as a script that will not run.',
  ],
  docker: [
    'Run a database in a container and connect to it from your machine.',
    'Write a Dockerfile that starts a small Node server.',
    'Explain the difference between an image and a container.',
  ],
  'ci/cd': [
    'Add a workflow that runs your tests on every push.',
    'Make the workflow fail when tests fail, and read the log to see why.',
    'Explain what you would want to happen before a change reaches users.',
  ],
  aws: [
    'Learn what a region, an instance, and object storage are, in plain language.',
    'Draw where your React app, API, and database would live.',
    'List the cost and security questions you would ask before deploying.',
  ],
  jwt: [
    'Describe what a token contains and why the signature matters.',
    'Compare an httpOnly cookie with a token stored where page scripts can read it.',
    'Implement login and a protected route on a practice API.',
  ],
};

export function canonicalSkill(raw) {
  const value = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!value) return '';
  if (ALIASES[value]) return ALIASES[value];
  return value;
}

function phrasePresent(text, phrase) {
  if (phrase === 'c++' || phrase === 'c#') {
    return text.toLowerCase().includes(phrase);
  }
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(^|[^a-z0-9+])${escaped}(?=$|[^a-z0-9+])`, 'i');
  return pattern.test(text);
}

export function extractSkills(text) {
  const found = new Set();
  const phrases = [...SKILLS, ...Object.keys(ALIASES)].sort((a, b) => b.length - a.length);
  for (const phrase of phrases) {
    if (phrasePresent(text, phrase)) {
      const canonical = canonicalSkill(phrase);
      if (SKILL_SET.has(canonical)) found.add(canonical);
    }
  }
  return [...found];
}

export function learningTopicsFor(skill) {
  const name = canonicalSkill(skill);
  if (LEARNING[name]) return LEARNING[name];
  const label = name || 'this skill';
  return [
    `Read the official documentation for ${label} and write five bullets in your own words.`,
    `Build a small project that uses ${label} and add it to your resume with a measurable result.`,
    `Practice a two-minute explanation of ${label} that a placement interviewer can follow.`,
  ];
}

export function roleByName(name) {
  return ROLE_TEMPLATES.find((role) => role.name === name) || null;
}

export const GENERAL_KEYWORDS = ['project', 'git', 'team', 'developed', 'built'];
