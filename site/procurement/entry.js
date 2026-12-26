const params=new URLSearchParams(location.search);
if(document.getElementById('network')){
 if(params.get('scope')==='buy'){
  const section=document.createElement('section');
  section.id='network';
  document.getElementById('main').replaceChildren(section);
  document.title='بوم طبقهٔ سوم | ایویز';
  const {mount}=await import('./hub.js?v=4');
  mount(section,'network');
 }else await import('/network/network.js?v=4');
}else{
 const main=document.getElementById('main');
 main.inert=true;
 main.setAttribute('aria-busy','true');
 try{
  await import('/assets/replay-motion-r09.js?v=r09m6');
 }catch(error){
  const link=document.createElement('a');
  link.href='/operations/';link.textContent='بازگشت به فهرست عملیات';
  main.replaceChildren('بازپخش در دسترس نیست. مسیر و اتصال را بررسی کنید. ',link);
  console.warn('Playback unavailable',error);
 }finally{main.inert=false;main.removeAttribute('aria-busy')}
}
