// One timeline for the interactive canvas and the offline Skia master.
export const fps = 60, framesPerBeat = 28, frames = 40 * framesPerBeat;
const blue = "#2f5bff", ink = "#121319", white = "#ffffff", paper = "#f5f5f7";
const tau = Math.PI * 2;
const sat = n => Math.max(0, Math.min(1, n));
const ramp = (t,a,b) => sat((t-a)/(b-a));
const out = (t,a,b) => 1-(1-ramp(t,a,b))**4;
const ease = (t,a,b) => .5-.5*Math.cos(Math.PI*ramp(t,a,b));
const mix = (a,b,k) => a+(b-a)*k;
const mod = (i,n) => (i%n+n)%n;
const sequence = [2,4,5,7,8,9,3,6,1,10];

export function createScene(ctx, images, logo, Path) {
  const paths = logo.map(d => new Path(d));
  const cursor = new Path("M 0 0 Q -2 -5 4 -3 L 51 22 Q 57 26 50 29 L 30 34 L 21 54 Q 17 61 14 53 Z");

  function group(x,y,scale,angle,opacity,draw) {
    if (opacity <= 0 || scale <= 0) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(scale,scale);
    ctx.globalAlpha *= sat(opacity);
    draw();
    ctx.restore();
  }
  function box(x,y,w,h,r,fill) {
    ctx.beginPath();
    ctx.roundRect(x-w/2,y-h/2,w,h,r);
    if (fill) {
      ctx.fillStyle=fill;
      ctx.fill();
    }
  }
  function circle(x,y,r,c) {
    ctx.beginPath();
    ctx.arc(x,y,Math.max(.01,r),0,tau);
    ctx.fillStyle=c;
    ctx.fill();
  }
  function ground(color) {
    ctx.fillStyle=color;
    ctx.fillRect(-540,-675,1080,1350);
  }
  function text(str,x,y,size,weight=800,color=ink,align="center",max=960) {
    ctx.font=`${weight} ${size}px Manrope`;
    ctx.letterSpacing=`${-size*(weight===400 ? .024 : .047)}px`;
    ctx.textAlign=align;
    ctx.textBaseline="alphabetic";
    ctx.fillStyle=color;
    ctx.fillText(str,x,y+.335*size,max);
    return ctx.measureText(str).width;
  }
  function reveal(str,y,size,t,color=ink) {
    const p=out(t,0,.74);
    group(0,y+74*(1-p),.9+.1*p,0,p,()=>{
      if (p<.97) ctx.filter=`blur(${(1-p)*12}px)`;
      text(str,0,0,size,800,color);
    });
  }
  function sign(x,y,size,t=1) {
    group(x,y,size/24,0,1,()=>{
      paths.forEach((path,i)=>{
        const v=(i ? 1 : -1)*(1-t);
        group(v*13,v*-9,1,v*.7,1,()=>{
          ctx.translate(-12,-12);
          ctx.fillStyle=i ? ink : "#93959f";
          ctx.fill(path);
        });
      });
    });
  }
  function pointer(x,y,t,click,color=ink) {
    const hit=ease(t,click-.12,click)-ease(t,click,click+.16);
    const wave=ramp(t,click,click+.4);
    if (wave>0) group(x,y,1,0,.19*(1-wave),()=>circle(0,0,12+64*wave,blue));
    group(x,y,1.12-.3*hit,-.14,out(t,click-1.06,click-.6),()=>{
      ctx.fillStyle=color;
      ctx.fill(cursor);
    });
  }
  function slide(id,x,y,w,angle=0,opacity=1,radius=.052,edit=null) {
    group(x,y,w/1000,angle,opacity,()=>{
      box(0,0,1000,1250,radius*1000);
      ctx.clip();
      ctx.drawImage(images[id-1],-500,-625,1000,1250);
      if (edit) edit();
    });
  }
  function fadeEdges(color,amount=1) {
    group(0,0,1,0,amount,()=>{
      const g=ctx.createLinearGradient(0,-675,0,675);
      g.addColorStop(0,color);
      g.addColorStop(.125,color+"00");
      g.addColorStop(.875,color+"00");
      g.addColorStop(1,color);
      ground(g);
    });
  }
  function arrow(x,y,scale,down=false) {
    group(x,y,scale,down ? Math.PI : 0,1,()=>{
      ctx.strokeStyle=white;
      ctx.lineWidth=4.8;
      ctx.lineCap=ctx.lineJoin="round";
      ctx.beginPath();
      ctx.moveTo(0,19);ctx.lineTo(0,-19);
      ctx.moveTo(-16,-3);ctx.lineTo(0,-19);ctx.lineTo(16,-3);
      ctx.stroke();
    });
  }

  // The off-axis orbit leaves a quiet oval for the two opening beats.
  function orbit(b) {
    const exit=ease(b,3.35,4.18), hit=out(b,0,.82);
    const turn=b*.19+.51*hit+.38*ease(b,1.67,2.33)+.61*exit;
    const r=1+exit*.9-.12*(1-hit);
    const ring=sequence.map((id,i)=>({id,a:tau*i/10+turn-.32}));
    ring.sort((p,q)=>Math.sin(p.a)-Math.sin(q.a));
    for (const {id,a} of ring) {
      const depth=(Math.sin(a)+1)/2;
      slide(id, Math.cos(a)*529*r,Math.sin(a)*524*r,
        (180+104*depth)*r, .37*Math.cos(a)+.1*Math.sin(a*3),.7+.3*depth);
    }
    fadeEdges(paper,.48);
    const intro=1-ease(b,1.61,2);
    group(0,-75*(1-intro),.92+.08*hit,0,intro,()=>{
      sign(0,-110,101,hit);
      text("Одна",0,22,133);
      reveal("тема.",147,140,b+.14,blue);
    });
    const k=1-ease(b,3.37,3.95);
    group(0,-90*(1-k),.88+.12*k,0,k,()=>{
      reveal("Целая",-67,122,b-1.85);
      reveal("карусель.",62,118,b-2.03,blue);
    });
  }

  function compose(b) {
    const enter=out(b,3.68,4.53);
    const punch=ease(b,7.39,7.96);
    const camera=.79+.21*enter+.055*ramp(b,4,7)+punch*1.9;
    const ty=100*(1-enter)+25;
    const cx=-401*(camera-1)*punch, cy=ty-92*(camera-1)*punch;
    const press=ease(b,7.27,7.43)-ease(b,7.43,7.6);
    group(cx,cy,camera,0,enter,()=>{
      sign(0,-273,97,enter);
      box(0,0,922,340,48,white);
      const n=Math.floor(47*ramp(b,4.35,6.76));
      const a="Как запустить Telegram-канал", c="и не выгореть?";
      if (n===0) text("О чём будет карусель?",-410,-91,44,400,"#91929c","left");
      const l1=text(a.slice(0,n),-410,-91,46,700,ink,"left");
      const l2=text(c.slice(0,Math.max(0,n-a.length)),-410,-29,46,700,ink,"left");
      if (n && b<7.38) box(-404+(n>a.length ? l2 : l1),n>a.length ? -29 : -91,4,48,2,blue);
      text("+",-394,98,59,400);
      box(-212,100,230,70,16,paper);
      text("Карусель",-212,99,32,700);
      circle(386,96,47-8*press,n ? blue : "#dcdee6");
      arrow(386,96,1-press*.2);
      const approach=1-ease(b,6.4,7.36);
      pointer(395+216*approach,111+310*approach, b,7.43);
    });
    if (b>7.45) circle(cx+386*camera,cy+96*camera,46*camera+1530*ease(b,7.45,7.98),blue);
  }

  function editor(b) {
    ground(blue);
    const enter=out(b,7.96,9.28);
    const zoom=ease(b,11.14,12.41);
    const leave=ease(b,15.35,16.08);
    const width=mix(682+380*(1-enter)+34*ease(b,9,11),1120,zoom)*(1-leave*.58);
    const y=mix(590*(1-enter),280,zoom)-1450*leave;
    group(0,0,1,0,zoom,()=>ground("#e9ebf1"));
    group(0,y,1,.21*(1-enter)-.09*leave,enter,()=>{
      // The editor changes only the headline in the real Telegram example.
      slide(2,0,0,width,0,1,.04,()=>{
        if (b>13.5) {
          ctx.save();
          ctx.globalCompositeOperation="screen";
          ctx.fillStyle=b>=14.49 ? blue : "#f54428";
          ctx.fillRect(-466,-374,932,201);
          ctx.restore();
        }
      });
    });
    const pal=out(b,12.07,12.78)*(1-ease(b,15.19,15.63));
    group(0,-325+50*(1-pal),.88+.12*pal,0,pal,()=>{
      box(0,0,548,116,27,"#e9ebf1");
      [ink,"#ff5136",blue,"#f9d938","#b0ef92"].forEach((color,i)=>{
        const active=b<13.52 ? 0 : b<14.49 ? 1 : 2;
        const p=i===active ? 1 : 0;
        circle((i-2)*101,0,29+p*9,color);
        if (p) text("✓",(i-2)*101,-2,32,700,white);
      });
    });
    if (b>12.42 && b<15.45) {
      const a=1-ease(b,12.49,13.5), x=ease(b,13.8,14.48);
      const away=ease(b,14.84,15.45);
      pointer(-92+101*x+455*a+630*away,-312+529*a-48*Math.sin(Math.PI*x)+160*away,b,b<13.7 ? 13.52 : 14.49);
    }
    group(0,0,1,0,1-leave,()=>{
      if (b<11.8) {
        group(0,516,1,0,1-zoom,()=>reveal("Слайды готовы",0,61,b-8.82,white));
      } else reveal("Меняйте цвет",-518,81,b-11.82);
    });
  }

  // Beat-stepped horizontal dolly, then pull back into a wall of prints.
  function wall(b) {
    const pull=ease(b,19.48,21.4), exit=ease(b,23.17,24.22);
    const step=out(b,15.8,16.62)+out(b,16.85,17.7)+out(b,17.85,18.67)+out(b,18.85,19.77);
    const w=mix(618,293,pull)*(1+.06* Math.sin(Math.PI*step));
    const travel=step+.42*pull+.6*exit;
    const rise=out(b,15.66,16.38);
    group(0,86*(1-pull)-240*exit+770*(1-rise),1+.28*exit,.095*pull-.16*exit,rise,()=>{
      for (let row=-3;row<=3;row++) {
        for (let col=-4;col<=4;col++) {
          const i=col+Math.floor(travel);
          const dir=row%2 ? -1 : 1;
          const rel=i-travel;
          const x=dir*(rel*(w+24)+row*pull*88+row*pull*(b-21)*42);
          const y=row*(w*1.25+24)+Math.sign(row)*(1-pull)*460+Math.abs(rel)*55*(1-pull);
          if (Math.abs(x)>680+w*.8 || Math.abs(y)>915+w*.75) continue;
          const id=sequence[mod(i+row*3,10)];
          const delay=mod(i+row*2,4)*.08;
          const fall=ease(b,23.05+delay,24.05+delay);
          slide(id,x,y+1620*fall,w,rel*.105*(1-pull)+fall*.27,
            (1-.36*sat(Math.abs(rel))*(1-pull))*(1-fall),.05);
        }
      }
    });
    group(0,-470,1,0,1-pull,()=>reveal("Ищите свой стиль",0,81,b-15.7));
    fadeEdges(paper,.45*pull);
  }

  function download(b) {
    const a=out(b,23.64,24.65);
    const leave=ease(b,27.14,28.09);
    group(0,220*(1-a),.78+.22*a,0,a,()=>{
      const spread=out(b,23.91,25.55)*(1-leave);
      for(const i of [-2,2,-1,1,0]) {
        slide([7,4,2,5,8][i+2],i*128*spread,-146+Math.abs(i)*39*spread+
          436*leave,387*(1-leave*.93),i*.202*spread,1-leave);
      }
      group(0,0,1,0,1-leave,()=>{
        box(0,324,766,174,36,white);
        text("PNG",-291,324,42,700);
        box(-106,324,157,89,18,b<25.49 ? paper : ink);
        text("ZIP",-106,324,39,700,b<25.49 ? ink : white);
        const press=ease(b,26.8,26.93)-ease(b,26.93,27.1);
        group(176,324,1-.08*press,0,1,()=>{
          box(0,0,350,104,21,blue);
          arrow(-113,0,.81,true);
          text("Скачать",27,0,41,700,white);
        });
        const k=ease(b,25.65,26.88);
        pointer(-93+330*k,339+56*Math.sin(Math.PI*k)+411*(1-ease(b,24.6,25.47)),
          b,b<25.81 ? 25.49 : 26.93);
      });
    });
    if (b>27.25) circle(0,312,1180*ease(b,27.25,28.05),ink);
  }

  function clean(b) {
    ground(ink);
    const exit=ease(b,31.34,32.33);
    for (const side of [-1,1]) {
      const travel=side*(b-28)*.74 + out(b,27.85,29.05)*side;
      for (let j=-3;j<=3;j++) {
        const i=j+Math.floor(travel);
        const x=(i-travel)*301;
        const y=side*(547+exit*430)+x*.1;
        slide(sequence[mod(i+side*3,10)],x,y,283,.1,out(b,27.87,28.84));
      }
    }
    fadeEdges(ink,.8);
    group(0,0,1+.7*exit,0,1-exit,()=>{
      reveal("Без водяных",-71,121,b-27.96,white);
      reveal("знаков.",66,139,b-28.53,"#839aff");
    });
    if (b>31.5) circle(0,0,900*ease(b,31.5,32.26),paper);
  }

  function end(b) {
    const lock=ease(b,34.31,35.86);
    const count=sequence.length;
    const turn=1.12*out(b,31.85,33.34)+.39*(b-32)+1.2*lock;
    for(let j=count-1;j>=0;j--) {
      const a=j*tau/count+turn;
      const travel=out(b,31.91+j*.063,33.45+j*.058);
      const radius=386*travel*(1-lock);
      group(0,0,1,a,1-ease(b,35.21,35.79),()=>{
        slide(sequence[j],0,-radius,295*travel*(1-lock*.89),.32+.45*lock,travel);
      });
    }
    const s=out(b,35.41,36.45);
    sign(0,-165*ease(b,36,36.89),182*s,s);
    reveal("deckva.by",21,123,b-36.07);
    group(0,159,1,0,out(b,36.51,37.29),()=>{
      text("Попробуйте бесплатно",0,0,53,700,blue);
    });
  }

  return seconds=>{
    const b=seconds*fps/framesPerBeat;
    ctx.save();
    ctx.scale(ctx.canvas.width/1080,ctx.canvas.height/1350);
    ctx.translate(540,675);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality="high";
    ground(paper);
    if (b<4.2) orbit(b);
    if (b>=3.68 && b<7.96) compose(b);
    if (b>=7.96 && b<16.08) editor(b);
    if (b>=15.66 && b<24.33) wall(b);
    if (b>=23.64 && b<28) download(b);
    if (b>=28 && b<32.28) clean(b);
    if (b>=31.91) end(b);
    ctx.restore();
  };
}
