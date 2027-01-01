(()=>{
  const root=document.getElementById('kolonne-80'),pick=q=>root.querySelector(q);
  const controls=root.querySelectorAll('button'),svg=pick('.map'),scene=pick('#reihe-bild');
  const {ref,adj,litres}=Platoon;
  const num=n=>n.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
  const ns='http://www.w3.org/2000/svg';
  let count=5;
  const paint=i=>'var(--viz-series-'+(i===0?1:i===count-1?3:2)+')';
  function draw(){
    const w=svg.getBoundingClientRect().width;
    if(!w)return;
    const dx=Math.min(214,(w-4)/count),s=dx/195,y=40*s+7,h=Math.ceil(y+24),origin=(w-count*dx)/2;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.setAttribute('height',h);
    svg.setAttribute('aria-label',count+' Sattelzüge mit je drei Metern Abstand, Nummer eins fährt links voraus.');
    scene.replaceChildren();
    const add=(tag,attrs)=>{
      const el=document.createElementNS(ns,tag);
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
      scene.appendChild(el);
      return el;
    };
    add('path',{d:'M'+origin+' '+y+' h'+count*dx,stroke:'var(--metal)','stroke-width':1.4});
    for(let i=0;i<count;i++){
      const x=origin+(i+.5)*dx;
      add('use',{href:'#reihe-zug',transform:'translate('+(x+82.5*s)+' 7) scale('+(-s)+' '+s+')',color:paint(i)});
      add('text',{x,y:y+17,'text-anchor':'middle',fill:'var(--foreground)'}).textContent=String(i+1);
    }
  }
  function update(n){
    count=Number.isInteger(n)&&n>=2&&n<=5?n:5;
    controls.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.textContent)===count)));
    const body=pick('tbody'),foot=pick('tfoot');
    body.replaceChildren();foot.replaceChildren();
    let before=0,after=0;
    function cell(row,val,header=false){
      const node=document.createElement(header?'th':'td');
      if(header)node.scope='row';else node.className='text-end text-nowrap';
      node.textContent=val;row.appendChild(node);return node;
    }
    adj[count].forEach((ratio,i)=>{
      const old=litres(ref[i]),now=litres(ratio);
      before+=old;after+=now;
      const r=body.insertRow(),title=cell(r,String(i+1),true);
      const dot=document.createElement('span');dot.className='dot';dot.style.background=paint(i);title.prepend(dot);
      const label=document.createElement('span');label.className='long';label.textContent=i===0?' · Spitze':i===count-1?' · Ende':' · Mitte';title.appendChild(label);
      cell(r,num(old)+' l');cell(r,num(now)+' l');
      const delta=cell(r,''),group=document.createElement('div'),track=document.createElement('span'),bar=document.createElement('span'),amount=document.createElement('span');
      group.className='qty';track.className='track';track.setAttribute('aria-hidden','true');
      bar.style.width=(old-now)*20+'%';track.appendChild(bar);
      amount.className='value';amount.textContent=num(old-now)+' l';
      group.append(track,amount);delta.appendChild(group);
    });
    const sum=foot.insertRow();cell(sum,'Gesamt',true);cell(sum,num(before)+' l');cell(sum,num(after)+' l');cell(sum,num(before-after)+' l');
    pick('#reihe-mittel').textContent=num((before-after)/count)+' Liter';
    pick('#reihe-prozent').textContent=num(100*(1-after/before))+' % weniger Diesel';
    draw();
  }
  controls.forEach(b=>b.addEventListener('click',()=>{
    update(Number(b.textContent));
  }));
  update(5);
  new ResizeObserver(draw).observe(svg);
})();
