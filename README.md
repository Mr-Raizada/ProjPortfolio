# Vipul Umeshkumar Singh — Portfolio Website

Live site: **[proj-portfolio-eight.vercel.app](https://proj-portfolio-eight.vercel.app)**

A modern, responsive portfolio site built with React, showcasing my work as a **Data & AI Engineer** — Python/SQL data pipelines, data-quality systems at Amazon, and applied AI/LLM projects. Apple-inspired minimalist design with smooth animations and a dark/light mode toggle.

## 👋 About me

I build automated data-quality systems for large-scale catalogs. At Amazon's Trust & Safety organization I own Python/SQL assessments and orchestrated pipelines that validate **10,000+ SKUs daily**, cutting manual review time by **40%** and improving data accuracy by **25%**. MCA graduate (IGNOU) with coursework in cloud computing, data analytics, big data, and ML; currently exploring applied AI — tokenization, RAG, and MCP servers.

📄 [Download my resume](resume/resume.pdf) · [LinkedIn](https://www.linkedin.com/in/mrraizada/) · [GitHub](https://github.com/Mr-Raizada)

## 🚀 Features

- **Modern Design**: Clean, minimalist Apple-inspired interface
- **Responsive**: Fully responsive design for all devices
- **Dark/Light Mode**: Toggle between themes with smooth transitions
- **Smooth Animations**: Powered by Framer Motion for engaging interactions
- **Interactive Components**: Expandable sections, project modals, project category filters, command palette (Ctrl/⌘ + K)
- **Live GitHub Dashboard**: Animated impact stats, auto-updating GitHub cards, contribution chart and skills marquee
- **Impact Case Studies**: Amazon results framed as "Accomplished X, measured by Y, by doing Z"
- **Interactive Quality Demo**: Browser-based SKU data-quality scorer mirroring the GCP learning project
- **Self-contained Thumbnails**: Project diagrams rendered as inline SVG (no external image service)
- **Contact Form**: Functional contact form that opens the visitor's email client

## 🛠️ Tech stack

- **Frontend**: React 19, Vite
- **Styling**: CSS Modules, CSS Variables
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build tool**: Vite
- **Deployment**: Vercel (live) + GitHub Pages workflow included

## 📋 Sections

1. **Hero**: Introduction with call-to-action buttons
2. **Dashboard**: Animated metrics and live GitHub stats
3. **Impact**: Three Google-style result case studies
4. **About**: Professional background with expandable experience details
5. **Skills**: Interactive skills grid with proficiency levels
6. **Projects**: Filterable projects with modal details and SVG diagrams
7. **Quality Demo**: Interactive catalog-quality scoring widget
8. **Education & Certifications**: Academic background and certifications carousel
9. **Contact**: Contact form and social links

## 🧪 Learning projects

- [Catalog Quality Intelligence (GCP)](projects/gcp-catalog-quality-pipeline/README.md) — GCS → BigQuery → quality scoring → BigQuery ML, plus serving views, SQL assertions and a Looker Studio guide.
- [ML Defect Classifier](projects/ml-defect-classifier/README.md) — leakage-free features, MLflow tracking, SHAP/importance explanations, PSI drift checks and FastAPI serving.
- [RAG + MCP Assistant](projects/rag-mcp-assistant/README.md) — grounded policy retrieval, MCP-style tools and a labelled evaluation set.

## 🚀 Getting started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

```bash
git clone https://github.com/Mr-Raizada/ProjPortfolio.git
cd ProjPortfolio
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🌐 Deployment

- **Vercel**: connected to this repository; pushes to `main` deploy automatically.
- **GitHub Pages**: a workflow is included under `.github/workflows`. Build with `npm run build` and publish `dist`.

## 📊 Analytics

Google Analytics integration is pre-configured — update the tracking ID in `index.html` with your own measurement ID.

## 🔧 Customization

1. Update personal information and experience in the component files under `src/`
2. Modify colors in CSS variables (`src/index.css`)
3. Add/remove projects in `Projects.jsx`
4. Update skills in `Skills.jsx`
5. Replace placeholder images with real project screenshots
6. Replace `resume/resume.pdf` when your resume changes

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions, issues, and feature requests are welcome — see the [issues page](https://github.com/Mr-Raizada/ProjPortfolio/issues).

## 📞 Contact

Vipul Umeshkumar Singh  
Data & AI Engineer · Amazon  
Email: [unhindered.passion@gmail.com](mailto:unhindered.passion@gmail.com)  
LinkedIn: [in/mrraizada](https://www.linkedin.com/in/mrraizada/)  
GitHub: [Mr-Raizada](https://github.com/Mr-Raizada)  
Location: Bengaluru, Karnataka, India

---

⭐ Star this repo if you found it helpful!
