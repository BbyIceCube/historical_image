/**
 * ECHOS — Frontend Client Application
 * Wikipedia-grade research article engine
 */

// Preset SVG Visual Illustrations for Instant Demo
const PRESET_ILLUSTRATIONS = {
  antikythera: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="100%" height="100%" fill="%231a232b"/><circle cx="200" cy="150" r="100" fill="none" stroke="%23c28d4b" stroke-width="6" stroke-dasharray="8 6"/><circle cx="200" cy="150" r="70" fill="none" stroke="%2384a98c" stroke-width="4"/><circle cx="200" cy="150" r="30" fill="%2352796f"/><path d="M200 60 L200 240 M110 150 L290 150 M136 86 L264 214 M136 214 L264 86" stroke="%23c28d4b" stroke-width="2.5"/><circle cx="200" cy="150" r="12" fill="%23e9c46a"/><text x="200" y="275" font-family="serif" font-size="14" fill="%23e0e1dd" text-anchor="middle">Antikythera Mechanism • Fragment A (c. 150 BCE)</text></svg>`,
  leica: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="100%" height="100%" fill="%231e2124"/><rect x="70" y="90" width="260" height="150" rx="20" fill="%232b2d42" stroke="%238d99ae" stroke-width="4"/><rect x="80" y="100" width="240" height="130" rx="14" fill="%23111215"/><circle cx="200" cy="165" r="55" fill="%23333533" stroke="%23d4af37" stroke-width="5"/><circle cx="200" cy="165" r="38" fill="%231e1e24" stroke="%2358a6ff" stroke-width="3"/><circle cx="200" cy="165" r="18" fill="%230b090a"/><rect x="100" y="70" width="40" height="20" rx="4" fill="%238d99ae"/><rect x="250" y="65" width="45" height="25" rx="5" fill="%238d99ae"/><text x="200" y="280" font-family="sans-serif" font-size="13" fill="%23e0e1dd" text-anchor="middle">Leica I (Model A) • Wetzlar 1925</text></svg>`,
  denarius: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="100%" height="100%" fill="%231a1a24"/><circle cx="200" cy="140" r="95" fill="%23adb5bd" stroke="%236c757d" stroke-width="6"/><circle cx="200" cy="140" r="85" fill="%23ced4da"/><path d="M150 150 Q165 110 210 115 Q245 120 250 145 L245 170 L235 170 L235 155 L210 155 L210 170 L200 170 L200 150 L180 150 L170 170 L160 170 Z" fill="%23495057"/><path d="M150 140 Q130 145 135 170" stroke="%23495057" stroke-width="6" fill="none"/><text x="200" y="200" font-family="serif" font-weight="bold" font-size="18" fill="%23343a40" text-anchor="middle" letter-spacing="4">CAESAR</text><text x="200" y="275" font-family="serif" font-size="13" fill="%23adb5bd" text-anchor="middle">Silver Denarius of Julius Caesar (49 BCE)</text></svg>`,
  astrolabe: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="100%" height="100%" fill="%231b1c20"/><circle cx="200" cy="145" r="95" fill="%23b08968" stroke="%237f5539" stroke-width="5"/><circle cx="200" cy="145" r="82" fill="%23ddb892"/><path d="M200 63 L200 227 M118 145 L282 145" stroke="%237f5539" stroke-width="2"/><circle cx="170" cy="120" r="4" fill="%236b705c"/><circle cx="230" cy="130" r="4" fill="%236b705c"/><circle cx="190" cy="180" r="4" fill="%236b705c"/><polygon points="200,40 190,55 210,55" fill="%23b08968"/><circle cx="200" cy="35" r="12" fill="none" stroke="%23b08968" stroke-width="4"/><text x="200" y="275" font-family="serif" font-size="13" fill="%23e6ccb2" text-anchor="middle">Planispheric Astrolabe (Medieval Islamic / European)</text></svg>`
};

// Application State
const state = {
  currentTheme: 'light',
  selectedFile: null,
  selectedImageDataUrl: null,
  selectedPresetId: null,
  currentArticleData: null,
  isLoading: false
};

