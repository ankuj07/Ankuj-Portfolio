import { FiCode, FiLayout, FiDatabase, FiTool, FiCpu, FiLayers } from 'react-icons/fi';
import {
  FaReact,
  FaNodeJs,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaGitAlt,
  FaGithub,
  FaFigma,
} from 'react-icons/fa';
import {
  SiJavascript,
  SiExpress,
  SiMongodb,
  SiTailwindcss,
  SiCplusplus,
  SiMysql,
  SiC,
} from 'react-icons/si';

// Shared category accent colors for the orbit stage pills & filter bar
export const CAT_COLORS = {
  Frontend: '#22D3EE',
  Backend: '#8B5CF6',
  Languages: '#38BDF8',
  'Tools & Core': '#2DD4BF',
};

export const CATEGORIES = ['All', 'Frontend', 'Backend', 'Languages', 'Tools & Core'];

// Single canonical definition for all 17 skills (shared by orbit & CircuitTree)
const SKILL_BY_NAME = {
  'React.js': { name: 'React.js', short: 'React', cat: 'Frontend', ring: 0, icon: FaReact, color: '#61DAFB' },
  'Node.js': { name: 'Node.js', short: 'Node', cat: 'Backend', ring: 0, icon: FaNodeJs, color: '#68A063' },
  MongoDB: { name: 'MongoDB', short: 'MongoDB', cat: 'Backend', ring: 0, icon: SiMongodb, color: '#4DB33D' },
  JavaScript: { name: 'JavaScript', short: 'JS', cat: 'Languages', ring: 0, icon: SiJavascript, color: '#F7DF1E' },
  'Express.js': { name: 'Express.js', short: 'Express', cat: 'Backend', ring: 0, icon: SiExpress, color: '#E2E8F0' },
  'Tailwind CSS': { name: 'Tailwind CSS', short: 'Tailwind', cat: 'Frontend', ring: 0, icon: SiTailwindcss, color: '#38BDF8' },

  HTML5: { name: 'HTML5', short: 'HTML', cat: 'Frontend', ring: 1, icon: FaHtml5, color: '#E34F26' },
  CSS3: { name: 'CSS3', short: 'CSS', cat: 'Frontend', ring: 1, icon: FaCss3Alt, color: '#2965F1' },
  'C++': { name: 'C++', short: 'C++', cat: 'Languages', ring: 1, icon: SiCplusplus, color: '#659AD2' },
  Python: { name: 'Python', short: 'Python', cat: 'Languages', ring: 1, icon: FaPython, color: '#FFD43B' },
  C: { name: 'C', short: 'C', cat: 'Languages', ring: 1, icon: SiC, color: '#A8B9CC' },
  MySQL: { name: 'MySQL', short: 'MySQL', cat: 'Backend', ring: 1, icon: SiMysql, color: '#38BDF8' },
  Git: { name: 'Git', short: 'Git', cat: 'Tools & Core', ring: 1, icon: FaGitAlt, color: '#F05032' },
  GitHub: { name: 'GitHub', short: 'GitHub', cat: 'Tools & Core', ring: 1, icon: FaGithub, color: '#F8FAFC' },
  Figma: { name: 'Figma', short: 'Figma', cat: 'Tools & Core', ring: 1, icon: FaFigma, color: '#A78BFA' },
  DSA: { name: 'DSA', short: 'DSA', cat: 'Tools & Core', ring: 1, icon: FiCpu, color: '#2DD4BF' },
  OOPs: { name: 'OOPs', short: 'OOPs', cat: 'Tools & Core', ring: 1, icon: FiLayers, color: '#22D3EE' },
};

// Exact concentric orbit order (inner 6 core + outer 11 languages/web/tools)
export const ORBIT_SKILLS = [
  'React.js',
  'Node.js',
  'MongoDB',
  'JavaScript',
  'Express.js',
  'Tailwind CSS',
  'HTML5',
  'CSS3',
  'C++',
  'Python',
  'C',
  'MySQL',
  'Git',
  'GitHub',
  'Figma',
  'DSA',
  'OOPs',
].map((name) => SKILL_BY_NAME[name]);

// Exact 4-column CircuitTree grouping (preserves existing cyan/cyan/violet/violet laser palette)
export const SKILL_TREES = [
  {
    category: 'Languages',
    filterId: 'Languages',
    subtitle: 'Core Programming',
    icon: FiCode,
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.85)',
    bloom: 'rgba(34, 211, 238, 0.16)',
    laserGrad: 'linear-gradient(90deg, #22d3ee 0%, #38bdf8 55%, #0ea5e9 100%)',
    colOffsetMs: 0,
    items: ['C++', 'Python', 'C', 'JavaScript'].map((name) => SKILL_BY_NAME[name]),
  },
  {
    category: 'Frontend',
    filterId: 'Frontend',
    subtitle: 'UI & Experience',
    icon: FiLayout,
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.85)',
    bloom: 'rgba(34, 211, 238, 0.16)',
    laserGrad: 'linear-gradient(90deg, #2dd4bf 0%, #22d3ee 55%, #38bdf8 100%)',
    colOffsetMs: 420,
    items: ['HTML5', 'CSS3', 'React.js', 'Tailwind CSS'].map((name) => SKILL_BY_NAME[name]),
  },
  {
    category: 'Backend & Database',
    filterId: 'Backend',
    subtitle: 'APIs & Persistence',
    icon: FiDatabase,
    color: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.88)',
    bloom: 'rgba(167, 139, 250, 0.18)',
    laserGrad: 'linear-gradient(90deg, #a78bfa 0%, #8b5cf6 55%, #6366f1 100%)',
    colOffsetMs: 840,
    items: ['Node.js', 'Express.js', 'MongoDB', 'MySQL'].map((name) => SKILL_BY_NAME[name]),
  },
  {
    category: 'Tools & Core',
    filterId: 'Tools & Core',
    subtitle: 'Workflow & CS',
    icon: FiTool,
    color: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.88)',
    bloom: 'rgba(167, 139, 250, 0.18)',
    laserGrad: 'linear-gradient(90deg, #8b5cf6 0%, #a78bfa 55%, #818cf8 100%)',
    colOffsetMs: 1260,
    items: ['Git', 'GitHub', 'Figma', 'DSA', 'OOPs'].map((name) => SKILL_BY_NAME[name]),
  },
];
