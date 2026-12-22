export const HERO = {
  name: 'Nitish Singh',
  headline: 'Full-Stack Developer | Applied AI & Machine Learning',
  tagline:
    'I build full-stack applications, intelligent developer tools, and practical software that solves real problems.',
  location: 'Bengaluru, India',
  affiliation: 'PW Institute of Innovation · B.Tech CS (2025–2029)',
};

export const PROJECT_FILTERS = [
  { id: 'all', label: 'All Work' },
  { id: 'full-stack', label: 'Full-Stack' },
  { id: 'ai-ml', label: 'Applied AI & RL' },
  { id: 'dev-tools', label: 'Developer Tools' },
  { id: 'robotics', label: 'Robotics' },
];

export const PROJECTS = [
  {
    id: 'ai-tutor',
    number: '01',
    title: 'AI Tutor',
    category: 'AI / Full-Stack Development',
    filters: ['full-stack', 'ai-ml'],
    image: '/projects/ai-tutor.jpg',
    imageAlt: 'Studio laptop displaying dark data structures and algorithm visualization interface for AI Tutor',
    description:
      'An AI-powered DSA learning platform built around Socratic tutoring, adaptive learning, and interactive programming practice.',
    highlights: [
      'Built versioned REST APIs and Server-Sent Events (SSE) for interactive tutoring workflows.',
      'Integrated Gemini and OpenAI-compatible model providers.',
      'Developed 36 deterministic code simulators, 61 structured lessons, and 55 practice problems.',
      'Implemented authentication, learner progress tracking, and adaptive learning flows.',
      'Deployed the application on a GCP VM using Docker Compose and Caddy.',
    ],
    tags: ['Python', 'FastAPI', 'SQLAlchemy', 'Gemini API', 'PostgreSQL', 'Docker', 'Redis'],
    github: 'https://github.com/nitishsingh10/AI-tutor',
    liveDemo: 'https://ai-tutor-bay-six.vercel.app/',
  },
  {
    id: 'dbworkspace',
    number: '02',
    title: 'DbWorkspace',
    category: 'Developer Tools / Database Engineering',
    filters: ['full-stack', 'dev-tools'],
    image: '/projects/dbworkspace.jpg',
    imageAlt: 'Studio titanium display showing dark multi-engine database schema and table workspace for DbWorkspace',
    description:
      'A desktop database workspace designed for learning and everyday SQL/NoSQL development, managing real local OS database servers (MySQL, PostgreSQL, MongoDB, Redis), SQLite, Docker, and remote connections.',
    highlights: [
      'Download and manage real local OS database processes (MySQL, PostgreSQL, MongoDB, Redis) directly from the app.',
      'Auto-discovers running Docker containers and supports direct URL/credential connections.',
      'Developed workflows for SQL queries, inline table editing, SQL/CSV import, and ER schema exploration.',
      'Created a multi-panel desktop studio with customizable themes and live connection URIs.',
    ],
    tags: ['React', 'TypeScript', 'Node.js', 'Tauri', 'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis'],
    github: 'https://github.com/nitishsingh10/DbWorkspace',
    liveDemo: 'https://tools.nitishsingh.in/',
    liveLabel: 'Download & Site',
  },
  {
    id: 'codedna',
    number: '03',
    title: 'CodeDNA',
    category: 'Applied AI / Developer Tools',
    filters: ['full-stack', 'ai-ml', 'dev-tools'],
    image: '/projects/codedna.jpg',
    imageAlt: 'Editorial studio render of translucent code architecture panes and glowing DNA helix for CodeDNA',
    description:
      'An AI-powered developer learning platform that analyses GitHub repositories and turns codebases into personalised learning experiences.',
    highlights: [
      'Converts codebase structure and source code into contextual learning material.',
      'Uses AI to generate quizzes, coding challenges, and personalised learning experiences.',
      'Focuses on helping developers understand unfamiliar repositories.',
    ],
    tags: ['Next.js', 'TypeScript', 'React', 'Gemini API', 'OpenAI-compatible APIs', 'Tailwind CSS'],
    github: 'https://github.com/nitishsingh10/Code-DNA',
    liveDemo: 'https://codedna2.vercel.app/',
  },
  {
    id: 'playdoom',
    number: '04',
    title: 'PlayDoom',
    category: 'Applied AI / Deep Reinforcement Learning / Hackathon',
    event: 'Yugaantar 2026 - DevForge, Track 1',
    filters: ['ai-ml'],
    image: '/projects/playdoom.jpg',
    imageAlt: 'Curved studio monitor displaying deep reinforcement learning raycast corridor and policy waves for PlayDoom',
    description:
      'A team-built autonomous agent project exploring deep reinforcement learning in the classic DOOM environment.',
    highlights: [
      'Contributed to a custom actor-critic policy using Proximal Policy Optimization (PPO).',
      'Worked on spatial observations involving raycasts, visible entities, and player state.',
      'Contributed to training, checkpointing, and evaluation workflows.',
    ],
    tags: ['Python', 'PyTorch', 'PPO', 'ViZDoom', 'CUDA'],
    github: 'https://github.com/nitishsingh10/playDoom',
  },
  {
    id: 'gbi-banking',
    number: '05',
    title: 'GBI Banking System',
    category: 'Backend Development / Full-Stack Development',
    filters: ['full-stack'],
    image: '/projects/gbi-banking.jpg',
    imageAlt: 'Studio render of matte-black smartphone and frosted verification glass card on slate for GBI Banking System',
    description:
      'A banking application demonstrating authentication, OTP verification, and secure backend workflows.',
    highlights: [
      'Implemented JWT authentication using HTTP-only cookies.',
      'Integrated Brevo-based OTP verification.',
      'Used bcrypt-based OTP hashing and rate limiting.',
      'Connected Express APIs with MongoDB and a JavaScript frontend.',
    ],
    tags: ['JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Brevo', 'bcrypt'],
    github: 'https://github.com/nitishsingh10/Banking-system',
    liveDemo: 'https://yourgbi.nitishsingh.in/',
  },
  {
    id: 'line-following-robot',
    number: '06',
    title: 'Line-Following Robot',
    category: 'Robotics / Embedded Systems',
    status: 'Ongoing Project',
    filters: ['robotics'],
    image: '/projects/line-following-robot.jpg',
    imageAlt: 'Macro studio photograph of matte-black ESP32 line-following robot chassis with glowing infrared sensor array',
    description:
      'A sensor-based autonomous line-following robot being developed as part of the Robotics Club.',
    highlights: [
      'Working on sensor integration and calibration.',
      'Developing motor control and PID-based line-following behaviour.',
      'Exploring embedded systems, electronics, and real-world hardware debugging.',
    ],
    tags: ['ESP32', 'C++', 'RLS-08 8-channel line sensor', 'ADS1115 ADC', 'L298N motor driver', 'PID control'],
  },
];

