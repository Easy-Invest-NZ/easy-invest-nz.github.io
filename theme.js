/* Easy Invest NZ: gentle scroll motion (bars fill, cards fade in) */
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement;
  root.classList.add('js-anim');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
    if(el.classList.contains('rv'))el.classList.add('in');
    if(el.dataset.w!==undefined){el.style.width=el.dataset.w}
    if(el.dataset.to!==undefined)count(el);
  })},{rootMargin:'0px 0px -8% 0px',threshold:.1});
  function count(el){var to=+el.dataset.to,pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=null,d=900;
    function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=pre+v+suf;if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step)}
  function init(){
    document.querySelectorAll('.bar i u, .bars i u').forEach(function(u){var w=u.style.width;if(!w)return;u.dataset.w=w;u.style.transition='none';u.style.width='0';void u.offsetWidth;u.style.transition='width 1s cubic-bezier(.2,.7,.2,1)';io.observe(u)});
    document.querySelectorAll('.sc, .journey .st, #tools .row, .smp > a, .prin > div, .mods .mod, .feat li').forEach(function(el){el.classList.add('rv');io.observe(el)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* Easy Invest NZ: Learn mode switch on every page that has plain-English notes */
(function(){
  function init(){
    if(document.getElementById('lmt'))return;            // home page has its own switch
    if(!document.querySelector('.def'))return;
    var b=document.createElement('button');b.type='button';b.className='lmt-float';b.id='lmt';
    b.title='Explain investing terms in plain English';b.innerHTML='<i aria-hidden="true"></i>Learn mode';
    function set(on){document.body.classList.toggle('learn',on);b.setAttribute('aria-pressed',on?'true':'false');try{localStorage.setItem('ei_learn',on?'1':'0')}catch(e){}}
    var on=false;try{on=localStorage.getItem('ei_learn')==='1'}catch(e){}
    set(on);b.onclick=function(){set(b.getAttribute('aria-pressed')!=='true')};
    document.body.appendChild(b);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
