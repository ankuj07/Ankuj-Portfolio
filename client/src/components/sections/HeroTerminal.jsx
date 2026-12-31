import { useState, useEffect, useRef } from 'react';
import { FiMaximize2, FiMinimize2 } from 'react-icons/fi';

const RESUME_DATA = {
  whoami: 'MERN Stack Developer — Ankuj Matre',
  stack: 'MongoDB • Express • React • Node',
  about:
    "Hi! I'm Ankuj Matre, B.Tech (CSE) 2026 & MERN Stack Developer crafting clean full-stack and AI web apps.",
  skills:
    'Languages: C++, Python, C, JavaScript\nFrontend: HTML5, CSS3, React.js, Tailwind CSS\nBackend & DB: Node.js, Express.js, MongoDB, MySQL\nTools: Git, GitHub, Figma, DSA, OOPs',
  projects:
    "1. EduSaarthi — MERN Educational Platform\n2. Thumblify — Stability AI Thumbnail Generator\nType 'projects 1' or 'projects 2' for details.",
  'projects 1':
    'EduSaarthi:\nFull-stack MERN hub with RESTful APIs (Node.js, Express, MongoDB) & mobile-first React UI.',
  'projects 2':
    'Thumblify:\nAI thumbnail generator powered by Stability AI SDXL, React Hooks & Tailwind CSS.',
  education:
    '• B.Tech CSE — RITS Bhopal (2022–2026) | 7.4 CGPA\n• Class 12th (2022) — 78%\n• Class 10th (2020) — 89%',
  achievements:
    '• AINCAT 2025 — All India Rank 3379\n• TCS iON — Certified in Communication Skills (2024)',
  contact:
    'Email: ankujmatre@gmail.com\nPhone: +91 7692821435\nLocation: Bhopal, MP, India',
  social:
    'GitHub: github.com/ankuj07\nLinkedIn: linkedin.com/in/ankuj-matre\nLeetCode: leetcode.com/u/ankuj07',
  help: `Commands:
  whoami       - Quick intro
  stack        - Core MERN stack
  about        - About me
  skills       - Technical skills
  projects     - My projects
  education    - Academic timeline
  achievements - Ranks & certs
  contact      - Email & phone
  social       - Social profiles
  resume       - Download resume
  clear        - Clear screen`,
};

const WELCOME_OUTPUT = "MERN Stack Developer\nType 'help' for all commands.";

