import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Sparkles, TrendingUp } from 'lucide-react';
import styles from './Dashboard.module.css';

const PHRASES = [
  'Data & AI Engineer',
  'Python | SQL | AWS pipelines',
  'Amazon Trust & Safety',
  'Open to Google Data roles',
];

const STATS = [
  { value: 10000, suffix: '+', label: 'SKUs validated daily', icon: '📦' },
  { value: 40, suffix: '%', label: 'less manual review time', icon: '⚡' },
  { value: 25, suffix: '%', label: 'better data accuracy', icon: '🎯' },
  { value: 3, suffix: '+', label: 'years at Amazon', icon: '🚀' },
];

const MARQUEE_SKILLS = [
  'Python', 'SQL', 'AWS', 'Step Functions', 'S3', 'RDS', 'Lambda',
  'FastAPI', 'MongoDB', 'Data Quality', 'BPE Tokenizers', 'MCP', 'React',
];

function formatValue(value) {
  return value >= 1000 ? value.toLocaleString('en-IN') : String(value);
}

const useCountUp = (target, active, duration = 1400) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(target);
      return;
    }

    let frame;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setCurrent(Math.round(target * eased));
      if (ratio < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);

  return current;
};

const StatCard = ({ stat, active, index }) => {
  const value = useCountUp(stat.value, active, 1200 + index * 150);

  return (
    <motion.div
      className={styles.statCard}
      initial={{ opacity: 0, y: 24 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <span className={styles.statIcon} aria-hidden="true">{stat.icon}</span>
      <span className={styles.statValue}>
        {formatValue(value)}{stat.suffix}
      </span>
      <span className={styles.statLabel}>{stat.label}</span>
    </motion.div>
  );
};

const Dashboard = () => {
  const [active, setActive] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const sectionRef = useRef(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(PHRASES[0]);
      return;
    }

    const phrase = PHRASES[phraseIndex];
    let char = 0;
    let deleting = false;
    let timer;

    const step = () => {
      if (!deleting) {
        char += 1;
        setDisplayed(phrase.slice(0, char));
        if (char === phrase.length) {
          deleting = true;
          timer = setTimeout(step, 1800);
          return;
        }
        timer = setTimeout(step, 65);
      } else {
        char -= 1;
        setDisplayed(phrase.slice(0, char));
        if (char === 0) {
          deleting = false;
          setPhraseIndex((i) => (i + 1) % PHRASES.length);
          return;
        }
        timer = setTimeout(step, 35);
      }
    };

    timer = setTimeout(step, phraseIndex === 0 ? 300 : 200);
    return () => clearTimeout(timer);
  }, [phraseIndex]);

  return (
    <section id="dashboard" className={styles.dashboard} ref={sectionRef}>
      <div className="container">
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>
            <Sparkles size={16} /> At a glance
          </span>
          <h2 className={styles.typedLine}>
            {displayed || PHRASES[0]}
            <span className={styles.cursor} aria-hidden="true" />
          </h2>
          <p className={styles.subheading}>
            Measurable impact at scale — and a live pulse of the work behind it.
          </p>
        </motion.div>

        <div className={styles.statsGrid}>
          {STATS.map((stat, index) => (
            <StatCard key={stat.label} stat={stat} active={active} index={index} />
          ))}
        </div>

        <div className={styles.marquee} aria-label="Core skills">
          <div className={styles.marqueeTrack}>
            {[...MARQUEE_SKILLS, ...MARQUEE_SKILLS].map((skill, index) => (
              <span className={styles.marqueeItem} key={`${skill}-${index}`}>
                {skill}<span className={styles.marqueeDot}>•</span>
              </span>
            ))}
          </div>
        </div>

        <div className={styles.githubPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h3 className={styles.panelTitle}>
                <Github size={20} /> Live GitHub dashboard
              </h3>
              <p className={styles.panelNote}>
                These cards load directly from GitHub, so they stay up to date automatically.
              </p>
            </div>
            <a
              className={styles.panelLink}
              href="https://github.com/Mr-Raizada"
              target="_blank"
              rel="noopener noreferrer"
            >
              View profile <ArrowUpRight size={16} />
            </a>
          </div>

          <div className={styles.githubGrid}>
            <a
              className={styles.githubCard}
              href="https://github.com/Mr-Raizada"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub statistics for Mr-Raizada"
            >
              <img
                src="https://github-readme-stats.vercel.app/api?username=Mr-Raizada&show_icons=true&theme=tokyonight&border_color=79A500"
                alt="GitHub stats: commits, pull requests, issues and stars"
                loading="lazy"
              />
            </a>
            <div className={styles.githubSide}>
              <a
                className={styles.githubCard}
                href="https://github.com/Mr-Raizada"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Most used languages"
              >
                <img
                  src="https://github-readme-stats.vercel.app/api/top-langs/?username=Mr-Raizada&layout=compact&theme=tokyonight&border_color=79A500"
                  alt="Most used languages"
                  loading="lazy"
                />
              </a>
              <a
                className={styles.githubCard}
                href="https://github.com/Mr-Raizada"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub contribution streak"
              >
                <img
                  src="https://streak-stats.demolab.com/?user=Mr-Raizada&theme=tokyonight"
                  alt="GitHub contribution streak"
                  loading="lazy"
                />
              </a>
            </div>
          </div>

          <a
            className={styles.githubCard}
            href="https://github.com/Mr-Raizada"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub contribution graph"
          >
            <img
              className={styles.contributionImage}
              src="https://ghchart.rshah.org/Mr-Raizada"
              alt="GitHub contribution activity"
              loading="lazy"
            />
          </a>

          <div className={styles.featureFooter}>
            <TrendingUp size={16} />
            <span>
              Featured repo:{' '}
              <a
                href="https://github.com/Mr-Raizada/ProjPortfolio"
                target="_blank"
                rel="noopener noreferrer"
              >
                ProjPortfolio
              </a>{' '}
              · deployed on Vercel
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
