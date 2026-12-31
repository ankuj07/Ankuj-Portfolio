import { FiArrowUp, FiGithub, FiLinkedin, FiMail, FiDownload } from 'react-icons/fi';

const QUICK_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
  { id: 'resume', label: 'Resume', href: '/Ankuj_Matre_Resume.pdf', download: true },
];

const CONNECT_LINKS = [
  { title: 'GitHub', value: 'ankuj07', link: 'https://github.com/ankuj07', icon: FiGithub },
  {
    title: 'LinkedIn',
    value: 'Ankuj Matre',
    link: 'https://www.linkedin.com/in/ankuj-matre/',
    icon: FiLinkedin,
  },
  {
    title: 'Email',
    value: 'ankujmatre@gmail.com',
    link: 'mailto:ankujmatre@gmail.com',
    icon: FiMail,
  },
];

export default function Footer() {
  const handleScrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 76;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + (window.scrollY || document.documentElement.scrollTop) - offset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#040711] border-t border-white/[0.08] pt-14 pb-8">
      <div className="container-main">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#2DD4BF]/[0.14] text-[#2DD4BF] border border-[#2DD4BF]/35 flex items-center justify-center font-extrabold text-sm tracking-tight font-display shrink-0 shadow-[0_0_20px_-6px_rgba(45,212,191,0.5)]">
                AM
              </div>
              <div>
                <p className="font-display font-bold text-white leading-tight">Ankuj Matre</p>
                <p className="text-[#2DD4BF] text-[11px] font-bold uppercase tracking-wider">
                  MERN Stack Developer
                </p>
              </div>
            </div>
            <p className="text-[#94A3B8] font-medium text-sm leading-relaxed max-w-sm">
              Passionate about creating exceptional digital experiences with modern technologies and clean code.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-bold text-white mb-3 text-base">Quick Links</h2>
            <div className="grid grid-cols-2 gap-y-0.5 gap-x-2">
              {QUICK_LINKS.map((link) =>
                link.download ? (
                  <a
                    key={link.id}
                    href={link.href}
                    download="Ankuj_Matre_Resume.pdf"
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-left text-[#2DD4BF] hover:text-[#5eead4] font-semibold text-sm transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]"
                  >
                    <FiDownload size={13} />
                    {link.label}
                  </a>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleScrollTo(link.id)}
                    className="flex items-center min-h-[44px] text-left text-[#94A3B8] hover:text-[#2DD4BF] font-medium text-sm transition-colors cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]"
                  >
                    {link.label}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-bold text-white mb-3 text-base">Connect</h2>
            <div className="flex flex-col gap-2">
              {CONNECT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.title}
                    href={item.link}
                    target={item.title === 'Email' ? undefined : '_blank'}
                    rel={item.title === 'Email' ? undefined : 'noopener noreferrer'}
                    className="flex items-center gap-3.5 min-h-[44px] rounded-xl group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#2DD4BF] group-hover:border-[#2DD4BF]/45 group-hover:bg-[#2DD4BF]/[0.1] transition-colors shrink-0">
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm group-hover:text-[#2DD4BF] transition-colors">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#94A3B8] font-medium">{item.value}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-7 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#94A3B8] text-sm font-medium">
            © {new Date().getFullYear()} Ankuj Matre. All rights reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-[#2DD4BF]/40 text-[#2DD4BF] bg-[#2DD4BF]/10 hover:bg-[#2DD4BF]/20 text-sm font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]"
          >
            Back to top <FiArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
