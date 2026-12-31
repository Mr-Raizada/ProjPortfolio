import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Award, BarChart3, Code2, CornerDownLeft, Download, FileText, FolderOpen,
  Github, Home, Linkedin, Mail, PlayCircle, Search, Target, User, X,
} from 'lucide-react';
import styles from './CommandPalette.module.css';

const COMMANDS = [
  { id: 'home', label: 'Home', hint: 'Hero section', target: 'home', icon: Home },
  { id: 'dashboard', label: 'Dashboard & GitHub stats', hint: 'Live metrics', target: 'dashboard', icon: BarChart3 },
  { id: 'impact', label: 'Impact case studies', hint: '40% · 25% · 10K+', target: 'impact', icon: Target },
  { id: 'about', label: 'About & experience', hint: 'Amazon roles', target: 'about', icon: User },
  { id: 'skills', label: 'Skills', hint: 'Toolkit', target: 'skills', icon: Code2 },
  { id: 'projects', label: 'Projects', hint: 'All work', target: 'projects', icon: FolderOpen },
  { id: 'quality-demo', label: 'Quality scoring demo', hint: 'Interactive', target: 'quality-demo', icon: PlayCircle },
  { id: 'certifications', label: 'Certifications', hint: 'Credentials', target: 'certifications', icon: Award },
  { id: 'contact', label: 'Contact', hint: 'Get in touch', target: 'contact', icon: Mail },
  { id: 'resume', label: 'Open resume page', hint: 'In-site resume', route: '/resume', icon: FileText },
  { id: 'github', label: 'GitHub profile', hint: 'github.com/Mr-Raizada', url: 'https://github.com/Mr-Raizada', icon: Github },
  { id: 'linkedin', label: 'LinkedIn profile', hint: 'in/mrraizada', url: 'https://www.linkedin.com/in/mrraizada/', icon: Linkedin },
  { id: 'email', label: 'Email Vipul', hint: 'unhindered.passion@gmail.com', url: 'mailto:unhindered.passion@gmail.com', icon: Mail },
  { id: 'download', label: 'Download resume PDF', hint: '2-page PDF', url: '/resume/resume.pdf', download: true, icon: Download },
];

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return COMMANDS;
    return COMMANDS.filter((command) =>
      `${command.label} ${command.hint}`.toLowerCase().includes(term)
    );
  }, [query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) {
          close();
        } else {
          setOpen(true);
        }
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const runCommand = (command) => {
    close();

    if (command.target) {
      const scroll = () => {
        document.getElementById(command.target)?.scrollIntoView({ behavior: 'smooth' });
      };
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(scroll, 100);
      } else {
        scroll();
      }
      return;
    }

    if (command.route) {
      navigate(command.route);
      window.scrollTo({ top: 0 });
      return;
    }

    if (command.download) {
      const link = document.createElement('a');
      link.href = command.url;
      link.download = 'Vipul_Umeshkumar_Singh_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }

    if (command.url.startsWith('mailto:')) {
      window.location.href = command.url;
      return;
    }

    window.open(command.url, '_blank', 'noopener,noreferrer');
  };

  const onInputKeyDown = (event) => {
    if (!results.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault();
      runCommand(results[selectedIndex]);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Search size={16} />
        <span>Quick jump</span>
        <kbd>⌘K</kbd>
      </button>

      {open && (
        <div className={styles.overlay} onMouseDown={close}>
          <div
            className={styles.palette}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.searchRow}>
              <Search size={20} className={styles.searchIcon} />
              <input
                ref={inputRef}
                className={styles.input}
                type="text"
                value={query}
                placeholder="Search sections, resume, links…"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-listbox"
                aria-autocomplete="list"
                aria-activedescendant={results[selectedIndex] ? `command-${results[selectedIndex].id}` : undefined}
              />
              <button type="button" className={styles.close} onClick={close} aria-label="Close command palette">
                <X size={18} />
              </button>
            </div>

            <div id="command-listbox" className={styles.results} role="listbox" aria-label="Commands">
              {results.length === 0 ? (
                <p className={styles.noResults}>No matches. Try “projects” or “resume”.</p>
              ) : (
                results.map((command, index) => {
                  const Icon = command.icon;
                  return (
                    <button
                      key={command.id}
                      id={`command-${command.id}`}
                      type="button"
                      role="option"
                      aria-selected={index === selectedIndex}
                      className={`${styles.result} ${index === selectedIndex ? styles.selected : ''}`}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => runCommand(command)}
                    >
                      <span className={styles.resultIcon}><Icon size={18} /></span>
                      <span className={styles.resultText}>
                        <strong>{command.label}</strong>
                        <small>{command.hint}</small>
                      </span>
                      {index === selectedIndex && <CornerDownLeft size={16} className={styles.enterIcon} />}
                    </button>
                  );
                })
              )}
            </div>

            <div className={styles.footer}>
              <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
              <span><kbd>↵</kbd> open</span>
              <span><kbd>esc</kbd> close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CommandPalette;
