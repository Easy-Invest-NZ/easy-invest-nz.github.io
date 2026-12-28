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
