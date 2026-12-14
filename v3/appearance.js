// Apply the saved theme before the stylesheets paint a previous page's background.
(function(){
  'use strict';
  const dark=matchMedia('(prefers-color-scheme: dark)');
  const resolve=value=>value==='dark'||(value==='system'&&dark.matches)?'dark':'light';
  let saved;
  try{saved=JSON.parse(localStorage.getItem('sz3.theme'))}catch{}
  document.documentElement.dataset.theme=resolve(saved);
  window.V3Appearance={dark,resolve};
})();