export const SKILLS = [
  {
    id: 'languages',
    category: 'Programming Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'C++', 'Java', 'C', 'SQL'],
  },
  {
    id: 'frontend',
    category: 'Frontend Development',
    items: ['React', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS'],
  },
  {
    id: 'backend',
    category: 'Backend Development',
    items: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs', 'Server-Sent Events'],
  },
  {
    id: 'databases',
    category: 'Databases',
    items: ['MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'SQLAlchemy'],
  },
  {
    id: 'ai-ml',
    category: 'Applied AI & Machine Learning',
    items: ['PyTorch', 'Deep Reinforcement Learning', 'PPO', 'Gemini API', 'OpenAI-compatible APIs', 'LLM Integration'],
  },
  {
    id: 'tools',
    category: 'Tools & Infrastructure',
    items: ['Git', 'GitHub', 'Docker', 'Vercel', 'Google Cloud Platform'],
  },
];

export const EDUCATION = {
  institution: 'PW Institute of Innovation',
  degree: 'B.Tech in Computer Science',
  period: '2025–2029 (Expected)',
  location: 'Bengaluru, India',
  semesters: [
    { label: 'Semester 1 GPA', score: '8.0/10' },
    { label: 'Semester 2 GPA', score: '9.3/10' },
  ],
};

export const LEADERSHIP = [
  {
    id: 'tech-club',
    role: 'Tech Club - Core Member',
    organization: 'PW Institute of Innovation',
    points: [
      'Contribute to technical discussions and collaborative development.',
      'Participate in organising and supporting technical activities.',
    ],
  },
  {
    id: 'robotics-club',
    role: 'Robotics Club - Core Member',
    organization: 'PW Institute of Innovation',
    points: [
      'Actively contribute to the development of a line-following robot.',
      'Participate in robotics-related workshops and technical activities.',
      'Explore embedded systems, sensors, motor control, and practical hardware development.',
    ],
  },
  {
    id: 'hackathons',
    role: 'Hackathons',
    organization: 'Applied AI & Software Builds',
    points: [
      'Participated in AI and software-focused hackathon projects.',
      'Contributed to PlayDoom at Yugaantar 2026 - DevForge.',
    ],
  },
];

export const CONTACT = {
  location: 'Bengaluru, India',
  email: 'connect@nitishsingh.in',
  phone: '+91 93214 83542',
  phoneHref: 'tel:+919321483542',
  linkedin: 'https://www.linkedin.com/in/nitishsingh100',
  github: 'https://github.com/nitishsingh10',
};