// DOM Element Selectors
const DOM = {
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  apiStatusBadge: document.getElementById('api-status-badge'),
  apiStatusText: document.getElementById('api-status-text'),
  newAnalysisBtn: document.getElementById('new-analysis-btn'),
  brandLogoBtn: document.getElementById('brand-logo-btn'),

  // Sections
  heroSection: document.getElementById('hero-section'),
  loadingSection: document.getElementById('loading-section'),
  articleSection: document.getElementById('article-section'),

  // Upload Elements
  dropZone: document.getElementById('drop-zone'),
  fileInput: document.getElementById('file-input'),
  dropZoneIdle: document.getElementById('drop-zone-idle'),
  dropZonePreview: document.getElementById('drop-zone-preview'),
  previewImage: document.getElementById('preview-image'),
  previewFilename: document.getElementById('preview-filename'),
  previewFilesize: document.getElementById('preview-filesize'),
  removePreviewBtn: document.getElementById('remove-preview-btn'),
  browseBtn: document.getElementById('browse-btn'),
  analyzeBtn: document.getElementById('analyze-btn'),
  sampleCards: document.querySelectorAll('.sample-card'),

  // Loading Steps
  loadingStepTitle: document.getElementById('loading-step-title'),
  loadingStepDesc: document.getElementById('loading-step-desc'),
  steps: [
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3'),
    document.getElementById('step-4')
  ],

  // Article Elements
  backToSearchBtn: document.getElementById('back-to-search-btn'),
  printArticleBtn: document.getElementById('print-article-btn'),
  copyCitationBtn: document.getElementById('copy-citation-btn'),
  shareLinkBtn: document.getElementById('share-link-btn'),
  articleTitle: document.getElementById('article-title'),
  articleSubtitle: document.getElementById('article-subtitle'),
  pillEraVal: document.getElementById('pill-era-val'),
  pillRegionVal: document.getElementById('pill-region-val'),
  pillClassVal: document.getElementById('pill-class-val'),
  confidenceIndicator: document.getElementById('confidence-indicator'),
  confDot: document.getElementById('conf-dot'),
  confLabel: document.getElementById('conf-label'),
  cautionBanner: document.getElementById('caution-banner'),
  cautionText: document.getElementById('caution-text'),

  // Infobox
  infoboxTitle: document.getElementById('infobox-title'),
  infoboxImg: document.getElementById('infobox-img'),
  infoboxCaption: document.getElementById('infobox-caption'),
  infoClassification: document.getElementById('info-classification'),
  infoEra: document.getElementById('info-era'),
  infoRegion: document.getElementById('info-region'),
  infoMaterial: document.getElementById('info-material'),
  infoDiscovery: document.getElementById('info-discovery'),
  infoStatus: document.getElementById('info-status'),
  infoDimensions: document.getElementById('info-dimensions'),
  infoRecordId: document.getElementById('info-record-id'),

  // Article Sections
  overviewContent: document.getElementById('overview-content'),
  backgroundContent: document.getElementById('background-content'),
  originContent: document.getElementById('origin-content'),
  timelineContainer: document.getElementById('timeline-container'),
  significanceContent: document.getElementById('significance-content'),
  evolutionContent: document.getElementById('evolution-content'),
  factsContainer: document.getElementById('facts-container'),
  categoryTags: document.getElementById('category-tags'),
  referencesList: document.getElementById('references-list'),

  // TOC
  tocSidebar: document.getElementById('toc-sidebar'),
  tocToggleBtn: document.getElementById('toc-toggle-btn'),
  tocList: document.getElementById('toc-list'),
  tocLinks: document.querySelectorAll('.toc-link'),

  // Modals
  citationModal: document.getElementById('citation-modal'),
  closeCitationModal: document.getElementById('close-citation-modal'),
  citationFormatSelect: document.getElementById('citation-format-select'),
  citationTextOutput: document.getElementById('citation-text-output'),
  copyCitationTextBtn: document.getElementById('copy-citation-text-btn'),

  confidenceModal: document.getElementById('confidence-modal'),
  closeConfModal: document.getElementById('close-conf-modal'),
  closeConfModalBtn: document.getElementById('close-conf-modal-btn'),
  modalConfScore: document.getElementById('modal-conf-score'),
  modalConfLevel: document.getElementById('modal-conf-level'),
  modalConfExplanation: document.getElementById('modal-conf-explanation')
};

// ==========================================================================
// Theme Management
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('history-checker-theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
  setTheme(theme);

  // Listen to OS theme changes if user hasn't explicitly set preference
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('history-checker-theme')) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });

  DOM.themeToggleBtn.addEventListener('click', () => {
    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('history-checker-theme', newTheme);
  });
}

function setTheme(theme) {
  state.currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaColorScheme) {
    metaColorScheme.content = theme;
  }
}

