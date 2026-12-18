import React from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingDown, Zap } from 'lucide-react';
import styles from './Impact.module.css';

const STORIES = [
  {
    id: 'review-time',
    icon: TrendingDown,
    metric: '40%',
    title: 'Less manual review time',
    accomplished: 'Reduced manual specialist review of ASIN attributes across a large catalog.',
    measured: '40% reduction in review effort',
    by: 'Automated attribute audits in Python and introduced multi-dimensional data-integrity scoring with real-time defect monitoring.',
    tags: ['Python', 'Data quality', 'Automation'],
  },
  {
    id: 'accuracy',
    icon: Target,
    metric: '25%',
    title: 'Better catalog accuracy',
    accomplished: 'Improved correctness of product detail pages at scale.',
    measured: '25% improvement in data accuracy',
    by: 'Ran SQL-based quality checks on AWS RDS, analysed gaps against Amazon Listing Guidelines and resolved recurring defect patterns.',
    tags: ['SQL', 'AWS RDS', 'Analytics'],
  },
  {
    id: 'scale',
    icon: Zap,
    metric: '10K+',
    title: 'SKUs validated daily',
    accomplished: 'Kept large volumes of catalog data compliant with listing guidelines.',
    measured: '10,000+ SKUs processed every day',
    by: 'Orchestrated automated validation pipelines with AWS Step Functions, backed by S3 for large-scale analytics.',
    tags: ['Step Functions', 'S3', 'Pipelines'],
  },
];

const Impact = () => {
  return (
    <section id="impact" className={styles.impact}>
      <div className="container">
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>Impact, measured</span>
          <h2 className="section-title">Results I can explain end to end</h2>
          <p className={styles.intro}>
            Accomplished X, as measured by Y, by doing Z — the same framing Google uses in its resume guidance.
          </p>
        </motion.div>

        <div className={styles.grid}>
          {STORIES.map((story, index) => {
            const Icon = story.icon;
            return (
              <motion.article
                key={story.id}
                className={styles.card}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                whileHover={{ y: -6 }}
              >
                <div className={styles.cardTop}>
                  <span className={styles.metric}>{story.metric}</span>
                  <span className={styles.iconBadge} aria-hidden="true"><Icon size={22} /></span>
                </div>
                <h3 className={styles.cardTitle}>{story.title}</h3>

                <dl className={styles.storyList}>
                  <div className={styles.storyItem}>
                    <dt>Accomplished</dt>
                    <dd>{story.accomplished}</dd>
                  </div>
                  <div className={styles.storyItem}>
                    <dt>Measured by</dt>
                    <dd className={styles.measured}>{story.measured}</dd>
                  </div>
                  <div className={styles.storyItem}>
                    <dt>By doing</dt>
                    <dd>{story.by}</dd>
                  </div>
                </dl>

                <div className={styles.tags}>
                  {story.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>{tag}</span>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>

        <p className={styles.note}>
          These figures come from my catalog-quality work at Amazon. The GCP pipeline below is a separate
          learning project with its own local benchmark.
        </p>
      </div>
    </section>
  );
};

export default Impact;
