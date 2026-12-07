(() => {
  'use strict';
  const button = document.getElementById('printTopics');
  button.hidden = false;
  button.addEventListener('click', () => window.print());
  // Expand practice questions for printing, then preserve the reader's view.
  let closedBeforePrint = [];
  window.addEventListener('beforeprint', () => {
    closedBeforePrint = [...document.querySelectorAll('details:not([open])')];
    closedBeforePrint.forEach(details => { details.open = true; });
  });
  window.addEventListener('afterprint', () => {
    closedBeforePrint.forEach(details => { details.open = false; });
    closedBeforePrint = [];
  });
})();