// ==========================================================================
// API Status Checker
// ==========================================================================
async function checkApiStatus() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    if (data.apiKeyConfigured) {
      DOM.apiStatusBadge.className = 'api-status-badge live';
      DOM.apiStatusText.textContent = 'Vision AI: Active';
    } else {
      DOM.apiStatusBadge.className = 'api-status-badge demo';
      DOM.apiStatusText.textContent = 'Research Archive Mode (Demo)';
    }
  } catch (err) {
    DOM.apiStatusBadge.className = 'api-status-badge demo';
    DOM.apiStatusText.textContent = 'Offline Archive Mode';
  }
}

// ==========================================================================
// Upload & Dropzone Handling
// ==========================================================================
function initUploadHandlers() {
  // File input click
  DOM.browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    DOM.fileInput.click();
  });

  DOM.dropZone.addEventListener('click', () => {
    if (!state.selectedImageDataUrl) {
      DOM.fileInput.click();
    }
  });

  DOM.fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  });

  // Drag & Drop
  ['dragenter', 'dragover'].forEach(eventName => {
    DOM.dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      DOM.dropZone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    DOM.dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      DOM.dropZone.classList.remove('dragover');
    });
  });

  DOM.dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files && files.length > 0 && files[0].type.startsWith('image/')) {
      handleFileSelected(files[0]);
    }
  });

  // Clipboard Paste (Ctrl+V)
  window.addEventListener('paste', (e) => {
    if (DOM.heroSection.style.display === 'none') return;
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        handleFileSelected(file);
        break;
      }
    }
  });

  // Remove preview
  DOM.removePreviewBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetUpload();
  });

  // Sample cards click
  DOM.sampleCards.forEach(card => {
    card.addEventListener('click', () => {
      const presetId = card.getAttribute('data-preset');
      handlePresetSelected(presetId);
    });
  });

  // Analyze button click
  DOM.analyzeBtn.addEventListener('click', startAnalysis);
}

