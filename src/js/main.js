import { initAnimations } from './animations.js';
import { initTabs } from './tabs.js';
import { initCarousel } from './carousel.js';
import { initAccordion } from './accordion.js';
import { initCounters } from './counter.js';
import { initHeader } from './header.js';
import { initCalculator } from './calculator.js';
import { initPipeline } from './pipeline.js';
import { initBot } from './bot.js';

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initAnimations();
  initTabs();
  initCarousel();
  initAccordion();
  initCounters();
  initCalculator();
  initPipeline();
  initBot();
});
