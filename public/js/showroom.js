// Showroom script: toggles and loading
(function() {
  var $ = function(sel) { return document.querySelector(sel); };
  var $$ = function(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // Loading overlay: hide after load
  window.addEventListener('load', function() {
    var loading = $('#showroom-loading');
    if (loading) loading.classList.add('hidden');
  });

  // Scene panel
  var scenePanel = $('#scene-panel');
  $$('.js-open-scenes').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (scenePanel) scenePanel.classList.remove('hidden');
    });
  });

  // Function panel
  var functionPanel = $('#function-panel');
  $$('.js-open-functions').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (functionPanel) functionPanel.classList.remove('hidden');
    });
  });

  // Close panels
  $$('.js-close-panel').forEach(function(btn) {
    btn.addEventListener('click', function() {
      scenePanel && scenePanel.classList.add('hidden');
      functionPanel && functionPanel.classList.add('hidden');
    });
  });

  // Close when clicking outside the card
  [scenePanel, functionPanel].forEach(function(panel) {
    panel && panel.addEventListener('click', function(e) {
      if (e.target === panel) panel.classList.add('hidden');
    });
  });

  // Support strip toggle
  var supportStrip = $('#support-strip');
  var supportHidden = $('#support-hidden');
  var hideBtn = supportStrip ? supportStrip.querySelector('.support-hide-btn') : null;
  if (hideBtn && supportStrip && supportHidden) {
    hideBtn.addEventListener('click', function() {
      supportStrip.classList.add('hidden');
      supportHidden.classList.remove('hidden');
    });
    supportHidden.addEventListener('click', function() {
      supportHidden.classList.add('hidden');
      supportStrip.classList.remove('hidden');
    });
  }
})();


