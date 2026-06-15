/**
 * SnippetUI - Core Application Controller
 */
import './style.css';
import './mobile.css';
import { renderLanding } from './landing.js';
import { renderLibrary } from './library.js';
import { renderExtensionShowcase } from './extension.js';
import { renderPrivacy } from './privacy.js';
import { renderTerms } from './terms.js';
import { render404 } from './error404.js';
import { renderCliGuide } from './cliguide.js';
import { renderEditor } from './editor.js';
import { renderEmbedView } from './editor/embed-view.js';
import Lenis from 'lenis';
import { t, getCurrentLanguage, setLanguage } from './i18n.js';
import { COMPONENTS_DATABASE } from './library/index.js';

// Elements Cache
const appContainer = document.getElementById('app');
const navbar = document.getElementById('main-navbar');
const navLinks = document.querySelectorAll('.nav-link');
const mobileToggle = document.getElementById('mobile-toggle');
const navMenu = document.getElementById('nav-menu');
const brandLogo = document.getElementById('brand-logo');
const btnBrowseCta = document.getElementById('btn-browse-cta');

function updateNavbarTranslations() {
  const homeLink = document.querySelector('.nav-link[data-target="landing"]');
  if (homeLink) homeLink.textContent = t('nav_home');
  
  const pipelineLink = document.querySelector('a[href="#pipeline-section"]');
  if (pipelineLink) pipelineLink.textContent = t('nav_pipeline');
  
  const categoriesLink = document.querySelector('a[href="#categories-scroll-track"]');
  if (categoriesLink) categoriesLink.textContent = t('nav_categories');
  
  const extensionLink = document.querySelector('a[href="#extension-section"]');
  if (extensionLink) extensionLink.textContent = t('nav_extension');
  
  const faqLink = document.querySelector('a[href="#faq-section"]');
  if (faqLink) faqLink.textContent = t('nav_faq');
  
  const browseCta = document.getElementById('btn-browse-cta');
  if (browseCta) browseCta.textContent = t('nav_browse');
}

// Global Router State
let currentView = null; // 'landing' or 'library'
let currentPage = null; // Store active page instance with destroy hooks
let globalLenis = null;  // Store global Lenis scroll controller

function closeMobileMenu() {
  mobileToggle.classList.remove('active');
  navMenu.classList.remove('active');
  const bars = mobileToggle.querySelectorAll('.bar');
  bars.forEach(bar => {
    bar.style.transform = 'none';
    bar.style.opacity = '1';
  });
}

// Helper to dynamically update HTML metadata & JSON-LD structured schemas for search indexation
function updateMeta(title, description, component = null) {
  // Update Document Title
  document.title = title;
  
  // Update Meta Descriptions
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);
  
  const twDesc = document.querySelector('meta[property="twitter:description"]');
  if (twDesc) twDesc.setAttribute('content', description);
  
  // Update Meta Titles
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  
  const twTitle = document.querySelector('meta[property="twitter:title"]');
  if (twTitle) twTitle.setAttribute('content', title);
  
  // Update Dynamic JSON-LD Structured Schema
  let dynamicSchema = document.getElementById('dynamic-ld-schema');
  if (dynamicSchema) {
    dynamicSchema.remove();
  }
  
  if (component) {
    const schemaObj = {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      "name": component.name,
      "description": `Premium UI Component: ${component.name}. Category: ${component.category}. Framework-agnostic copy-paste code snippet.`,
      "programmingLanguage": ["HTML", "CSS", "JavaScript"],
      "codeSampleType": "UI Component Code Snippet",
      "runtimePlatform": ["Browser", "React", "Vue", "Svelte"],
      "targetProduct": {
        "@type": "SoftwareApplication",
        "name": "SnippetUI",
        "url": "https://navishkumar1.github.io/Snippetui/"
      }
    };
    
    const script = document.createElement('script');
    script.id = 'dynamic-ld-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaObj);
    document.head.appendChild(script);
  }
}

