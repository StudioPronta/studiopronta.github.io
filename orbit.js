(() => {
  const c=document.querySelector('#orbit'), x=c.getContext('2d'), btn=document.querySelector('#pause')
  if(!x)return
  const pi=Math.PI*2, sin=Math.sin, cos=Math.cos
  let width, height, last=0, frame, t=0, visible=true
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
  function resize(){
    width=c.clientWidth
    height=c.clientHeight
    const scale=Math.min(2,devicePixelRatio||1)
    c.width=Math.floor(width*scale)
    c.height=Math.floor(height*scale)
    x.setTransform(scale,0,0,scale,scale*width/2,scale*height/2)
    draw()
  }
  function draw(){
    x.clearRect(-width/2,-height/2,width,height)
    const n=width>530?320:200, m=width>530?74:54
    x.save()
    x.scale(height,height)
    x.rotate(-.27)
    for(let i=0;i<4;i++){
      const a=.483+.033*i,b=.31+i*.041
      x.save()
      x.rotate(.13*i-.27)
      x.lineWidth=.0011
      x.strokeStyle='rgba(236,161,91,.30)'
      x.beginPath()
      x.ellipse(0,0,a,b,0,0,pi)
      x.stroke()
      const v=i*1.77+t*(.13+i*.026)
      x.translate(a*cos(v),b*sin(v))
      const glow=x.createRadialGradient(0,0,0,0,0,.048)
      glow.addColorStop(0,'#ffb242')
      glow.addColorStop(.24,'#ff732371')
      glow.addColorStop(1,'#ff711500')
      x.fillStyle=glow
      x.fillRect(-.05,-.05,.1,.1)
      x.fillStyle='#ffefb6'
      x.beginPath();x.arc(0,0,.0055,0,pi);x.fill()
      x.restore()
    }
    const colors=['#aa481f','#c55924','#e96e27','#ff8435','#ff9f4d','#ffc476','#ffe0a2']
    for(let i=0;i<n;i++){
      const u=pi*i/n, d=3*u+.36*t+.7
      const inner=.175+.035*cos(d)+.014*cos(2*d)
      const outer=.463+.02*sin(2*u+.6*t)+.014*sin(d)
      for(let j=0;j<m;j++){
        const f=j/(m-1),h=f*pi/4
        const v=u+.105*sin(h*2)*sin(2*u+.35*t)+.18*f*cos(u-.29*t)
        const r=inner+(outer-inner)*sin(h)**1.37
        const px=r*cos(v)*1.06, py=r*sin(v)*.94+.026*sin(v*2+t*.47)*sin(h*2)
        const b=(.5+.5*cos(d-f*4))*.46+.42*(1-f)+.14*(.5+.5*sin(u*7-t*.45))+.17*cos(h*4)
        const w=(.00163+.00115*b)*(width<530?1.38:1)
        x.globalAlpha=Math.max(.24,Math.min(1,.38+b*.64))
        x.fillStyle=colors[Math.max(0,Math.min(6,Math.floor(b*6.5)))]
        x.fillRect(px-w/2,py-w/2,w,w)
      }
    }
    x.restore()
  }
  function tick(now){
    if(!running||!visible||document.hidden)return
    if(now-last>49){t+=Math.min(.08,(now-last)/1000);last=now;draw()}
    frame=requestAnimationFrame(tick)
  }
  function update(){
    cancelAnimationFrame(frame)
    btn.textContent=running?'Ⅱ':'▶'
    btn.setAttribute('aria-label',running?'Pause motion':'Play motion')
    if(running&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  btn.hidden=false
  btn.onclick=()=>{running=!running;update()}
  document.addEventListener('visibilitychange',update)
  addEventListener('resize',resize)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(c)
  resize();update()
})()
