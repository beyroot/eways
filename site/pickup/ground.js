if(new URLSearchParams(location.search).get('via')==='ferfere')document.body.classList.add('from-ferfere');
const origins = document.querySelectorAll('[data-via]');
function showRoute(){
 const via = new URLSearchParams(location.search).get('via')==='ferfere'?'ferfere':'eways';
 document.body.dataset.origin=via;
 for (const link of origins){
   const active = link.dataset.via===via;
   link.setAttribute('aria-current',String(active));
   document.getElementById(link.dataset.via).hidden=!active;
 }
}
for (const link of origins) link.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 e.preventDefault();
 history.pushState({},'',link.href);
 showRoute();
});
window.addEventListener('popstate',showRoute);
showRoute();