// 1. Core Routing Manager
function navigate(target) {
  // Clear any existing active mobile menu states
  closeMobileMenu();

  // Reset page-specific body classes by default
  document.body.classList.remove('editor-page-active');

  // Prevent redundant renders
  if (currentView === target) return;

  // Clean up previous page resources before rendering new one
  if (currentPage && typeof currentPage.destroy === 'function') {
    currentPage.destroy();
  }

  currentView = target;

  // Sync active states on navigation links
  navLinks.forEach(link => {
    if (link.getAttribute('data-target') === target) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Render view & Navbar visibility coordination
  let page;
  let title = 'SnippetUI | ' + t('lib_subtitle');
  let description = 'Access SnippetUI, the ultimate premium UI components library. Copy-paste high-performance HTML & CSS snippets for monetization cards, checkout forms, animated buttons, text animations, interactive 3D globes, responsive dashboard layouts, design containers, navigation sidebars, capsule docks, background animations, and glitch 404 error pages.';
  let activeComponent = null;

  if (target.startsWith('editor')) {
    navbar.style.display = 'none';
    appContainer.classList.remove('with-nav');
    appContainer.classList.add('no-nav');
    document.body.classList.remove('library-page-active');
    document.body.classList.add('editor-page-active');

    if (globalLenis) {
      globalLenis.destroy();
      globalLenis = null;
    }

    const parts = target.split('?');
    const params = new URLSearchParams(parts[1] || '');
    const compId = params.get('component') || '';
    page = renderEditor(navigate, compId);
    window.location.hash = target;
    
    const comp = COMPONENTS_DATABASE.find(c => c.id === compId);
    if (comp) {
      activeComponent = comp;
      title = `${comp.name} HTML & CSS Code Snippet | SnippetUI`;
      description = `Copy-paste the clean code sample and CSS variables for the premium ${comp.name} component. Highly responsive, zero dependencies frontend snippet.`;
    } else {
      title = 'Code Editor | SnippetUI';
      description = 'Tweak variables and preview styling rules dynamically in SnippetUI Sandbox.';
    }
  } else if (target.startsWith('embed')) {
    navbar.style.display = 'none';
    appContainer.classList.remove('with-nav');
    appContainer.classList.add('no-nav');
    document.body.classList.remove('library-page-active');
    document.body.classList.remove('editor-page-active');

    if (globalLenis) {
      globalLenis.destroy();
      globalLenis = null;
    }

    const parts = target.split('?');
    const params = new URLSearchParams(parts[1] || '');
    const compId = params.get('component') || '';
    const code = params.get('code') || '';
    page = renderEmbedView(compId, code);
    window.location.hash = target;
    title = 'Embed Preview | SnippetUI';
    description = 'Responsive fullscreen embed preview of SnippetUI components.';
  } else if (target.startsWith('library')) {
    navbar.style.display = 'none';
    appContainer.classList.remove('with-nav');
    appContainer.classList.add('no-nav');
    document.body.classList.add('library-page-active');

    if (globalLenis) {
      globalLenis.destroy();
      globalLenis = null;
    }

    const parts = target.split('?');
    const category = parts[1]?.split('=')[1] || 'all';
    page = renderLibrary(navigate, category);
    window.location.hash = target;
    
    const catName = category === 'all' ? 'All' : category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ');
    title = `${catName} UI Components Library | SnippetUI`;
    description = `Browse and copy-paste premium ${catName} components. View source code styles, config variables, and animations built using vanilla CSS modules.`;
  } else if (target === 'extension') {
    navbar.style.display = 'none';
    appContainer.classList.remove('with-nav');
    appContainer.classList.add('no-nav');
    document.body.classList.remove('library-page-active');

    // Lazy initialize global Lenis on window if not exists
    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    // Resume global Lenis scroll tracking
    globalLenis.start();

    page = renderExtensionShowcase(navigate);
    window.location.hash = 'extension';
    title = t('nav_extension') + ' | SnippetUI';
    description = 'Download and integrate the official SnippetUI VS Code Extension to insert interactive cards, buttons, sidebars, and globes directly inside your projects.';
  } else if (target === 'privacy') {
    navbar.style.display = 'block';
    appContainer.classList.remove('no-nav');
    appContainer.classList.add('with-nav');
    document.body.classList.remove('library-page-active');

    // Lazy initialize global Lenis on window if not exists
    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    // Resume global Lenis scroll tracking
    globalLenis.start();

    page = renderPrivacy(navigate);
    window.location.hash = 'privacy';
    title = t('privacy_title') + ' | SnippetUI';
    description = 'SnippetUI Privacy Policy - Learn about our zero tracking, zero registration, 100% local database storage privacy commitments.';
  } else if (target === 'terms') {
    navbar.style.display = 'block';
    appContainer.classList.remove('no-nav');
    appContainer.classList.add('with-nav');
    document.body.classList.remove('library-page-active');

    // Lazy initialize global Lenis on window if not exists
    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    // Resume global Lenis scroll tracking
    globalLenis.start();

    page = renderTerms(navigate);
    window.location.hash = 'terms';
    title = t('terms_title') + ' | SnippetUI';
    description = 'SnippetUI Terms of Service - Review open-source MIT license declarations and local workspace customizer terms.';
  } else if (target === '404') {
    navbar.style.display = 'block';
    appContainer.classList.remove('no-nav');
    appContainer.classList.add('with-nav');
    document.body.classList.remove('library-page-active');

    // Lazy initialize global Lenis on window if not exists
    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    // Resume global Lenis scroll tracking
    globalLenis.start();

    page = render404(navigate);
    window.location.hash = '404';
    title = t('err_title') + ' | SnippetUI';
    description = '404 Resource Not Found - The requested coordinates or premium components have drifted into deep space.';
  } else if (target === 'cli-guide') {
    navbar.style.display = 'block';
    appContainer.classList.remove('no-nav');
    appContainer.classList.add('with-nav');
    document.body.classList.remove('library-page-active');

    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    globalLenis.start();

    page = renderCliGuide(navigate);
    window.location.hash = 'cli-guide';
    title = t('cli_title') + ' | SnippetUI';
    description = 'Learn how to install components from your terminal. Initialize config mappings, inject styles, and sync variables using SnippetUI CLI.';
  } else {
    navbar.style.display = 'block';
    appContainer.classList.remove('no-nav');
    appContainer.classList.add('with-nav');
    document.body.classList.remove('library-page-active');

    // Lazy initialize global Lenis on window if not exists
    if (!globalLenis) {
      globalLenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        duration: 1.2
      });
    }
    // Resume global Lenis scroll tracking
    globalLenis.start();

    page = renderLanding(navigate);
    window.location.hash = 'landing';
    title = 'SnippetUI | ' + t('lib_subtitle');
  }
  currentPage = page;
  updateMeta(title, description, activeComponent);
  document.documentElement.lang = getCurrentLanguage();

  // Smooth fade transition between pages
  appContainer.style.opacity = 0;
  appContainer.style.transform = 'translateY(10px)';
  appContainer.style.transition = 'opacity 0.2s ease, transform 0.2s ease';

  setTimeout(() => {
    appContainer.innerHTML = page.html;
    page.init(appContainer);
    
    // Fade in
    appContainer.style.opacity = 1;
    appContainer.style.transform = 'translateY(0)';
  }, 200);

  // Scroll to top on new page load
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// 2. Reactive Scroll sizing capsule Navbar Animation & Scroll Spy
function updateNavbarActiveLink() {
  if (currentView !== 'landing') return;

  const sections = [
    { id: 'landing', link: document.querySelector('.nav-link[data-target="landing"]') },
    { id: 'pipeline-section', link: document.querySelector('a[href="#pipeline-section"]') },
    { id: 'categories-scroll-track', link: document.querySelector('a[href="#categories-scroll-track"]') },
    { id: 'extension-section', link: document.querySelector('a[href="#extension-section"]') },
    { id: 'faq-section', link: document.querySelector('a[href="#faq-section"]') }
  ];

  let activeSectionId = 'landing';

  sections.forEach(sec => {
    if (!sec.link) return;
    let element;
    if (sec.id === 'landing') {
      element = document.querySelector('.hero-section');
    } else {
      element = document.getElementById(sec.id);
    }
    
    if (element) {
      const rect = element.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.45) {
        activeSectionId = sec.id;
      }
    }
  });

  sections.forEach(sec => {
    if (!sec.link) return;
    if (sec.id === activeSectionId) {
      sec.link.classList.add('active');
    } else {
      sec.link.classList.remove('active');
    }
  });
}

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateNavbarActiveLink();
});