function handleFileSelected(file) {
  state.selectedFile = file;
  state.selectedPresetId = null;

  const reader = new FileReader();
  reader.onload = (e) => {
    state.selectedImageDataUrl = e.target.result;
    DOM.previewImage.src = state.selectedImageDataUrl;
    DOM.previewFilename.textContent = file.name;
    DOM.previewFilesize.textContent = formatBytes(file.size);

    DOM.dropZoneIdle.style.display = 'none';
    DOM.dropZonePreview.style.display = 'flex';
    DOM.analyzeBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

function handlePresetSelected(presetId) {
  state.selectedPresetId = presetId;
  state.selectedFile = null;
  const illustration = PRESET_ILLUSTRATIONS[presetId];
  state.selectedImageDataUrl = illustration;

  DOM.previewImage.src = illustration;
  DOM.previewFilename.textContent = `${presetId.toUpperCase()} Specimen (Preset)`;
  DOM.previewFilesize.textContent = 'Verified Catalog Sample';

  DOM.dropZoneIdle.style.display = 'none';
  DOM.dropZonePreview.style.display = 'flex';
  DOM.analyzeBtn.disabled = false;

  // Direct instant trigger for fluid UX
  startAnalysis();
}

function resetUpload() {
  state.selectedFile = null;
  state.selectedImageDataUrl = null;
  state.selectedPresetId = null;
  DOM.fileInput.value = '';
  DOM.previewImage.src = '';
  DOM.dropZonePreview.style.display = 'none';
  DOM.dropZoneIdle.style.display = 'block';
  DOM.analyzeBtn.disabled = true;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// ==========================================================================
// Analysis Workflow & API Call
// ==========================================================================
async function startAnalysis() {
  if (!state.selectedImageDataUrl && !state.selectedPresetId) return;

  // Switch to loading section
  DOM.heroSection.style.display = 'none';
  DOM.articleSection.style.display = 'none';
  DOM.loadingSection.style.display = 'flex';
  DOM.newAnalysisBtn.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Progressive loading animation
  runLoadingProgress();

  try {
    let resultData = null;

    if (state.selectedPresetId) {
      // Fast fetch for preset
      const res = await fetch(`/api/preset/${state.selectedPresetId}`);
      const json = await res.json();
      if (json.success) {
        resultData = json.data;
      } else {
        throw new Error(json.error || 'Failed to retrieve preset.');
      }
    } else {
      // Multi-part or JSON upload to /api/analyze
      const formData = new FormData();
      if (state.selectedFile) {
        formData.append('image', state.selectedFile);
      } else if (state.selectedImageDataUrl) {
        formData.append('imageBase64', state.selectedImageDataUrl);
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });

      const json = await res.json();
      if (json.success && json.data) {
        resultData = json.data;
      } else {
        throw new Error(json.error || 'Failed to analyze historical specimen.');
      }
    }

    // Small delay to let final step render smoothly
    await new Promise(r => setTimeout(r, 600));

    state.currentArticleData = resultData;
    renderArticle(resultData);

  } catch (error) {
    console.error('Analysis error:', error);
    alert(`Historical Analysis Notice: ${error.message}`);
    // Fall back to hero
    DOM.loadingSection.style.display = 'none';
    DOM.heroSection.style.display = 'flex';
  }
}

function runLoadingProgress() {
  const steps = [
    { title: "Examining Specimen Contours...", desc: "Analyzing archaeological contours, era hallmarks, and material morphology.", stepIndex: 0 },
    { title: "Cross-Referencing Historical Archives...", desc: "Matching features against museum repositories and primary records.", stepIndex: 1 },
    { title: "Synthesizing Chronological Milestones...", desc: "Mapping historical dating, provenance, and societal impact.", stepIndex: 2 },
    { title: "Compiling Wikipedia Encyclopedia Entry...", desc: "Formatting peer-reviewed academic layout and citation footnotes.", stepIndex: 3 }
  ];

  DOM.steps.forEach(s => s.className = 'step-item');
  DOM.steps[0].classList.add('step-active');

  steps.forEach((step, index) => {
    setTimeout(() => {
      if (DOM.loadingSection.style.display !== 'none') {
        DOM.loadingStepTitle.textContent = step.title;
        DOM.loadingStepDesc.textContent = step.desc;

        DOM.steps.forEach((s, idx) => {
          if (idx < index) {
            s.className = 'step-item step-done';
          } else if (idx === index) {
            s.className = 'step-item step-active';
          } else {
            s.className = 'step-item';
          }
        });
      }
    }, (index + 1) * 700);
  });
}

// ==========================================================================
// Article Rendering (Wikipedia-Style)
// ==========================================================================
function renderArticle(data) {
  DOM.loadingSection.style.display = 'none';
  DOM.heroSection.style.display = 'none';
  DOM.articleSection.style.display = 'block';
  DOM.newAnalysisBtn.style.display = 'inline-flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 1. Header Information
  DOM.articleTitle.textContent = data.title || "Historical Artifact";
  DOM.articleSubtitle.textContent = data.subtitle || "Archaeological & Historical Record";
  
  DOM.pillEraVal.textContent = data.infobox?.estimatedEra || "Undetermined Era";
  DOM.pillRegionVal.textContent = data.infobox?.originRegion || "Unknown Region";
  DOM.pillClassVal.textContent = data.infobox?.classification || "Material Artifact";

  // 2. Confidence Indicator & Caution Banner
  const conf = data.confidence || { level: "medium", score: 75, explanation: "Standard visual assessment." };
  DOM.confidenceIndicator.className = `confidence-indicator ${conf.level || 'medium'}`;
  DOM.confLabel.textContent = `${capitalize(conf.level)} Confidence (${conf.score || 80}%)`;

  if (conf.level === 'low' || conf.level === 'uncertain' || data.cautionNote) {
    DOM.cautionBanner.style.display = 'flex';
    DOM.cautionText.textContent = data.cautionNote || conf.explanation || "Identification contains ambiguities. Consult specialist curators for physical authentication.";
  } else {
    DOM.cautionBanner.style.display = 'none';
  }

  // 3. Infobox
  DOM.infoboxTitle.textContent = data.title;
  DOM.infoboxImg.src = state.selectedImageDataUrl || PRESET_ILLUSTRATIONS.antikythera;
  DOM.infoboxCaption.textContent = `${data.title} (${data.infobox?.estimatedEra || 'Historical Specimen'})`;

  DOM.infoClassification.textContent = data.infobox?.classification || "Historical Relic";
  DOM.infoEra.textContent = data.infobox?.estimatedEra || "N/A";
  DOM.infoRegion.textContent = data.infobox?.originRegion || "N/A";
  DOM.infoMaterial.textContent = data.infobox?.primaryMaterial || "N/A";
  DOM.infoDiscovery.textContent = data.infobox?.discoveryOrInvention || "N/A";
  DOM.infoStatus.textContent = data.infobox?.currentStatus || "Preserved in Museum / Archive";
  DOM.infoDimensions.textContent = data.infobox?.dimensions || "Standard Archival Proportions";
  DOM.infoRecordId.textContent = `${Math.floor(1000 + Math.random() * 9000)}-${data.title.substring(0, 3).toUpperCase()}`;

  // 4. Section 1: Overview
  renderTextParagraphs(DOM.overviewContent, data.overview);

  // 5. Section 2: Historical Background
  renderTextParagraphs(DOM.backgroundContent, data.historicalBackground);

  // 6. Section 3: Origin & Time Period
  renderTextParagraphs(DOM.originContent, data.originAndTimePeriod);

  // 7. Section 4: Timeline
  renderTimeline(data.timeline);

  // 8. Section 5: Cultural Significance
  renderTextParagraphs(DOM.significanceContent, data.culturalSignificance);

  // 9. Section 6: Evolution
  renderTextParagraphs(DOM.evolutionContent, data.evolution);

  // 10. Section 7: Interesting Facts
  renderInterestingFacts(data.interestingFacts);

  // 11. Categories
  renderCategories(data.relatedHistoricalContext);

  // 12. Sources & References
  renderReferences(data.sourcesAndReferences);

  // Setup TOC & active link observer
  setupTocObserver();
}

function renderTextParagraphs(container, text) {
  container.innerHTML = '';
  if (!text) {
    container.innerHTML = '<p class="text-muted">No specific archival notes recorded for this section.</p>';
    return;
  }

  const paragraphs = text.split(/\n\s*\n/);
  paragraphs.forEach(para => {
    if (para.trim()) {
      const p = document.createElement('p');
      // Format markdown bold/italics
      p.innerHTML = formatInlineMarkdown(para.trim());
      container.appendChild(p);
    }
  });
}

function formatInlineMarkdown(str) {
  return str
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>');
}

function renderTimeline(timelineArray) {
  DOM.timelineContainer.innerHTML = '';
  if (!timelineArray || !timelineArray.length) {
    DOM.timelineContainer.innerHTML = '<p class="text-muted">No chronological milestones documented.</p>';
    return;
  }

  timelineArray.forEach(item => {
    const el = document.createElement('div');
    el.className = 'timeline-item';
    el.innerHTML = `
      <div class="timeline-header">
        <span class="timeline-year">${escapeHtml(item.year)}</span>
        <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
      </div>
      <p class="timeline-desc">${escapeHtml(item.description)}</p>
    `;
    DOM.timelineContainer.appendChild(el);
  });
}

function renderInterestingFacts(facts) {
  DOM.factsContainer.innerHTML = '';
  if (!facts || !facts.length) {
    DOM.factsContainer.innerHTML = '<p class="text-muted">No additional trivia registered.</p>';
    return;
  }

  const icons = ['✨', '🔍', '📜', '⚖️', '💡', '🏷️'];
  facts.forEach((fact, idx) => {
    const card = document.createElement('div');
    card.className = 'fact-card';
    card.innerHTML = `
      <span class="fact-icon">${icons[idx % icons.length]}</span>
      <div class="fact-text">${escapeHtml(fact)}</div>
    `;
    DOM.factsContainer.appendChild(card);
  });
}

function renderCategories(tags) {
  DOM.categoryTags.innerHTML = '';
  const defaultTags = ["Material Culture", "Archaeological Artifacts", "World Heritage", "Preservation Science"];
  const list = tags && tags.length ? tags : defaultTags;
  
  list.forEach(tag => {
    const el = document.createElement('span');
    el.className = 'cat-tag';
    el.textContent = tag;
    DOM.categoryTags.appendChild(el);
  });
}

function renderReferences(sources) {
  DOM.referencesList.innerHTML = '';
  if (!sources || !sources.length) {
    DOM.referencesList.innerHTML = '<li class="ref-item">Primary Archaeological and Curatorial Archives.</li>';
    return;
  }

  sources.forEach((source, idx) => {
    const li = document.createElement('li');
    li.className = 'ref-item';
    li.id = `ref-${source.id || idx + 1}`;
    li.innerHTML = `
      <span>${escapeHtml(source.text || source)}</span>
      ${source.type ? `<span class="ref-type-badge">${escapeHtml(source.type)}</span>` : ''}
    `;
    DOM.referencesList.appendChild(li);
  });
}

// ==========================================================================
// Table of Contents & ScrollSpy
// ==========================================================================
let observer = null;

function setupTocObserver() {
  if (observer) {
    observer.disconnect();
  }

  const sections = document.querySelectorAll('.wiki-section');
  const tocItems = document.querySelectorAll('.toc-item');

  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        tocItems.forEach(item => {
          const link = item.querySelector('a');
          if (link && link.getAttribute('href') === `#${id}`) {
            tocItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-80px 0px -60% 0px',
    threshold: 0.1
  });

  sections.forEach(section => observer.observe(section));

  // TOC Hide/Show
  DOM.tocToggleBtn.onclick = () => {
    const isHidden = DOM.tocList.style.display === 'none';
    DOM.tocList.style.display = isHidden ? 'flex' : 'none';
    DOM.tocToggleBtn.textContent = isHidden ? '[hide]' : '[show]';
  };
}

// ==========================================================================
// Modals, Citations & Sharing
// ==========================================================================
function initModalsAndTools() {
  // Navigation & Reset Buttons
  DOM.backToSearchBtn.addEventListener('click', () => {
    DOM.articleSection.style.display = 'none';
    DOM.loadingSection.style.display = 'none';
    DOM.heroSection.style.display = 'flex';
    DOM.newAnalysisBtn.style.display = 'none';
    resetUpload();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  DOM.newAnalysisBtn.addEventListener('click', () => {
    DOM.backToSearchBtn.click();
  });

  DOM.brandLogoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    DOM.backToSearchBtn.click();
  });

  // Print Article
  DOM.printArticleBtn.addEventListener('click', () => {
    window.print();
  });

  // Citation Modal
  DOM.copyCitationBtn.addEventListener('click', openCitationModal);
  DOM.closeCitationModal.addEventListener('click', () => DOM.citationModal.close());
  DOM.citationFormatSelect.addEventListener('change', updateCitationText);
  DOM.copyCitationTextBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(DOM.citationTextOutput.textContent);
    DOM.copyCitationTextBtn.textContent = 'Copied!';
    setTimeout(() => {
      DOM.copyCitationTextBtn.textContent = 'Copy to Clipboard';
      DOM.citationModal.close();
    }, 1200);
  });

  // Confidence Modal
  DOM.confidenceIndicator.addEventListener('click', openConfidenceModal);
  DOM.closeConfModal.addEventListener('click', () => DOM.confidenceModal.close());
  DOM.closeConfModalBtn.addEventListener('click', () => DOM.confidenceModal.close());

  // Share
  DOM.shareLinkBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: DOM.articleTitle.textContent,
          text: `Read about ${DOM.articleTitle.textContent} on Echos Encyclopedia:`,
          url: window.location.href
        });
      } catch (e) {
        // Ignored if cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Encyclopedia article link copied to clipboard!');
    }
  });

  // Light dismiss on dialogs
  [DOM.citationModal, DOM.confidenceModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.close();
      }
    });
  });
}

