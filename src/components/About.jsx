import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './About.module.css';

const About = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <section id="about" className={styles.about}>
      <div className="container">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          About Me
        </motion.h2>

        <motion.div
          className={styles.aboutContent}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.2
              }
            }
          }}
        >
          <motion.div variants={fadeInUp} className={styles.aboutTextSection}>
            <h3 className={styles.aboutSubtitle}>About Me</h3>
            <p className={styles.aboutText}>
              I build automated data-quality systems for large-scale catalogs. At Amazon's Trust &amp; Safety
              organization, I own Python/SQL assessments and orchestrated pipelines that validate over 10,000 SKUs
              daily — cutting manual review time by 40% and improving data accuracy by 25%. My toolkit includes
              Python, SQL, AWS Step Functions, S3, RDS, Lambda, FastAPI, and MongoDB Atlas. I hold an MCA from
              IGNOU with coursework in cloud computing, big data, and machine learning, and I am currently exploring
              applied AI — tokenization, RAG, and MCP servers.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className={styles.experienceSection}>
            <h3 className={styles.experienceTitle}>Professional Experience</h3>

            <div className={styles.experienceGrid}>
              <div className={styles.experienceItem}>
                <h4>Prod Compliance Associate Sr, Content Risk Analyst</h4>
                <p className={styles.company}>Amazon | Nov 2026 – Present | Bengaluru, Karnataka</p>
                <ul className={styles.responsibilities}>
                  <li>Assess content and product compliance risks for Amazon Devices within Trust &amp; Safety.</li>
                  <li>Focus areas: risk assessment, content moderation, and product compliance.</li>
                </ul>
              </div>

              <div className={styles.experienceItem}>
                <h4>Global Catalog Specialist I</h4>
                <p className={styles.company}>Amazon | Jul 2026 – Oct 2026</p>
                <ul className={styles.responsibilities}>
                  <li>Automated ASIN attribute audits in Python, reducing manual specialist review time by 40%.</li>
                  <li>Designed multi-dimensional data-integrity scoring frameworks for real-time defect monitoring.</li>
                  <li>Orchestrated daily SKU validation against Amazon Listing Guidelines at scale.</li>
                </ul>
              </div>

              <div className={styles.experienceItem}>
                <h4>Global Catalog Associate</h4>
                <p className={styles.company}>Amazon | Jan 2025 – Jun 2026 | Bengaluru, Karnataka</p>
                <ul className={styles.responsibilities}>
                  <li>Automated data-quality checks with Python and SQL on AWS RDS: −40% review time, +25% accuracy.</li>
                  <li>Built AWS Step Functions pipelines processing 10,000+ SKUs daily.</li>
                  <li>Used AWS S3 for large-scale analytics and cloud-based gap analysis.</li>
                </ul>
              </div>

              <div className={styles.experienceItem}>
                <h4>Virtual Support</h4>
                <p className={styles.company}>Amazon | May 2023 – Dec 2023 | Kolhapur, Maharashtra</p>
                <ul className={styles.responsibilities}>
                  <li>Supported cloud services and AWS infrastructure; resolved database issues with Python and SQL.</li>
                  <li>Documented and optimized workflows in AWS Connect and Zendesk.</li>
                </ul>
              </div>

              <div className={styles.experienceItem}>
                <h4>Freelance Web &amp; Cloud Development</h4>
                <p className={styles.company}>Self-employed | Jun 2022 – Sep 2022 | Pune, Maharashtra</p>
                <ul className={styles.responsibilities}>
                  <li>Built serverless APIs with AWS Lambda and API Gateway; integrated RDS and MongoDB Atlas.</li>
                  <li>Optimized web performance with AWS CloudFront CDN.</li>
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div variants={fadeInUp} className={styles.volunteerSection}>
            <h3 className={styles.volunteerTitle}>Volunteer Experience</h3>

            <div className={styles.volunteerGrid}>
              <div className={styles.volunteerItem}>
                <h4>Article 51A Volunteer (Environment)</h4>
                <p className={styles.location}>Pune | Since Jun 2019</p>
                <p className={styles.volunteerDescription}>Weekly tree planting and sapling protection efforts.</p>
              </div>

              <div className={styles.volunteerItem}>
                <h4>Chanakya Mandal Pariwar (Disaster &amp; Humanitarian Relief)</h4>
                <p className={styles.location}>Kolhapur Flood Relief</p>
                <p className={styles.volunteerDescription}>
                  <strong>Kerala Flood Relief Volunteer | Aug 2018</strong><br />
                  <strong>Head Volunteer for Kolhapur Flood Relief | Sep–Nov 2019</strong><br />
                  Coordinated 20+ volunteers across 4 villages; cut response time by 40% with real-time data collection.
                </p>
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
};

export default About;
