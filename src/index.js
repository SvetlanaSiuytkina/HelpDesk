import { renderTickets, setupCreateForm } from './tickets.js';

function initApp() {
  renderTickets();
  setupCreateForm();
}

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});