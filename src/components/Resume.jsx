import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Mail, Phone, MapPin, Linkedin, Github, FileDown } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import styles from './Resume.module.css';

const Resume = () => {
  const resumeRef = useRef(null);

  const downloadPDF = async () => {
    if (!resumeRef.current) return;

    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pdfWidth - 40;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);

      let heightLeft = imgHeight;
      while (heightLeft >= pdfHeight) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save('Vipul_Umeshkumar_Singh_Resume.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <section id="resume" className={styles.resumeContainer}>
      <div className="container">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Resume
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={styles.resumeActions}
        >
          <button onClick={downloadPDF} className={`btn-primary ${styles.downloadBtn}`}>
            <Download size={18} />
            Generate &amp; Download PDF
          </button>

          <a
            href="/resume/resume.pdf"
            download="Vipul_Umeshkumar_Singh_Resume.pdf"
            className={`btn-secondary ${styles.downloadBtn}`}
          >
            <FileDown size={18} />
            Download Pre-made Resume
          </a>
        </motion.div>

        <div ref={resumeRef} className={styles.resumeContent}>
          <header className={styles.resumeHeader}>
            <h1 className={styles.name}>VIPUL UMESHKUMAR SINGH</h1>
            <h2 className={styles.title}>Data &amp; AI Engineer | Python · SQL · AWS</h2>

            <div className={styles.contactInfo}>
              <span className={styles.contactItem}>
                <MapPin size={16} />
                Bengaluru, Karnataka, India
              </span>
              <span className={styles.contactItem}>
                <Phone size={16} />
                +91 9545575541
              </span>
              <span className={styles.contactItem}>
                <Mail size={16} />
                unhindered.passion@gmail.com
              </span>
              <span className={styles.contactItem}>
                <Linkedin size={16} />
                linkedin.com/in/mrraizada
              </span>
              <span className={styles.contactItem}>
                <Github size={16} />
                github.com/Mr-Raizada
              </span>
            </div>
          </header>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Professional Summary</h3>
            <p className={styles.summary}>
              Data engineer with 2+ years at Amazon building automated data-quality assessments and orchestrated
              pipelines that validate 10,000+ SKUs daily. Reduced manual review time by 40% and improved data
              accuracy by 25% using Python, SQL, and AWS Step Functions. MCA graduate with coursework in cloud
              computing, data analytics, big data, and machine learning; currently exploring applied AI — BPE
              tokenization, RAG, and Model Context Protocol servers.
            </p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Work Experience</h3>

            <div className={styles.experienceItem}>
              <div className={styles.experienceHeader}>
                <h4 className={styles.jobTitle}>Prod Compliance Associate Sr, Content Risk Analyst</h4>
                <span className={styles.date}>Nov 2026 – Present</span>
              </div>
              <p className={styles.company}>Amazon | Bengaluru, Karnataka</p>
              <ul className={styles.responsibilities}>
                <li>Assess content and product compliance risks for Amazon Devices within the Trust &amp; Safety organization.</li>
                <li>Focus areas: risk assessment, content moderation, product compliance.</li>
              </ul>
            </div>

            <div className={styles.experienceItem}>
              <div className={styles.experienceHeader}>
                <h4 className={styles.jobTitle}>Global Catalog Specialist I</h4>
                <span className={styles.date}>Jul 2026 – Oct 2026</span>
              </div>
              <p className={styles.company}>Amazon</p>
              <ul className={styles.responsibilities}>
                <li>Automated ASIN attribute audits with Python, reducing manual specialist review time by 40%.</li>
                <li>Designed multi-dimensional data-integrity scoring frameworks for real-time defect monitoring.</li>
                <li>Orchestrated daily SKU validation against Amazon Listing Guidelines; improved Detail Page completeness.</li>
              </ul>
            </div>

            <div className={styles.experienceItem}>
              <div className={styles.experienceHeader}>
                <h4 className={styles.jobTitle}>Global Catalog Associate</h4>
                <span className={styles.date}>Jan 2025 – Jun 2026</span>
              </div>
              <p className={styles.company}>Amazon | Bengaluru, Karnataka</p>
              <ul className={styles.responsibilities}>
                <li>Automated data-quality assessments with Python and SQL on AWS RDS: −40% review time, +25% accuracy.</li>
                <li>Built automated data pipelines with AWS Step Functions, processing 10,000+ SKUs daily.</li>
                <li>Used AWS S3 for large-scale analytics and cloud-based gap analysis.</li>
              </ul>
            </div>

            <div className={styles.experienceItem}>
              <div className={styles.experienceHeader}>
                <h4 className={styles.jobTitle}>Virtual Support</h4>
                <span className={styles.date}>May 2023 – Dec 2023</span>
              </div>
              <p className={styles.company}>Amazon | Kolhapur, Maharashtra</p>
              <ul className={styles.responsibilities}>
                <li>Provided technical support for cloud-based services and AWS infrastructure.</li>
                <li>Resolved data-related customer issues with Python scripting and SQL queries.</li>
                <li>Documented and optimized workflows in AWS Connect and Zendesk.</li>
              </ul>
            </div>

            <div className={styles.experienceItem}>
              <div className={styles.experienceHeader}>
                <h4 className={styles.jobTitle}>Freelance Web &amp; Cloud Development</h4>
                <span className={styles.date}>Jun 2022 – Sep 2022</span>
              </div>
              <p className={styles.company}>Self-employed | Pune, Maharashtra</p>
              <ul className={styles.responsibilities}>
                <li>Built serverless APIs with AWS Lambda and API Gateway; integrated RDS and MongoDB Atlas.</li>
                <li>Optimized web performance with AWS CloudFront CDN.</li>
              </ul>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Technical Skills</h3>

            <div className={styles.skillsGrid}>
              <div className={styles.skillCategory}>
                <h4 className={styles.skillCategoryTitle}>Programming &amp; Data</h4>
                <div className={styles.skillTags}>
                  <span className={styles.skillTag}>Python</span>
                  <span className={styles.skillTag}>SQL</span>
                  <span className={styles.skillTag}>Data pipelines</span>
                  <span className={styles.skillTag}>Data quality &amp; governance</span>
                </div>
              </div>

              <div className={styles.skillCategory}>
                <h4 className={styles.skillCategoryTitle}>Cloud &amp; Databases</h4>
                <div className={styles.skillTags}>
                  <span className={styles.skillTag}>AWS Step Functions</span>
                  <span className={styles.skillTag}>S3 / RDS</span>
                  <span className={styles.skillTag}>Lambda / API Gateway</span>
                  <span className={styles.skillTag}>EC2 / CloudFront</span>
                  <span className={styles.skillTag}>MongoDB Atlas</span>
                </div>
              </div>

              <div className={styles.skillCategory}>
                <h4 className={styles.skillCategoryTitle}>Frameworks &amp; AI</h4>
                <div className={styles.skillTags}>
                  <span className={styles.skillTag}>FastAPI</span>
                  <span className={styles.skillTag}>BPE tokenization</span>
                  <span className={styles.skillTag}>RAG concepts</span>
                  <span className={styles.skillTag}>MCP servers</span>
                </div>
              </div>

              <div className={styles.skillCategory}>
                <h4 className={styles.skillCategoryTitle}>Analysis &amp; Web</h4>
                <div className={styles.skillTags}>
                  <span className={styles.skillTag}>Statistical analysis</span>
                  <span className={styles.skillTag}>Excel</span>
                  <span className={styles.skillTag}>Tableau</span>
                  <span className={styles.skillTag}>React / JavaScript</span>
                  <span className={styles.skillTag}>Git</span>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Education</h3>

            <div className={styles.educationItem}>
              <div className={styles.educationHeader}>
                <h4 className={styles.degree}>Master of Computer Applications (MCA)</h4>
                <span className={styles.date}>2022 – 2025</span>
              </div>
              <p className={styles.institution}>Indira Gandhi National Open University · Grade A · Cloud computing, big data, AI/ML</p>
            </div>

            <div className={styles.educationItem}>
              <div className={styles.educationHeader}>
                <h4 className={styles.degree}>BSc, Physics, Maths &amp; Statistics</h4>
                <span className={styles.date}>2019 – 2021</span>
              </div>
              <p className={styles.institution}>Savitribai Phule Pune University</p>
            </div>

            <div className={styles.educationItem}>
              <div className={styles.educationHeader}>
                <h4 className={styles.degree}>MA, Political Science</h4>
                <span className={styles.date}>2021 – 2023</span>
              </div>
              <p className={styles.institution}>Indira Gandhi National Open University · First Division</p>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Projects Portfolio</h3>

            <div className={styles.projectItem}>
              <h4 className={styles.projectTitle}>BytePairEncoding</h4>
              <p className={styles.projectDescription}>
                Python implementation of BPE tokenization — the core tokenization algorithm used in many LLMs.
              </p>
              <div className={styles.projectTech}>
                <span className={styles.techTag}>Python</span>
                <span className={styles.techTag}>NLP</span>
                <span className={styles.techTag}>LLM fundamentals</span>
              </div>
            </div>

            <div className={styles.projectItem}>
              <h4 className={styles.projectTitle}>Web Scraper</h4>
              <p className={styles.projectDescription}>
                Python data-collection tooling for automated extraction and downstream analysis.
              </p>
              <div className={styles.projectTech}>
                <span className={styles.techTag}>Python</span>
                <span className={styles.techTag}>Data collection</span>
              </div>
            </div>

            <div className={styles.projectItem}>
              <h4 className={styles.projectTitle}>MCP Servers on AWS</h4>
              <p className={styles.projectDescription}>
                Containerized Model Context Protocol server deployment guidance on AWS.
              </p>
              <div className={styles.projectTech}>
                <span className={styles.techTag}>MCP</span>
                <span className={styles.techTag}>AWS</span>
                <span className={styles.techTag}>Containers</span>
              </div>
            </div>

            <div className={styles.projectItem}>
              <h4 className={styles.projectTitle}>Portfolio Website</h4>
              <p className={styles.projectDescription}>
                Responsive React + Vite portfolio site with dark/light mode and interactive sections.
              </p>
              <div className={styles.projectTech}>
                <span className={styles.techTag}>React</span>
                <span className={styles.techTag}>Vite</span>
                <span className={styles.techTag}>Framer Motion</span>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Volunteer Experience</h3>

            <div className={styles.volunteerItem}>
              <div className={styles.volunteerHeader}>
                <h4 className={styles.volunteerTitle}>Article 51A Volunteer (Environment)</h4>
                <span className={styles.date}>Since Jun 2019</span>
              </div>
              <p className={styles.volunteerLocation}>Pune</p>
              <p className={styles.volunteerDescription}>Weekly tree planting and sapling protection efforts.</p>
            </div>

            <div className={styles.volunteerItem}>
              <div className={styles.volunteerHeader}>
                <h4 className={styles.volunteerTitle}>Chanakya Mandal Pariwar (Disaster Relief)</h4>
                <span className={styles.date}>2018 – 2019</span>
              </div>
              <p className={styles.volunteerLocation}>Kolhapur, Maharashtra</p>
              <p className={styles.volunteerDescription}>
                Head Volunteer for Kolhapur flood relief; coordinated 20+ volunteers across 4 villages and cut response time by 40%.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Declaration</h3>
            <p className={styles.declaration}>
              I hereby declare that all information provided is true and accurate to the best of my knowledge.
            </p>
            <p className={styles.signature}>
              Vipul Umeshkumar Singh
            </p>
          </section>
        </div>
      </div>
    </section>
  );
};

export default Resume;
