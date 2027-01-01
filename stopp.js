(()=>{
  const root=document.getElementById('bremsweg-kolonne'),pick=id=>root.querySelector('#bremsweg-'+id);
  const keys=Array.from(root.querySelectorAll('button')),slider=pick('hindernis'),scene=pick('bild'),svg=scene.parentNode;
  const format=m=>m.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' m';
  let choice=2;
  function draw(){
    const w=svg.getBoundingClientRect().width;
    if(!w)return;
    const s=w/975,y=40*s+12,h=Math.ceil(y+8);
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.setAttribute('height',h);
    svg.setAttribute('aria-label','Fünf Lkw, Nummer eins links vorne. Lkw '+choice+' hat den längsten Bremsweg.');
    scene.replaceChildren();
    const add=(tag,attrs)=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
      scene.appendChild(el);
    };
    add('path',{d:'M0 '+y+' H'+w,stroke:'var(--metal)','stroke-width':'1.3'});
    keys.forEach((b,i)=>{
      add('use',{href:'#bremsweg-zug',transform:'translate('+(i*195+180)*s+' 12) scale('+(-s)+' '+s+')',color:choice===i+1?'var(--viz-series-2)':'var(--viz-series-1)'});
    });
  }
  function update(){
    const distance=slider.valueAsNumber;
    const mins=pick('min'),maxs=pick('platz');
    mins.replaceChildren();maxs.replaceChildren();
    let needed=0,limiting=1;
    keys.forEach((b,i)=>{
      const special=choice===i+1,own=Platoon.stop(special?5:6),available=distance+3*i;
      b.setAttribute('aria-pressed',String(special));
      b.setAttribute('aria-label','Lkw '+(i+1)+' mit längstem Bremsweg');
      if(own-3*i>needed){needed=own-3*i;limiting=i+1}
      for(const [row,m] of [[mins,own],[maxs,available]]){
        const el=document.createElement('span');
        el.textContent=format(m);
        if(special)el.className='weak';
        row.appendChild(el);
      }
    });
    pick('meter').textContent=distance+' m';
    slider.setAttribute('aria-valuetext',distance+' Meter');
    pick('grenze').textContent=format(needed);
    const missing=needed>distance;
    pick('titel').textContent=(missing?'Fehlender Weg':'Über der Untergrenze')+' · Lkw '+limiting;
    pick('rest').textContent=format(Math.abs(needed-distance));
    pick('rest').style.color=missing?'var(--destructive)':'var(--foreground)';
    draw();
  }
  keys.forEach((b,i)=>b.addEventListener('click',()=>{choice=i+1;update()}));
  slider.addEventListener('input',update);
  update();
  new ResizeObserver(draw).observe(svg);
})();
