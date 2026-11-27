(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* videos: play when in view (muted), tap toggles sound */
  document.querySelectorAll('.frame video').forEach(function(v){
    var badge = v.parentNode.querySelector('.snd');
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        es.forEach(function(e){
          if(e.isIntersecting){ var p=v.play(); if(p&&p.catch)p.catch(function(){}); }
          else { v.pause(); }
        });
      },{threshold:.5}).observe(v);
    }
    v.parentNode.addEventListener('click',function(){
      v.muted=!v.muted;
      if(badge) badge.textContent = v.muted ? 'tap for sound' : 'sound on';
      var p=v.play(); if(p&&p.catch)p.catch(function(){});
    });
  });

  /* progress bar works without GSAP */
  var bar=document.getElementById('progress');
  function prog(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}
  addEventListener('scroll',prog,{passive:true}); prog();


  /* proposal: "No" runs away; if she ever catches it, it turns into "Yes" */
  (function(){
    var arena=document.getElementById('arena'),yes=document.getElementById('yes'),no=document.getElementById('no'),reply=document.getElementById('reply');
    if(!arena) return;
    var dodges=0,done=false,quips=['That\u2019s a lie \ud83d\ude02','You will still marry me, whether you like it or not \ud83d\ude0f','Still a lie \ud83d\ude1c','Nice try. You\u2019re marrying me anyway \ud83d\ude02','Last try, I promise \ud83d\ude0c'];
    function place(el,x,y){el.style.left=x+'px';el.style.top=y+'px';}
    function layout(){
      var w=arena.clientWidth,h=arena.clientHeight;
      place(yes,w/2-yes.offsetWidth-14,h/2-yes.offsetHeight/2);
      place(no,w/2+14,h/2-no.offsetHeight/2);
    }
    layout(); addEventListener('resize',function(){if(dodges===0&&!done)layout()});
    addEventListener('load',function(){if(dodges===0&&!done)layout()});
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&dodges===0&&!done)layout()})},{threshold:.2}).observe(arena);
    function overlap(a,b){return !(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom);}
    function run(){
      var w=arena.clientWidth,h=arena.clientHeight,bw=no.offsetWidth,bh=no.offsetHeight,y=yes.offsetLeft,yr={left:yes.offsetLeft-12,top:yes.offsetTop-12,right:yes.offsetLeft+yes.offsetWidth+12,bottom:yes.offsetTop+yes.offsetHeight+12};
      for(var i=0;i<14;i++){
        var x=Math.random()*(w-bw),t=Math.random()*(h-bh);
        var nr={left:x,top:t,right:x+bw,bottom:t+bh};
        var far=Math.abs(x-no.offsetLeft)+Math.abs(t-no.offsetTop)>110;
        if(!overlap(nr,yr)&&far){place(no,x,t);return;}
      }
      place(no,Math.random()*(w-bw),Math.random()*(h-bh));
    }
    function celebrate(){
      if(done) return; done=true;
      yes.classList.add('gone'); no.classList.add('gone');
      reply.classList.remove('sm'); reply.textContent='I knew it \ud83d\ude02\ud83d\udc8d';
      var em=['\ud83d\udc8d','\u2764\ufe0f','\ud83d\ude02','\ud83e\udd70','\u2728','\ud83d\udc96'],r=reply.getBoundingClientRect();
      for(var i=0;i<44;i++){
        var n=document.createElement('span');n.textContent=em[i%em.length];
        n.style.cssText='position:fixed;z-index:70;pointer-events:none;font-size:'+(18+Math.random()*22)+'px;left:'+(r.left+r.width/2)+'px;top:'+(innerHeight*0.62)+'px';
        document.body.appendChild(n);
        var dx=(Math.random()-.5)*innerWidth*1.1,dy=-(innerHeight*(.35+Math.random()*.5));
        var a=n.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) rotate('+((Math.random()-.5)*360)+'deg)',opacity:0}],{duration:1800+Math.random()*1400,easing:'cubic-bezier(.2,.7,.3,1)',delay:Math.random()*300});
        a.onfinish=(function(el){return function(){el.remove()}})(n);
      }
    }
    function dodge(e){
      if(done) return; if(e&&e.cancelable) e.preventDefault();
      dodges++;
      if(dodges>=6){ no.textContent='Yes'; no.classList.add('ye'); reply.classList.add('sm'); reply.textContent='See? Even the button agrees \ud83d\ude02'; return; }
      reply.classList.add('sm'); reply.textContent=quips[dodges-1]||''; run();
    }
    no.addEventListener('pointerenter',function(e){ if(e.pointerType==='mouse') dodge(e); });
    no.addEventListener('touchstart',function(e){ if(dodges<6) dodge(e); },{passive:false});
    no.addEventListener('click',function(){ no.textContent='Yes'; celebrate(); });
    yes.addEventListener('click',celebrate);
  })();

  if(!window.gsap || !window.ScrollTrigger || reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  /* content stays visible by default; the entrance plays only when the trigger fires */
  function reveal(targets,vars,trig,start){
    return ScrollTrigger.create({trigger:trig,start:start,once:true,onEnter:function(){gsap.from(targets,vars)}});
  }

  /* hero name */
  var h1=document.getElementById('name');
  var txt=h1.textContent; h1.textContent='';
  txt.split('').forEach(function(c){var s=document.createElement('span');s.className='ch';s.textContent=c;h1.appendChild(s)});
  gsap.from('#name .ch',{yPercent:60,opacity:0,rotate:4,duration:1.4,ease:'power4.out',stagger:.09,delay:.2});
  gsap.from('.hero .sub, .hero .cue',{opacity:0,y:20,duration:1.2,delay:1.2,stagger:.2,ease:'power2.out'});
  gsap.to('#name',{yPercent:-12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

  /* word-by-word reveal tied to scroll */
  document.querySelectorAll('[data-split]').forEach(function(el){
    var words=el.textContent.trim().split(/\s+/); el.textContent='';
    words.forEach(function(w,i){var s=document.createElement('span');s.className='w';s.textContent=w+(i<words.length-1?' ':'');el.appendChild(s)});
    gsap.fromTo(el.querySelectorAll('.w'),{opacity:.14},{opacity:1,ease:'none',stagger:.12,
      scrollTrigger:{trigger:el,start:'top 82%',end:'bottom 48%',scrub:true}});
    var next=el.nextElementSibling;
    if(next) reveal(next,{opacity:0,y:24,duration:1,ease:'power2.out'},next,'top 92%');
  });

  /* chapters */
  document.querySelectorAll('.chapter').forEach(function(ch){
    var num=ch.querySelector('[data-num]');
    gsap.fromTo(num,{yPercent:15},{yPercent:-25,ease:'none',scrollTrigger:{trigger:ch,start:'top bottom',end:'bottom top',scrub:true}});
    reveal(ch.querySelectorAll('h2 .ln>span'),{yPercent:110,duration:1.1,ease:'power4.out',stagger:.12},ch.querySelector('h2'),'top 85%');
    reveal(ch.querySelectorAll('.eyebrow, .txt p:not(.eyebrow)'),{opacity:0,y:18,duration:1,ease:'power2.out',stagger:.15},ch.querySelector('.txt'),'top 80%');
    var m=ch.querySelector('[data-media]');
    if(m){
      reveal(m,{opacity:0,y:70,duration:1.3,ease:'power3.out'},m,'top 88%');
      gsap.fromTo(m,{yPercent:4},{yPercent:-4,ease:'none',scrollTrigger:{trigger:m,start:'top bottom',end:'bottom top',scrub:true}});
    }
  });

  /* ticker drifts sideways as you scroll */
  var t=document.getElementById('ticker');
  gsap.fromTo(t,{x:0},{x:function(){return -(t.scrollWidth-innerWidth)*0.9},ease:'none',
    scrollTrigger:{trigger:'.nights',start:'top bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true}});
  reveal('.nights p',{opacity:0,y:24,duration:1},'.nights p','top 90%');

  reveal('.propose .tag',{opacity:0,y:16,duration:1},'.propose','top 70%');

  /* summary + finale */
  reveal('.summary .tag',{opacity:0,y:16,duration:1},'.summary','top 70%');
  reveal('.finale .happy',{opacity:0,y:40,scale:.96,duration:1.4,ease:'power3.out'},'.finale','top 85%');
  reveal('.finale .cheers',{opacity:0,y:24,duration:1.2,delay:.4,ease:'power2.out'},'.finale','top 85%');
  reveal('.sign',{opacity:0,y:30,duration:1.2,ease:'power2.out'},'.sign','top 95%');
  gsap.from('.hero .dear',{opacity:0,y:14,duration:1.2,delay:.1,ease:'power2.out'});

  /* flowing timeline: one line that meanders through the chapters, drawn as you scroll */
  var tl=document.getElementById('timeline'), svg=document.getElementById('tlsvg'),
      path=document.getElementById('tlpath'), dots=document.getElementById('tldots'), tlTween=null, dotTweens=[];
  function buildTimeline(){
    if(tlTween){tlTween.scrollTrigger&&tlTween.scrollTrigger.kill();tlTween.kill();}
    dotTweens.forEach(function(t){t.scrollTrigger&&t.scrollTrigger.kill();t.kill()}); dotTweens=[];
    var W=tl.offsetWidth,H=tl.offsetHeight, r=tl.getBoundingClientRect();
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var edge=10, dp=[], ends=[];
    document.querySelectorAll('.chapter').forEach(function(ch,i){
      var e=ch.querySelector('.eyebrow').getBoundingClientRect(), cb=ch.getBoundingClientRect();
      var x=i%2===0?edge:W-edge;
      dp.push([x,e.top-r.top+e.height/2]);
      ends.push([x,cb.bottom-r.top-50]);
    });
    function S(x1,y1,x2,y2){var k=(y2-y1)*.55;return ' C'+x1+','+(y1+k)+' '+x2+','+(y2-k)+' '+x2+','+y2;}
    var d='M'+W/2+',0'+S(W/2,0,dp[0][0],dp[0][1]);
    for(var i=0;i<dp.length;i++){
      d+=' L'+ends[i][0]+','+ends[i][1];
      if(i<dp.length-1) d+=S(ends[i][0],ends[i][1],dp[i+1][0],dp[i+1][1]);
      else d+=S(ends[i][0],ends[i][1],W/2,H);
    }
    var pts=[null].concat(dp).concat([null]);
    path.setAttribute('d',d);
    dots.innerHTML='';
    for(var k=1;k<pts.length-1;k++){
      var h=document.createElementNS('http://www.w3.org/2000/svg','circle');h.setAttribute('class','halo');h.setAttribute('cx',pts[k][0]);h.setAttribute('cy',pts[k][1]);h.setAttribute('r',10);
      var c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',pts[k][0]);c.setAttribute('cy',pts[k][1]);c.setAttribute('r',4);
      dots.appendChild(h);dots.appendChild(c);
      [h,c].forEach(function(n){
        dotTweens.push(reveal(n,{scale:0,transformOrigin:'50% 50%',opacity:0,duration:.7,ease:'back.out(2)'},document.querySelectorAll('.chapter')[k-1],'top 65%'));
      });
    }
    var L=path.getTotalLength();
    gsap.set(path,{strokeDasharray:L,strokeDashoffset:L});
    tlTween=gsap.to(path,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:tl,start:'top 70%',end:'bottom 60%',scrub:.6}});
  }
  buildTimeline();
  var rz; addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){buildTimeline();ScrollTrigger.refresh()},250)});

  addEventListener('load',function(){buildTimeline();ScrollTrigger.refresh()});
})();
