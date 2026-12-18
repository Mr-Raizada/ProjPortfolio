import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, X } from 'lucide-react';
import styles from './Projects.module.css';

// Function to generate deterministic placeholder image based on project data
const generateProjectImage = (project) => {
  const seed = project.title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colors = [
    '6B7280', 'EF4444', '10B981', '3B82F6', 'F59E0B', '8B5CF6', 'EC4899', '06B6D4'
  ];
  const color = colors[seed % colors.length];
  
  return `https://placehold.co/600x400/${color}/white?text=${encodeURIComponent(project.title)}`;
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
          features: ['10K+ SKUs / day', '40% less manual review', '25% better accuracy', 'Real-time monitoring']
        }
      ];

    // Add generated images to each project
    return projectData.map(project => ({
      ...project,
      image: generateProjectImage(project)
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