/* CASOR shared site helpers: global logo resolution and safe fallback. */
(function(){
  'use strict';
  const API='https://script.google.com/macros/s/AKfycbx2D283XPez04vyGjzXqMgcxRHy6McfP7JOe7x4Hus_40po1HHSxytcJxTg0cLF66rP/exec';
  function jsonp(params){return new Promise((resolve,reject)=>{const cb='casorShared'+Math.random().toString(36).slice(2),s=document.createElement('script');let done=false;const cleanup=()=>{clearTimeout(t);s.remove()};window[cb]=v=>{if(done){delete window[cb];return;}done=true;cleanup();delete window[cb];resolve(v)};const t=setTimeout(()=>{if(done)return;done=true;s.remove();/* A slow Apps Script response may still execute its JSONP callback after timeout. Keep a one-use no-op instead of deleting it and causing an uncaught ReferenceError. */window[cb]=()=>{delete window[cb]};reject(new Error('CASOR settings request timed out'));},12000);s.onerror=()=>{if(done)return;done=true;cleanup();delete window[cb];reject(new Error('CASOR settings unavailable'))};s.src=API+'?'+new URLSearchParams({...params,callback:cb});document.head.appendChild(s)});}
  function fallback(img){const local=img.getAttribute('data-default-logo')||'images/casor-logo.jpg';if(img.src!==new URL(local,document.baseURI).href){img.hidden=false;img.src=local;return;}img.hidden=false;}
  const logoImages=[...document.querySelectorAll('.logo-box img, img[src*=\"casor-logo\"], img[alt*=\"logo\" i]')];
  logoImages.forEach(img=>{img.addEventListener('error',()=>fallback(img),{once:true});img.loading='eager';img.referrerPolicy='no-referrer';});
  jsonp({action:'publicSettings'}).then(r=>{
    if(r&&r.logoUrl){logoImages.forEach(img=>{img.hidden=false;img.src=r.logoUrl;});document.documentElement.style.setProperty('--casor-hero-logo','url(\"'+String(r.logoUrl).replace(/\"/g,'%22')+'\")');}
    else logoImages.forEach(img=>{if(!img.complete||img.naturalWidth===0)fallback(img);});

  }).catch(()=>logoImages.forEach(img=>{if(img.complete&&img.naturalWidth===0)fallback(img);}));
  document.getElementById('closeDeveloperPhoto')?.addEventListener('click',()=>document.getElementById('developerPhotoModal')?.classList.remove('open'));document.getElementById('developerPhotoModal')?.addEventListener('click',e=>{if(e.target.id==='developerPhotoModal')e.currentTarget.classList.remove('open')});
})();