// 3. Setup Navigation Event Listeners
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const target = link.getAttribute('data-target');
    if (target) {
      e.preventDefault();
      closeMobileMenu();
      navigate(target);
    }
  });
});

// Intercept scroll anchors with Lenis smooth scroll
document.querySelectorAll('.nav-anchor').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    closeMobileMenu();
    const hash = anchor.getAttribute('href');
    
    if (currentView !== 'landing') {
      navigate('landing');
      
      // Let the landing page render, then scroll smoothly
      setTimeout(() => {
        const targetElement = document.querySelector(hash);
        if (targetElement && globalLenis) {
          globalLenis.scrollTo(targetElement);
        } else if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 350);
    } else {
      const targetElement = document.querySelector(hash);
      if (targetElement && globalLenis) {
        globalLenis.scrollTo(targetElement);
      } else if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// Brand Logo & CTAs triggers
brandLogo.addEventListener('click', (e) => {
  e.preventDefault();
  closeMobileMenu();
  navigate('landing');
});

btnBrowseCta.addEventListener('click', (e) => {
  e.preventDefault();
  closeMobileMenu();
  navigate('library');
});

// 4. Mobile Burger menu toggle
mobileToggle.addEventListener('click', () => {
  mobileToggle.classList.toggle('active');
  navMenu.classList.toggle('active');
  
  // Transform burger bar animations
  const bars = mobileToggle.querySelectorAll('.bar');
  if (mobileToggle.classList.contains('active')) {
    bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
    bars[1].style.opacity = '0';
    bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
  } else {
    bars[0].style.transform = 'none';
    bars[1].style.opacity = '1';
    bars[2].style.transform = 'none';
  }
});

// 5. Initial Hash Routing resolution
function handleHashRoute() {
  // Setup navbar language selector binding
  const select = document.getElementById('global-lang-select');
  if (select) {
    select.value = getCurrentLanguage();
    if (!select.hasAttribute('data-bound')) {
      select.setAttribute('data-bound', 'true');
      select.addEventListener('change', (e) => {
        setLanguage(e.target.value);
      });
    }
  }

  // Update navbar translations
  updateNavbarTranslations();

  const hash = window.location.hash;
  if (hash.startsWith('#editor')) {
    const parts = hash.substring(1).split('?');
    const params = new URLSearchParams(parts[1] || '');
    const compId = params.get('component') || '';
    const code = params.get('code') || '';
    navigate(`editor?component=${compId}${code ? `&code=${code}` : ''}`);
  } else if (hash.startsWith('#embed')) {
    const parts = hash.substring(1).split('?');
    const params = new URLSearchParams(parts[1] || '');
    const compId = params.get('component') || '';
    const code = params.get('code') || '';
    const tailwind = params.get('tailwind') || '';
    const mode = params.get('mode') || '';
    navigate(`embed?component=${compId}${code ? `&code=${code}` : ''}${tailwind ? `&tailwind=${tailwind}` : ''}${mode ? `&mode=${mode}` : ''}`);
  } else if (hash.startsWith('#library')) {
    const parts = hash.substring(1).split('?');
    const category = parts[1]?.split('=')[1] || 'all';
    navigate(`library?category=${category}`);
  } else if (hash === '#extension') {
    navigate('extension');
  } else if (hash === '#privacy') {
    navigate('privacy');
  } else if (hash === '#terms') {
    navigate('terms');
  } else if (hash === '#404') {
    navigate('404');
  } else if (hash === '#cli-guide') {
    navigate('cli-guide');
  } else if (hash === '' || hash === '#landing') {
    navigate('landing');
  } else {
    navigate('404');
  }
}

// Coordinate language changes globally to trigger re-renders
window.addEventListener('languagechanged', (e) => {
  const select = document.getElementById('global-lang-select');
  if (select) select.value = e.detail.lang;

  updateNavbarTranslations();

  if (currentView) {
    const activeTarget = currentView;
    currentView = null; // Bypass routing cache check
    navigate(activeTarget);
  }
});

// Window load and hashchange hooks
window.addEventListener('DOMContentLoaded', handleHashRoute);
window.addEventListener('hashchange', handleHashRoute);

// Register Service Worker for offline capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        console.log('[SnippetUI] Service Worker registered successfully with scope:', reg.scope);
      })
      .catch(err => {
        console.error('[SnippetUI] Service Worker registration failed:', err);
      });
  });
}
