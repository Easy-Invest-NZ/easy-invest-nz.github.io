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

/* Easy Invest NZ: Learn mode on every page.
   A switch (bottom right) explains investing words in plain English where they first appear.
   Pages can add their own notes with <span class="def">; this adds notes for common words automatically.
   Not on the quiz, so it never gives answers away. */
(function(){
  var G=[
   ['shares',null,'Small pieces of ownership in a company. If the company does well, shares can rise in value and may pay dividends.'],
   ['ETF','ETFs','Exchange-traded fund: a fund you buy on the share market that holds many companies at once, like a ready-made basket.'],
   ['index fund','index funds','A fund that simply owns every company in a market index, such as the NZX 50 or S&P 500, usually with low fees.'],
   ['dividend yield',null,'The cash dividends paid each year as a share of the price. 3% on a $10 share is 30 cents a year.'],
   ['dividend','dividends','Cash a company pays its owners out of profit, usually once or twice a year.'],
   ['P/E',null,'Price to earnings: the share price divided by one year of profit per share. A P/E of 20 means paying $20 for each $1 of yearly profit.'],
   ['EPS',null,'Earnings per share: the company\'s yearly profit divided by its number of shares.'],
   ['earnings per share',null,'The company\'s yearly profit divided by its number of shares.'],
   ['revenue',null,'All the money a company takes in from sales, before any costs. Also called sales.'],
   ['net income',null,'Profit after every cost, interest and tax: what is left for the owners.'],
   ['operating margin',null,'Operating profit as a share of sales: cents kept from each dollar of sales before interest and tax.'],
   ['margin','margins','How many cents of profit a company keeps from each dollar of sales.'],
   ['free cash flow',null,'Cash left after running the business and paying for new equipment and buildings. It can pay dividends, buybacks or debt.'],
   ['cash flow',null,'Money actually coming in and going out, which can differ from reported profit.'],
   ['buyback','buybacks','When a company buys its own shares, so each remaining share owns a bigger slice of the profit.'],
   ['dilution',null,'When a company issues new shares, so each existing share owns a smaller slice.'],
   ['net cash',null,'Cash minus debt. Negative means the company owes more than it holds.'],
   ['net debt',null,'Debt minus cash: what the company would still owe if it used all its cash to pay debt.'],
   ['balance sheet',null,'A snapshot of what a company owns (cash, buildings) and owes (debt, bills) on one day.'],
   ['income statement',null,'The report of sales, costs and profit over a period, such as a quarter or a year.'],
   ['moat',null,'What protects a business from competitors, such as a strong brand, a network everyone uses, or low costs.'],
   ['hurdle',null,'The yearly return Easy Invest uses as a yardstick (12%) before a share is worth a closer look. A yardstick, not a recommendation.'],
   ['compounding','compound','When your returns start earning returns of their own, so money grows faster the longer you leave it.'],
   ['diversification','diversified','Spreading money across many companies or assets, so one bad result hurts less.'],
   ['volatility','volatile','How much a price swings up and down. More volatile means bigger swings both ways.'],
   ['market value','market cap','What the whole company is worth on the share market: share price times number of shares.'],
   ['valuation',null,'Working out what a company might be worth, to compare with its price.'],
   ['bull case',null,'What happens if things go better than expected.'],
   ['bear case',null,'What happens if things go worse than expected.'],
   ['base case',null,'The most likely path, if things go roughly as expected.'],
   ['KiwiSaver',null,'New Zealand\'s voluntary work-based retirement savings scheme, with contributions from you, your employer and the government.'],
   ['term deposit','term deposits','Money left with a bank for a fixed time at a fixed interest rate.'],
   ['bond','bonds','A loan you make to a government or company, which pays you interest and repays the amount at the end.'],
   ['interest cover',null,'Operating profit divided by interest cost: how many times over a company can pay the interest on its debt.'],
   ['goodwill',null,'An accounting amount left over when a company buys another for more than its net assets are worth.'],
   ['fee','fees','What a fund or platform charges you each year, usually a percentage of your money. Small differences add up over decades.'],
   ['recession',null,'A period when the economy shrinks and jobs and profits usually fall.'],
   ['inflation',null,'Prices rising over time, so each dollar buys a little less.'],
   ['portfolio',null,'All the investments you own, taken together.']
  ];
  var SKIP='script,style,nav,footer,button,a,input,select,textarea,label,code,h1,h2,h3,h4,h5,h6,summary,legend,table,.def,.lm,.lmt,.lmt-float,svg,[data-nolearn]';
  var used={},added=0,timer=null;
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}
  function blockOf(n){var e=n.parentElement;while(e&&e!==document.body){var d=getComputedStyle(e).display;if(d!=='inline'&&d!=='inline-block'&&d!=='contents')return e;e=e.parentElement}return null}
  function annotate(){
    var root=document.querySelector('main')||document.body;
    var have={};document.querySelectorAll('.def:not(.auto) b').forEach(function(b){var t=b.textContent.toLowerCase();t.split(/[(:]/)[0].split(/,| and /).forEach(function(x){x=x.trim();if(x)have[x]=1});(t.match(/\(([^)]+)\)/g)||[]).forEach(function(x){have[x.replace(/[()]/g,'').trim()]=1})});
    var terms=[];G.forEach(function(g){if(have[g[0].toLowerCase()]||(g[1]&&have[g[1].toLowerCase()]))return;[g[0],g[1]].forEach(function(w){if(w)terms.push([w,g[0],g[2]])})});
    terms.sort(function(a,b){return b[0].length-a[0].length});
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){if(!n.nodeValue||n.nodeValue.trim().length<3)return NodeFilter.FILTER_REJECT;var p=n.parentElement;if(!p||p.closest(SKIP)||p.closest('[hidden]'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
    var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(var k=0;k<nodes.length&&added<25;k++){
      var n=nodes[k],txt=n.nodeValue;
      for(var t=0;t<terms.length;t++){
        var w=terms[t],key=w[1].toLowerCase();if(used[key])continue;
        var re=new RegExp('(^|[^A-Za-z0-9/])('+esc(w[0])+')(?![A-Za-z0-9])',w[0]===w[0].toUpperCase()&&w[0].length<5?'':'i');
        var m=re.exec(txt);if(!m)continue;
        var start=m.index+m[1].length,end=start+m[2].length;
        var after=n.splitText(start);after.splitText(end-start);
        var span=document.createElement('span');span.className='lm';span.textContent=after.nodeValue;after.parentNode.replaceChild(span,after);
        var blk=blockOf(span);if(blk&&/^H[1-6]$/.test(blk.tagName)){span.replaceWith(document.createTextNode(span.textContent));continue}var def=document.createElement('span');def.className='def auto';
        var b=document.createElement('b');b.textContent=m[2].charAt(0).toUpperCase()+m[2].slice(1)+':';def.appendChild(b);def.appendChild(document.createTextNode(' '+w[2]));
        var pd=blk&&blk.parentElement?getComputedStyle(blk.parentElement).display:'';
        if(blk&&(/^(TD|TH|LI|SUMMARY|LEGEND|LABEL)$/.test(blk.tagName)||/flex|grid/.test(pd)))blk.appendChild(def);
        else if(blk&&blk.parentNode)blk.parentNode.insertBefore(def,blk.nextSibling);
        else span.parentNode.insertBefore(def,span.nextSibling);
        used[key]=1;added++;break;
      }
    }
  }
  function watch(){
    var root=document.querySelector('main')||document.body;
    new MutationObserver(function(ms){
      if(!document.body.classList.contains('learn'))return;
      var fresh=ms.some(function(m){return [].some.call(m.addedNodes,function(n){return n.nodeType===1&&!(n.classList&&(n.classList.contains('def')||n.classList.contains('lm')))||n.nodeType===3})});
      if(fresh){clearTimeout(timer);timer=setTimeout(annotate,300)}
    }).observe(root,{childList:true,subtree:true});
  }
  function init(){
    if(/quiz\.html$/.test(location.pathname)||document.querySelector('#quiz'))return;   // never on the quiz
    var b=document.getElementById('lmt');
    if(!b){b=document.createElement('button');b.type='button';b.className='lmt-float';b.id='lmt';b.title='Explain investing words in plain English';b.innerHTML='<i aria-hidden="true"></i>Learn mode';document.body.appendChild(b);document.body.classList.add('has-lmt');
      b.onclick=function(){set(b.getAttribute('aria-pressed')!=='true')}}
    else{new MutationObserver(function(){if(document.body.classList.contains('learn'))annotate()}).observe(document.body,{attributes:true,attributeFilter:['class']});if(document.body.classList.contains('learn'))annotate()}
    function set(on){if(on)annotate();document.body.classList.toggle('learn',on);b.setAttribute('aria-pressed',on?'true':'false');try{localStorage.setItem('ei_learn',on?'1':'0')}catch(e){}}
    watch();
    var on=false;try{on=localStorage.getItem('ei_learn')==='1'}catch(e){}
    if(on){annotate();if(b.classList.contains('lmt-float'))set(true)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
