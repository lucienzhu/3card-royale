'use strict';
window.SZ_STANDALONE=true;
window.SZ_MEDIA='v3/';
window.SZ_CLASSIC_ROOT='classic/';
const routeParams=new URLSearchParams(location.search);
if(/\/(index\.html)?$/.test(location.pathname)&&!routeParams.has('from')&&
  ['seed','first','daily','lesson','classic','policy','transfer','resume','version'].some(k=>routeParams.has(k)))
  location.replace('play.html'+location.search+location.hash);
if(location.protocol!=='file:'){
  const manifest=document.createElement('link');manifest.rel='manifest';
  manifest.href='site.webmanifest';document.head.append(manifest);
}