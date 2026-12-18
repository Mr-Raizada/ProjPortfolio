import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, X } from 'lucide-react';
import styles from './Projects.module.css';

// Build a lightweight, self-contained SVG thumbnail showing each project's flow.
const escapeXml = (text) => String(text).replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
}[character]));

const generateProjectImage = (project, index) => {
  const nodes = project.nodes || ['Input', 'Process', 'Output'];
  const boxWidth = 148;
  const gap = 48;
  const totalWidth = nodes.length * boxWidth + (nodes.length - 1) * gap;
  const startX = (600 - totalWidth) / 2;

  const grid = Array.from({ length: 7 }, (_, i) =>
    `<path d="M0 ${80 + i * 40} H600" stroke="#ffffff" stroke-opacity="0.05"/>`
  ).join('');

  const boxes = nodes.map((node, i) => {
    const x = startX + i * (boxWidth + gap);
    const label = node.length > 18 ? `${node.slice(0, 17)}…` : node;
    const connector = i < nodes.length - 1
      ? `<path d="M${x + boxWidth + 8} 210 H${x + boxWidth + gap - 8}" stroke="#60a5fa" stroke-width="2"/>`
        + `<polygon points="${x + boxWidth + gap - 12},204 ${x + boxWidth + gap - 4},210 ${x + boxWidth + gap - 12},216" fill="#60a5fa"/>`
      : '';
    return `${connector}<rect x="${x}" y="170" width="${boxWidth}" height="80" rx="14" fill="#1e293b" stroke="#475569"/>`
      + `<text x="${x + boxWidth / 2}" y="215" text-anchor="middle" fill="#e2e8f0" font-family="Arial" font-size="15" font-weight="600">${escapeXml(label)}</text>`;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">`
    + `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">`
    + `<stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1e3a5f"/>`
    + `</linearGradient></defs>`
    + `<rect width="600" height="400" fill="url(#bg)"/>${grid}`
    + `<text x="32" y="40" fill="#60a5fa" font-family="Arial" font-size="13" font-weight="700" letter-spacing="2">PROJECT ${String(index + 1).padStart(2, '0')}</text>`
    + `<text x="32" y="86" fill="#f8fafc" font-family="Arial" font-size="28" font-weight="700">${escapeXml(project.title)}</text>`
    + `<text x="32" y="118" fill="#94a3b8" font-family="Arial" font-size="14">${escapeXml(project.category)}</text>`
    + `${boxes}`
    + `<text x="32" y="360" fill="#64748b" font-family="Arial" font-size="13">Vipul Singh · data &amp; ai engineer</text>`
    + `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  const projects = useMemo(() => {
      const projectData = [
        {
          id: 1,
          title: 'BytePairEncoding',
          description: 'Python implementation of BPE tokenization, the core tokenization algorithm behind many large language models.',
          detailedDescription: 'A from-scratch implementation of Byte Pair Encoding in Python. BPE is the tokenization algorithm used by many LLMs to compress text into subword units. The project explores merge rules, vocabulary building, and encoding/decoding round-trips, and serves as a hands-on foundation for working with LLM pipelines.',
          technologies: ['Python', 'NLP', 'Tokenization', 'LLM fundamentals'],
          liveUrl: 'https://github.com/Mr-Raizada/BytePairEncoding',
          githubUrl: 'https://github.com/Mr-Raizada/BytePairEncoding',
          category: 'AI / ML',
          nodes: ['Text corpus', 'BPE merges', 'Vocabulary'],
          features: ['BPE merge rules', 'Vocabulary building', 'Encode / decode', 'LLM fundamentals']
        },
        {
          id: 2,
          title: 'Web Scraper',
          description: 'Python data-collection tooling for automated extraction and downstream analysis.',
          detailedDescription: 'A Python scraping utility that collects structured data from web sources and prepares it for analysis. Built as part of an MCA coursework project on web scraping systems, it focuses on reliable extraction, cleaning, and export into analysis-ready formats.',
          technologies: ['Python', 'Requests', 'BeautifulSoup', 'Data cleaning'],
          liveUrl: 'https://github.com/Mr-Raizada/web-scrapper',
          githubUrl: 'https://github.com/Mr-Raizada/web-scrapper',
          category: 'Data Engineering',
          nodes: ['Web sources', 'Clean & parse', 'Analysis-ready data'],
          features: ['Automated extraction', 'Data cleaning', 'Structured export', 'Reusable scripts']
        },
        {
          id: 3,
          title: 'MCP Servers on AWS',
          description: 'Containerized Model Context Protocol server deployment guidance on AWS.',
          detailedDescription: 'Explores AWS guidance for securely running Model Context Protocol (MCP) servers using a containerized architecture with industry-standard OAuth 2.0 authorization. Relevant to building secure tool-using AI agents and agentic workflows.',
          technologies: ['MCP', 'AWS', 'Containers', 'OAuth 2.0', 'TypeScript'],
          liveUrl: 'https://github.com/Mr-Raizada/guidance-for-deploying-model-context-protocol-servers-on-aws',
          githubUrl: 'https://github.com/Mr-Raizada/guidance-for-deploying-model-context-protocol-servers-on-aws',
          category: 'AI / Cloud',
          nodes: ['AI agent', 'MCP server', 'AWS + OAuth'],
          features: ['MCP protocol', 'Containerized deployment', 'OAuth 2.0', 'Secure agent tooling']
        },
        {
          id: 4,
          title: 'Portfolio Website',
          description: 'Responsive React + Vite portfolio site with dark/light mode and interactive sections.',
          detailedDescription: 'A modern, responsive personal portfolio built with React and Vite. Features Framer Motion animations, a dark/light theme toggle, expandable experience details, project modals, skill filters, and a working contact form. Deployed on Vercel.',
          technologies: ['React', 'Vite', 'Framer Motion', 'CSS Modules'],
          liveUrl: 'https://proj-portfolio-eight.vercel.app',
          githubUrl: 'https://github.com/Mr-Raizada/ProjPortfolio',
          category: 'Web Development',
          nodes: ['React', 'Vite build', 'Vercel'],
          features: ['Dark / light mode', 'Interactive sections', 'Responsive layout', 'Contact form']
        },
        {
          id: 5,
          title: 'Catalog Data Quality Pipeline',
          description: 'Automated data-quality assessments at Amazon: 10,000+ SKUs validated daily, 40% less manual review time.',
          detailedDescription: 'Built Python-based automated data-quality assessments and AWS Step Functions pipelines to validate catalog SKUs against Amazon Listing Guidelines at scale. Designed multi-dimensional scoring frameworks for data integrity and real-time monitoring of Detail Page defects and listing suppressions. Improved data accuracy by 25%.',
          technologies: ['Python', 'SQL', 'AWS Step Functions', 'S3', 'RDS', 'Data quality'],
          liveUrl: '#',
          githubUrl: '#',
          category: 'Data Engineering',
          nodes: ['S3 / RDS', 'Python QA', 'Step Functions'],
          features: ['10K+ SKUs / day', '40% less manual review', '25% better accuracy', 'Real-time monitoring']
        },
        {
          id: 6,
          title: 'Catalog Quality Intelligence (GCP)',
          description: 'GCP data & AI pipeline: Python → GCS → BigQuery → quality scoring → BigQuery ML, with serving views, SQL assertions and a Looker Studio guide.',
          detailedDescription: 'A GCP data-and-AI scaffold that generates 10,000 synthetic SKU records, lands them in Cloud Storage, loads them into BigQuery, scores catalog-quality dimensions, and trains a BigQuery ML classifier to predict defects. Local benchmark: 10,000 rows, 1,310 defects (13.1%), roughly 7.5 seconds end to end. The cloud run itself is pending setup.ps1 with a personal PROJECT_ID, bucket and dataset — no GCP metrics are claimed until that run is complete.',
          technologies: ['Python', 'GCP', 'Cloud Storage', 'BigQuery', 'BigQuery ML'],
          liveUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/gcp-catalog-quality-pipeline',
          githubUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/gcp-catalog-quality-pipeline',
          category: 'Data & AI',
          nodes: ['GCS', 'BigQuery', 'BQ ML'],
          features: ['10K synthetic SKUs', 'Cloud Storage + BigQuery', 'SQL views + assertions', 'Looker Studio guide']
        },
        {
          id: 7,
          title: 'ML Defect Classifier',
          description: 'Local ML engineering companion: leakage-free features, tracked training, SHAP-ready explanations, PSI drift checks and a FastAPI endpoint.',
          detailedDescription: 'Predicts catalog defects on the same 10,000 synthetic SKUs using raw attributes only — the rule-engine scores are never fed back as features, so there is no target leakage. Compares logistic regression with a random forest (local ROC-AUC 0.9947), logs runs to MLflow with a JSON fallback, explains predictions with SHAP or built-in importances, monitors simulated drift with PSI, and serves predictions over FastAPI. Two unit tests cover the PSI implementation.',
          technologies: ['Python', 'scikit-learn', 'MLflow', 'PSI', 'FastAPI'],
          liveUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/ml-defect-classifier',
          githubUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/ml-defect-classifier',
          category: 'AI / ML',
          nodes: ['Raw attributes', 'RF + baseline', 'API + drift'],
          features: ['No target leakage', 'ROC-AUC 0.9947', 'SHAP / importance', 'PSI drift alerts']
        },
        {
          id: 8,
          title: 'RAG + MCP Assistant',
          description: 'Grounded policy assistant with TF-IDF retrieval, MCP-style tools and a labelled evaluation set — runs locally with no API key.',
          detailedDescription: 'A six-document synthetic policy corpus is chunked and indexed with TF-IDF. The FastAPI /ask endpoint returns extractive answers with source filenames and similarity scores, while /tools exposes MCP-shaped schemas for document search, document lookup and SKU quality scoring. An optional MCP SDK server registers the same tools over real MCP transport. Eight labelled questions give hit_rate@3 = 100% and MRR@3 = 1.000 on this small corpus.',
          technologies: ['Python', 'TF-IDF', 'FastAPI', 'MCP', 'Evaluation'],
          liveUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/rag-mcp-assistant',
          githubUrl: 'https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/rag-mcp-assistant',
          category: 'AI / ML',
          nodes: ['Policy docs', 'TF-IDF retrieval', 'MCP tools'],
          features: ['Grounded answers', 'Cited sources', 'MCP tool schemas', 'Eval: 100% @3']
        }
      ];

    // Add generated images to each project
    return projectData.map((project, index) => ({
      ...project,
      image: generateProjectImage(project, index)
    }));
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter((project) => project.category === activeFilter);

  const openProject = (project) => {
    setSelectedProject(project);
  };

  const closeProject = () => {
    setSelectedProject(null);
  };

  // Smooth scrolling function
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerChildren = {
    visible: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <section id="projects" className={styles.projects}>
      <div className="container">
        <motion.h2 
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Projects
        </motion.h2>

        <motion.div className={styles.filterBar} aria-label="Filter projects by category">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`${styles.filterButton} ${
                activeFilter === category ? styles.filterActive : ''
              }`}
              onClick={() => setActiveFilter(category)}
              aria-pressed={activeFilter === category}
            >
              {category}
              <span className={styles.filterCount}>
                {category === 'All'
                  ? projects.length
                  : projects.filter((p) => p.category === category).length}
              </span>
            </button>
          ))}
        </motion.div>

        <motion.div 
          className={styles.projectsGrid}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerChildren}
        >
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              className={styles.projectCard}
              variants={fadeInUp}
              layout
              whileHover={{ y: -5 }}
              onClick={() => openProject(project)}
            >
              <div className={styles.projectImage}>
                <img src={project.image} alt={project.title} />
                <div className={styles.projectOverlay}>
                  <div className={styles.projectActions}>
                    {project.liveUrl !== '#' && (
                      <a
                        className={styles.actionBtn}
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink size={18} />
                      </a>
                    )}
                    {project.githubUrl !== '#' && (
                      <a
                        className={styles.actionBtn}
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} on GitHub`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Github size={18} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              
              <div className={styles.projectInfo}>
                <h3 className={styles.projectTitle}>{project.title}</h3>
                <p className={styles.projectDescription}>{project.description}</p>
                <div className={styles.projectTech}>
                  {project.technologies.map((tech, techIndex) => (
                    <span key={techIndex} className={styles.techTag}>{tech}</span>
                  ))}
                </div>
                <span className={styles.projectCategory}>{project.category}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <AnimatePresence>
          {selectedProject && (
            <motion.div
              className={styles.projectModal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeProject}
            >
              <motion.div
                className={styles.modalContent}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button className={styles.closeButton} onClick={closeProject}>
                  <X size={24} />
                </button>
                
                <div className={styles.modalHeader}>
                  <h3>{selectedProject.title}</h3>
                  <p className={styles.modalCategory}>{selectedProject.category}</p>
                </div>
                
                <div className={styles.modalBody}>
                  <img src={selectedProject.image} alt={selectedProject.title} />
                  
                  <div className={styles.modalContentSections}>
                    <div className={styles.modalSection}>
                      <h4>Project Overview</h4>
                      <p className={styles.modalDescription}>{selectedProject.detailedDescription || selectedProject.description}</p>
                    </div>
                    
                    <div className={styles.modalSection}>
                      <h4>Key Features</h4>
                      <ul className={styles.featuresList}>
                        {selectedProject.features?.map((feature, index) => (
                          <li key={index}>{feature}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className={styles.modalSection}>
                      <h4>Technologies Used</h4>
                      <div className={styles.techList}>
                        {selectedProject.technologies.map((tech, index) => (
                          <span key={index} className={styles.techTag}>{tech}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.modalLinks}>
                    {selectedProject.liveUrl && selectedProject.liveUrl !== '#' && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                      >
                        <ExternalLink size={16} />
                        View Live
                      </a>
                    )}
                    
                    {selectedProject.githubUrl && selectedProject.githubUrl !== '#' && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary"
                      >
                        <Github size={16} />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Projects;