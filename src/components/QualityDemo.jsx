import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';
import styles from './QualityDemo.module.css';

const CLEAN_SKU = {
  title: 'Wireless Noise-Cancelling Headphones, Black',
  brand: 'AudioCore',
  category: 'Electronics > Audio > Headphones',
  price: '2499',
  image: 'https://example.com/images/headphones.jpg',
};

const DEFECTIVE_SKU = {
  title: 'HP',
  brand: '',
  category: '',
  price: '0',
  image: 'not-a-url',
};

const RULES = [
  {
    key: 'title',
    label: 'Title is present and descriptive (10+ chars)',
    weight: 25,
    check: (sku) => sku.title.trim().length >= 10,
    fix: 'Write a descriptive title of at least 10 characters.',
  },
  {
    key: 'brand',
    label: 'Brand attribute is filled',
    weight: 15,
    check: (sku) => sku.brand.trim().length > 0,
    fix: 'Fill the brand attribute.',
  },
  {
    key: 'category',
    label: 'Category path is filled',
    weight: 15,
    check: (sku) => sku.category.trim().length > 0,
    fix: 'Assign a valid category path.',
  },
  {
    key: 'price',
    label: 'Price is numeric and greater than zero',
    weight: 25,
    check: (sku) => {
      const price = Number(sku.price);
      return sku.price.trim() !== '' && Number.isFinite(price) && price > 0;
    },
    fix: 'Enter a numeric price greater than zero.',
  },
  {
    key: 'image',
    label: 'Image URL uses http(s)',
    weight: 20,
    check: (sku) => /^https?:\/\/\S+$/i.test(sku.image.trim()),
    fix: 'Provide a valid image URL starting with http:// or https://.',
  },
];

const FIELDS = [
  { name: 'title', label: 'Product title', placeholder: 'e.g. Wireless Headphones, Black' },
  { name: 'brand', label: 'Brand', placeholder: 'e.g. AudioCore' },
  { name: 'category', label: 'Category path', placeholder: 'e.g. Electronics > Audio' },
  { name: 'price', label: 'Price (INR)', placeholder: 'e.g. 2499' },
  { name: 'image', label: 'Image URL', placeholder: 'https://example.com/image.jpg' },
];

const QualityDemo = () => {
  const [sku, setSku] = useState(DEFECTIVE_SKU);
  const [result, setResult] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSku((previous) => ({ ...previous, [name]: value }));
    setResult(null);
  };

  const runCheck = (event) => {
    event.preventDefault();
    const evaluated = RULES.map((rule) => ({
      key: rule.key,
      label: rule.label,
      fix: rule.fix,
      weight: rule.weight,
      passed: rule.check(sku),
    }));
    const score = evaluated.reduce(
      (total, rule) => total + (rule.passed ? rule.weight : 0),
      0
    );
    setResult({ score, rules: evaluated, defect: score < 70 });
  };

  const loadSample = (sample) => {
    setSku(sample);
    setResult(null);
  };

  return (
    <section id="quality-demo" className={styles.demo}>
      <div className="container">
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>Interactive demo</span>
          <h2 className="section-title">See the data-quality scoring in action</h2>
          <p className={styles.intro}>
            Edit a catalog record and run the same rule-based checks used in the GCP learning project.
            Everything runs in your browser — nothing is uploaded.
          </p>
        </motion.div>

        <div className={styles.layout}>
          <form className={styles.form} onSubmit={runCheck}>
            <div className={styles.sampleRow}>
              <button
                type="button"
                className={styles.sampleButton}
                onClick={() => loadSample(DEFECTIVE_SKU)}
              >
                <XCircle size={16} /> Load defective SKU
              </button>
              <button
                type="button"
                className={styles.sampleButton}
                onClick={() => loadSample(CLEAN_SKU)}
              >
                <CheckCircle2 size={16} /> Load clean SKU
              </button>
            </div>

            {FIELDS.map((field) => (
              <label className={styles.field} key={field.name}>
                <span className={styles.fieldLabel}>{field.label}</span>
                <input
                  className={styles.input}
                  type="text"
                  name={field.name}
                  value={sku[field.name]}
                  placeholder={field.placeholder}
                  onChange={handleChange}
                />
              </label>
            ))}

            <button type="submit" className={`btn-primary ${styles.runButton}`}>
              <RotateCcw size={17} /> Run quality check
            </button>
          </form>

          <div className={styles.resultPanel} aria-live="polite">
            {!result ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>📋</div>
                <h3>Ready to score a SKU</h3>
                <p>
                  Load a sample or edit the fields, then run the check. Rules cover title, brand,
                  category, price and image URL.
                </p>
              </div>
            ) : (
              <>
                <div className={styles.scoreHeader}>
                  <div>
                    <span className={styles.scoreCaption}>Quality score</span>
                    <span className={`${styles.scoreValue} ${result.defect ? styles.failScore : styles.passScore}`}>
                      {result.score}<small>/100</small>
                    </span>
                  </div>
                  <span className={`${styles.verdict} ${result.defect ? styles.verdictFail : styles.verdictPass}`}>
                    {result.defect ? <><X size={16} /> Defect</> : <><Check size={16} /> Pass</>}
                  </span>
                </div>

                <div className={styles.scoreTrack} aria-hidden="true">
                  <div
                    className={`${styles.scoreFill} ${result.defect ? styles.fillFail : styles.fillPass}`}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
                <p className={styles.threshold}>Pass threshold: 70 / 100</p>

                <ul className={styles.ruleList}>
                  {result.rules.map((rule) => (
                    <li
                      key={rule.key}
                      className={`${styles.ruleItem} ${rule.passed ? styles.rulePass : styles.ruleFail}`}
                    >
                      {rule.passed ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                      <span>
                        <strong>{rule.label}</strong>
                        <small>{rule.passed ? `+${rule.weight} points` : rule.fix}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        <p className={styles.disclaimer}>
          Simplified browser version of the scoring logic in{' '}
          <a
            href="https://github.com/Mr-Raizada/ProjPortfolio/tree/main/projects/gcp-catalog-quality-pipeline"
            target="_blank"
            rel="noopener noreferrer"
          >
            projects/gcp-catalog-quality-pipeline
          </a>. The full project runs on GCS + BigQuery with a BigQuery ML defect classifier.
        </p>
      </div>
    </section>
  );
};

export default QualityDemo;