function openCitationModal() {
  updateCitationText();
  DOM.citationModal.showModal();
}

function updateCitationText() {
  const format = DOM.citationFormatSelect.value;
  const title = state.currentArticleData?.title || 'Historical Specimen';
  const year = new Date().getFullYear();
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  let text = '';
  switch (format) {
    case 'apa':
      text = `Echos Contributors. (${year}). ${title}. Echos Encyclopedia. Retrieved ${dateStr}, from ${window.location.href}`;
      break;
    case 'mla':
      text = `"Echos: ${title}." Echos Encyclopedia, ${year}, ${window.location.href}. Accessed ${dateStr}.`;
      break;
    case 'chicago':
      text = `Echos Contributors. "${title}." Echos Encyclopedia. Last modified ${year}. ${window.location.href}.`;
      break;
    case 'bibtex':
      text = `@misc{echos_${title.toLowerCase().replace(/[^a-z0-9]/g, '_')},\n  author = {Echos Contributors},\n  title = {${title}},\n  year = {${year}},\n  url = {${window.location.href}}\n}`;
      break;
  }
  DOM.citationTextOutput.textContent = text;
}

function openConfidenceModal() {
  const conf = state.currentArticleData?.confidence || { level: "high", score: 95, explanation: "Identified with high accuracy." };
  DOM.modalConfScore.textContent = `${conf.score || 85}%`;
  DOM.modalConfLevel.textContent = `${capitalize(conf.level)} Confidence Verification`;
  DOM.modalConfExplanation.textContent = conf.explanation || "Identified based on distinct morphological, typological, and material characteristics.";
  DOM.confidenceModal.showModal();
}

// ==========================================================================
// Utilities
// ==========================================================================
function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================================================
// Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  checkApiStatus();
  initUploadHandlers();
  initModalsAndTools();
});
