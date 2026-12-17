(() => {
  'use strict';
  document.getElementById('work-open-arcade').addEventListener('click', () => {
    document.getElementById('work').close();
    document.getElementById('open-arcade').click();
  });
})();