function Typewriter({ text, onComplete, speed = 14 }) {
  const [displayed, setDisplayed] = useState('');
  const cbRef = useRef(onComplete);

  useEffect(() => {
    cbRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        cbRef.current?.();
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return <span>{displayed}</span>;
}

export default function HeroTerminal() {
  const [history, setHistory] = useState([
    { id: 1, type: 'input', content: 'whoami', isAnimated: false },
    { id: 2, type: 'output', content: WELCOME_OUTPUT, isAnimated: false },
  ]);
  const [input, setInput] = useState('');
  const [commandQueue, setCommandQueue] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hasSeenHelp, setHasSeenHelp] = useState(false);

  const idRef = useRef(3);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const nextId = () => {
    const val = idRef.current;
    idRef.current += 1;
    return val;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, input, isTyping]);

  const focusInput = () => {
    if (!isTyping) inputRef.current?.focus({ preventScroll: true });
  };

  const triggerResetWithTyping = () => {
    setHasSeenHelp(false);
    setInput('');
    setIsTyping(true);
    const inputId = nextId();
    const outId = nextId();
    // Show > whoami first, then type out the intro lines one character at a time
    setHistory([{ id: inputId, type: 'input', content: 'whoami', isAnimated: false }]);
    setTimeout(() => {
      setHistory([
        { id: inputId, type: 'input', content: 'whoami', isAnimated: false },
        { id: outId, type: 'output', content: WELCOME_OUTPUT, isAnimated: true },
      ]);
    }, 180);
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim().toLowerCase();

    if (trimmed === 'clear') {
      triggerResetWithTyping();
      return;
    }

    setHistory((prev) => [...prev, { id: nextId(), type: 'input', content: raw, isAnimated: false }]);
    if (raw.trim()) setCommandQueue((prev) => [...prev, raw]);
    setHistoryIndex(-1);
    setInput('');

    if (trimmed === '') return;

    if (trimmed === 'help') {
      setHasSeenHelp(true);
    }

    if (trimmed === 'resume') {
      setIsTyping(true);
      setHistory((prev) => [
        ...prev,
        { id: nextId(), type: 'output', content: 'Downloading Ankuj_Matre_Resume.pdf...', isAnimated: true },
      ]);
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = '/Ankuj_Matre_Resume.pdf';
        link.download = 'Ankuj_Matre_Resume.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, 900);
      return;
    }

    const response = RESUME_DATA[trimmed];
    setIsTyping(true);
    setHistory((prev) => [
      ...prev,
      {
        id: nextId(),
        type: 'output',
        content: response || `command not found: ${trimmed}. Type 'help'.`,
        isAnimated: true,
      },
    ]);
  };

  const handleTypingDone = (id) => {
    setHistory((prev) => {
      const latest = prev[prev.length - 1];
      if (latest && latest.id === id) {
        setIsTyping(false);
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 40);
      }
      return prev;
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!commandQueue.length) return;
      const next = historyIndex === -1 ? commandQueue.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(commandQueue[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const next = historyIndex + 1;
      if (next >= commandQueue.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(next);
        setInput(commandQueue[next]);
      }
    }
  };

  // Terminal stays compact and capped cleanly below the fixed navbar height
  const dynamicHeight = expanded ? 330 : Math.min(290, 185 + Math.max(0, history.length - 2) * 28);

  return (
    <div
      onClick={focusInput}
      style={{ height: `${dynamicHeight}px` }}
      className={`scroll-mt-24 rounded-2xl bg-[#0B1224]/[0.86] backdrop-blur-xl border border-[#2DD4BF]/40 shadow-[0_22px_55px_-16px_rgba(0,0,0,0.8),0_0_28px_-10px_rgba(45,212,191,0.35)] flex flex-col overflow-hidden transition-[height,width] duration-300 ease-out cursor-text ${
        expanded ? 'w-full sm:w-[345px] lg:w-[355px]' : 'w-full sm:w-[320px] lg:w-[335px]'
      }`}
    >
      {/* Header Bar: keep 'help' in its original right-side spot */}
      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-white/10 bg-white/[0.03] shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
          <span
            className="text-[10px] text-slate-400 ml-2 font-medium"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            ankuj@dev:~
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand('help');
            }}
            className="text-[10px] font-mono text-[#2DD4BF] hover:underline cursor-pointer"
          >
            help
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((prev) => !prev);
            }}
            aria-label={expanded ? 'Shrink terminal' : 'Expand terminal'}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {expanded ? <FiMinimize2 size={12} /> : <FiMaximize2 size={12} />}
          </button>
        </div>
      </div>

      {/* Scrollable Output + Interactive Prompt */}
      <div
        ref={scrollRef}
        className="terminal-scroll flex-1 p-3.5 overflow-y-auto text-[11px] sm:text-[11.5px] leading-relaxed space-y-1.5"
        style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
      >
        {history.map((item, idx) => (
          <div key={item.id} className="whitespace-pre-wrap break-words">
            {item.type === 'input' ? (
              <p className="flex items-start gap-1.5">
                <span className="text-[#2DD4BF] font-bold shrink-0">&gt;</span>
                <span className="text-white font-medium">{item.content}</span>
              </p>
            ) : (
              <p className="text-slate-300 pl-3.5">
                {item.isAnimated && idx === history.length - 1 ? (
                  <Typewriter
                    text={item.content}
                    speed={14}
                    onComplete={() => handleTypingDone(item.id)}
                  />
                ) : (
                  item.content
                )}
              </p>
            )}
          </div>
        ))}

        {!isTyping && (
          <div className="flex items-center gap-1.5 pt-0.5">
            <span className="text-[#2DD4BF] font-bold shrink-0">&gt;</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={hasSeenHelp ? 'type command...' : "type 'help'..."}
              aria-label="Terminal command input"
              autoComplete="off"
              spellCheck="false"
              className="bg-transparent border-none outline-none text-white placeholder:text-slate-500 flex-1 min-w-0 p-0 m-0 text-[11px] sm:text-[11.5px] caret-[#2DD4BF] focus:ring-0"
            />
          </div>
        )}
      </div>

      {/* Bottom Footer Bar with 'clear' button on the right */}
      <div className="px-3.5 py-1.5 border-t border-white/[0.07] bg-white/[0.02] flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            runCommand('clear');
          }}
          className="text-[10px] font-mono text-slate-400 hover:text-[#2DD4BF] transition-colors cursor-pointer"
        >
          clear
        </button>
      </div>
    </div>
  );
}
