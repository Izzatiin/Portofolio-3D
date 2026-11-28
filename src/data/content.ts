// All site copy lives here. Items marked TODO are placeholders the owner must fill in.

export const FACEBOOK_URL = 'https://www.facebook.com/USERNAME_TODO'; // TODO: real username (old link had a space and was invalid)
export const CV_URL = ''; // TODO: path/URL of the CV file. The "Download CV" button stays hidden while empty.

export const EMAILJS = {
  publicKey: 'sm08AnEPv9i2Vfjzu',
  serviceId: 'service_jtnlzjh',
  templateId: 'template_1g0ebr8',
};

export const profile = {
  name: 'Mohammad Nawfal Arfa',
  greeting: "Hello, I'm",
  headline: 'Computer Science',
  roles: ['Developer', 'LuaU', 'Roblox Studio', 'Code Explorer', 'AI Explorer', 'Blender'],
  quote: 'Expanding skills and discovering new ways to innovate',
  email: 'nawfalarfa14@gmail.com',
  phone: '+62 812-4457-3773',
  location: 'Kota Gorontalo',
};

export const socials = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/nawfal-arfa-496b3930b/' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/izzatiin_/' },
  { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/+6281244573773' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/Izzatiin' },
  { id: 'facebook', label: 'Facebook', href: FACEBOOK_URL },
].filter((s) => !s.href.includes('_TODO'));

export const about = {
  text: "I'm Nawfal, a linguistics student with a deep curiosity for language, meaning, and communication and a passion for coding. I enjoy exploring how language and technology intersect, from scripting and game development to creative software projects.",
  skills: ['HTML5', 'LuaU', 'JavaScript', 'Game Systems Development', 'Environment Design', 'UI/UX'],
  spec: {
    name: 'Mohammad Nawfal Arfa',
    role: 'Developer',
    passion: 'Expanding skills and discovering new ways to innovate',
  },
};

export const projects = [
  {
    title: 'Temura — Roblox Experience',
    text: 'An atmospheric exploration game built in Roblox. Sail across vast islands, explore serene waters, and uncover hidden secrets in a living world crafted for solo and multiplayer adventures.',
    tech: ['Roblox Studio', 'LuaU', 'Blender'],
    image: '/img/cleveroad.webp',
    links: [
      { label: 'Play Game', href: 'https://www.roblox.com/games/94070768157944/Alpha-Temura' },
      { label: 'Devlog', href: 'https://www.roblox.com/users/1718075734/profile' },
    ],
  },
  {
    title: 'Portfolio Pertama Website',
    text: 'An interactive portfolio website with animations and responsive design to showcase work.',
    tech: ['HTML', 'CSS'],
    image: '/img/pf.webp',
    links: [
      { label: 'Live demo', href: 'https://izzatiin.github.io/website-nawfalarfa/' },
      { label: 'Github', href: 'https://github.com/Izzatiin' },
    ],
  },
];

// TODO: no career/education data existed. Add real entries (placeholder: false) and the section appears.
export const timeline: { period: string; title: string; place: string; placeholder: boolean }[] = [
  { period: 'TODO', title: 'TODO: role or degree', place: 'TODO: organisation', placeholder: true },
];

export const techStack = [
  { name: 'HTML5', icon: '/icons/html5.png' },
  { name: 'CSS3', icon: '/icons/css3.png' },
  { name: 'JavaScript', icon: '/icons/javascript.png' },
  { name: 'React', icon: '/icons/react.png' },
  { name: 'Node.js', icon: '/icons/nodejs.png' },
  { name: 'Python', icon: '/icons/python.png' },
  { name: 'Git', icon: '/icons/git.png' },
];

// idle/hello/extra: clip names inside each model (hello = greeting wave, extra = occasional gestures).
export const characters = [
  { id: 'Hoodie', label: 'Hoodie', accent: '#f0662b', idle: 'Idle_Neutral', hello: 'Wave', extra: ['Interact'] },
  { id: 'Casual', label: 'Casual', accent: '#f4b81f', idle: 'Idle_Neutral', hello: 'Wave', extra: ['Interact'] },
  { id: 'Woman', label: 'Woman', accent: '#ff7d92', idle: 'Female_Idle', hello: 'Female_Clapping', extra: ['Female_Clapping'] },
  { id: 'Business', label: 'Business', accent: '#86cf4f', idle: 'Idle_Neutral', hello: 'Wave', extra: ['Interact'] },
] as const;

export type CharacterId = (typeof characters)[number]['id'];
