const net=!!document.getElementById('network');
const params=new URLSearchParams(location.search);
if(net?params.get('scope')==='buy':params.get('scenario')?.startsWith('buy-')){
 const main=document.getElementById('main');
 const section=document.createElement('section');
 section.id=net?'network':'motion';
 main.replaceChildren(section);
 document.body.classList.remove('replay');
 document.title=(net?'بوم طبقهٔ سوم':'بازپخش طبقهٔ سوم')+' | ایویز';
 const {mount}=await import('./hub.js?v=3');
 mount(section,net?'network':'operations');
}else if(net)await import('/network/network.js?v=4');
else await import('/assets/replay-motion-r09.js?v=r09m5-p3');
