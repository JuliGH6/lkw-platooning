(()=>{
  const root=document.getElementById('lkw-windschatten');
  const get=id=>root.querySelector('#lkw-'+id);
  const speed=get('speed'),gap=get('gap'),svg=root.querySelector('svg');
  const fmt=(n,d=1)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
  const leading=[[3,.74],[5,.77],[7.5,.85],[10,.91],[12.5,.94],[15,.96],[20,.98],[25,.99]];
  const trailing=[[3,.75],[4,.76],[5,.79],[10,.87],[15,.85],[20,.85],[25,.85]];
  function ratio(data,x){
    for(let i=1;i<data.length;i++){
      const [x0,y0]=data[i-1],[x1,y1]=data[i];
      if(x<=x1)return y0+(y1-y0)*(x-x0)/(x1-x0);
    }
    return data[data.length-1][1];
  }
  function draw(){
    const w=svg.getBoundingClientRect().width;
    if(!w)return;
    const gapM=gap.valueAsNumber, unit=(w-12)/58, scale=unit/10;
    const left=(w-gapM*unit)/2,right=w-left,top=34,bottom=top+40*scale;
    const height=Math.ceil(bottom+11);
    svg.setAttribute('viewBox','0 0 '+w+' '+height);
    svg.setAttribute('height',height);
    get('road').setAttribute('d','M2 '+bottom+' H'+(w-2));
    get('leader').setAttribute('transform','translate('+right+' '+top+') scale('+scale+')');
    get('follower').setAttribute('transform','translate('+(left-165*scale)+' '+top+') scale('+scale+')');
    get('spacing').setAttribute('d','M'+left+' 19 V30 M'+right+' 19 V30 M'+left+' 24 H'+right);
    get('distance').setAttribute('x',w/2);
    get('distance').textContent=gapM+' m';
    svg.setAttribute('aria-label','Zwei Sattelzüge mit '+gapM+' Metern Abstand, Fahrtrichtung nach rechts.');
  }
  function update(){
    const g=gap.valueAsNumber,v=speed.valueAsNumber;
    const f0=Platoon.air(v),roll=Platoon.rollingForce,toLitres=Platoon.toLitres;
    const prior=(roll+f0*.92)*toLitres;
    let avg=0;
    for(const [name,curve] of [['leader',leading],['follower',trailing]]){
      const f=f0*ratio(curve,g);
      const vol=(roll+f)*toLitres;
      avg+=vol/2;
      get(name+'-vol').textContent=fmt(vol)+' l / 100 km';
      get(name+'-drag').textContent=fmt(f,0)+' N Luftwiderstand';
    }
    get('gap-value').textContent=g+' m';
    get('speed-value').textContent=v+' km/h';
    gap.setAttribute('aria-valuetext',g+' Meter');
    speed.setAttribute('aria-valuetext',v+' Kilometer pro Stunde');
    get('average').textContent=fmt(prior)+' → '+fmt(avg)+' l';
    get('saving').textContent=g===25?'Referenzwert':fmt(prior-avg,prior-avg<.1?2:1)+' l gespart ('+fmt(100*(1-avg/prior))+' %)';
    draw();
  }
  for(const field of [gap,speed]){
    field.addEventListener('input',update);

  }
  update();
  new ResizeObserver(draw).observe(svg);
})();
