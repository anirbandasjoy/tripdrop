/**
 * Runs before first paint (inline, nonce-protected). Marks phones/tablets that are NOT running the
 * installed app, so the install screen shows without a flash of the website. Also captures
 * Android's install prompt, which can fire before React has loaded.
 */
export const INSTALL_GATE_SCRIPT = `(function(){try{
var ua=navigator.userAgent,d=document.documentElement;
var touchMac=/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
var mobile=/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua)||touchMac;
var standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true;
if(mobile&&!standalone)d.setAttribute('data-install-gate','1');
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__tdInstallPrompt=e;window.dispatchEvent(new Event('td-install-ready'));});
}catch(e){}})();`;
