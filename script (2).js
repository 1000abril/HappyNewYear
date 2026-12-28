
const _0x1a = x => document.getElementById(x);
const terminal = _0x1a('terminal'),
lines = terminal.querySelectorAll('p'),
title = terminal.querySelector('h1'),
button = _0x1a('reveal'),
universe = _0x1a('universe'),
canvas = _0x1a('fibonacci'),
ctx = canvas.getContext('2d'),
narrative = _0x1a('narrative'),
calculation = _0x1a('calculation'),
intersection = _0x1a('intersection'),
message = _0x1a('message');

button.disabled = true;

lines.forEach((p,i) => {
    setTimeout(() => p.style.opacity = '1', 700+i*1500);
});

setTimeout(() => title.style.opacity = '1', 5200);

setTimeout(() => {
    button.style.opacity = '1';
    button.disabled = false;
},6500);

const _0xf = [0,1];

for(let i=2;i<=17;i++){
    _0xf.push(_0xf[i-1]+_0xf[i-2]);
}

const _0xt = [5,7,9,14,17];
const _0xr = _0xt.reduce((a,b)=>a+_0xf[b],0);

let W=0,H=0,stars=[],paths=[],labels=[];
let typingTimer,animationId,finished=false;

const duration=22000;

function _0xd(t){
    return _0xr*t;
}

function setupCanvas(){
    W=window.innerWidth;
    H=window.innerHeight;
    canvas.width=W;
    canvas.height=H;
    stars=[];

    for(let i=0;i<180;i++){
        stars.push({
            x:Math.random()*W,
            y:Math.random()*H,
            size:Math.random()*1.3+0.2,
            alpha:Math.random()*0.7+0.1
        });
    }
}

function drawStars(){
    ctx.fillStyle='#020407';
    ctx.fillRect(0,0,W,H);

    for(const s of stars){
        ctx.beginPath();
        ctx.fillStyle='rgba(220,235,255,'+s.alpha+')';
        ctx.arc(s.x,s.y,s.size,0,Math.PI*2);
        ctx.fill();
    }
}

function makePath(coords,color){
    return {
        points:coords.map((p,i)=>({
            x:p[0]*W,
            y:p[1]*H,
            number:i>0&&i<coords.length-1?_0xf[i]:null
        })),
        color
    };
}

function getPoint(a,b,t,i){
    const dx=b.x-a.x;
    const dy=b.y-a.y;
    const d=Math.hypot(dx,dy);

    if(!d)return{x:a.x,y:a.y};

    let offset=0;

    if(i>3){
        offset=Math.sin(t*Math.PI*2)*Math.min(d*0.18,45);
        if(i%2===0)offset=-offset;
    }

    return{
        x:a.x+dx*t-dy/d*offset,
        y:a.y+dy*t+dx/d*offset
    };
}

function prepareLabels(){
    labels=[];

    for(const path of paths){
        const order=[
            ..._0xt,
            ...Array.from(
                {length:path.points.length-2},
                (_,i)=>i+1
            ).filter(i=>!_0xt.includes(i))
        ];

        for(const i of order){
            const p=path.points[i];
            const text=String(p.number);
            const selected=_0xt.includes(i);

            ctx.font=selected
                ?'bold 12px Courier New'
                :'12px Courier New';

            const tw=ctx.measureText(text).width;
            let placed=false;

            for(let r=14;r<=100&&!placed;r+=8){
                for(let a=0;a<Math.PI*2;a+=Math.PI/6){

                    const x=p.x+Math.cos(a)*r-tw/2;
                    const y=p.y+Math.sin(a)*r;

                    const box={
                        x:x-4,
                        y:y-13,
                        w:tw+8,
                        h:19
                    };

                    const inside=
                        box.x>5&&
                        box.y>5&&
                        box.x+box.w<W-5&&
                        box.y+box.h<H*0.86;

                    const reserved=
                        box.x+box.w>W*0.55&&
                        box.y<230;

                    const overlap=labels.some(l=>
                        box.x<l.box.x+l.box.w&&
                        box.x+box.w>l.box.x&&
                        box.y<l.box.y+l.box.h&&
                        box.y+box.h>l.box.y
                    );

                    if(inside&&!reserved&&!overlap){
                        labels.push({
                            x,y,box,text,
                            point:p,index:i,path
                        });

                        placed=true;
                        break;
                    }
                }
            }
        }
    }

    for(const i of _0xt){
        if(!labels.some(l=>l.index===i)){
            const path=paths[0];
            const p=path.points[i];
            const text=String(p.number);
            const x=Math.max(5,Math.min(W-45,p.x+8));
            const y=Math.max(15,p.y-10);

            labels.push({
                x,y,
                box:{x,y:y-12,w:40,h:16},
                text,
                point:p,
                index:i,
                path
            });
        }
    }
}

function drawPath(path,progress){
    const pts=path.points;
    const count=pts.length-1;
    const current=progress*count;
    const index=Math.min(Math.floor(current),count-1);
    const fraction=Math.max(0,Math.min(1,current-index));

    ctx.beginPath();
    ctx.moveTo(pts[0].x,pts[0].y);

    for(let i=0;i<=index;i++){
        const end=i===index?fraction:1;

        for(let j=1;j<=30;j++){
            const p=getPoint(
                pts[i],pts[i+1],end*j/30,i
            );
            ctx.lineTo(p.x,p.y);
        }
    }

    ctx.strokeStyle=path.color;
    ctx.lineWidth=1.3;
    ctx.shadowColor=path.color;
    ctx.shadowBlur=8;
    ctx.stroke();
    ctx.shadowBlur=0;

    for(let i=0;i<=index;i++){
        const p=pts[i];

        ctx.beginPath();
        ctx.fillStyle=path.color;
        ctx.shadowColor=path.color;
        ctx.shadowBlur=12;
        ctx.arc(p.x,p.y,3,0,Math.PI*2);
        ctx.fill();
    }

    ctx.shadowBlur=0;

    const p=getPoint(
        pts[index],
        pts[index+1],
        fraction,
        index
    );

    ctx.beginPath();
    ctx.fillStyle='#ffffff';
    ctx.shadowColor=path.color;
    ctx.shadowBlur=25;
    ctx.arc(p.x,p.y,4.5,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
}

function drawLabels(progress){
    for(const l of labels){

        const current=
            progress*(l.path.points.length-1);

        if(l.index>current)continue;

        ctx.beginPath();
        ctx.moveTo(l.point.x,l.point.y);
        ctx.lineTo(l.x,l.y-4);

        ctx.strokeStyle=l.path.color;
        ctx.globalAlpha=0.3;
        ctx.lineWidth=0.6;
        ctx.stroke();
        ctx.globalAlpha=1;

        ctx.fillStyle=l.path.color;

        ctx.font=_0xt.includes(l.index)
            ?'bold 12px Courier New'
            :'12px Courier New';

        ctx.fillText(l.text,l.x,l.y);
    }
}

function typeText(text){
    clearInterval(typingTimer);
    narrative.textContent='> ';

    let i=0;

    typingTimer=setInterval(()=>{
        narrative.textContent+=text.charAt(i);
        i++;

        if(i>=text.length){
            clearInterval(typingTimer);
        }
    },55);
}

function updateCalculation(t){
    let text = '';

    if(t >= 5/18)
        text += 'F(5) = 5\n';

    if(t >= 7/18)
        text += 'F(7) = 13\n';

    if(t >= 9/18)
        text += 'F(9) = 34\n';

    if(t >= 0.56)
        text += '\ndy/dt = Σ F(n)\n';

    if(t >= 0.67)
        text += 'y(0) = 0\n';

    if(t >= 14/18)
        text += 'F(14) = 377\n';

    if(t >= 0.85)
        text += 'y(t) = t · Σ F(n)\n';

    if(t >= 17/18)
        text += 'F(17) = 1597\n';

    if(t >= 0.95 && t < 1)
        text += '\ny(t) = ' + _0xd(t).toFixed(2);

    if(t >= 1)
        text += '\ny(1) = ' + _0xd(1);

    calculation.textContent = text;
}

function drawFlash(elapsed){
    const x=W*0.5;
    const y=H*0.51;
    const r=45+elapsed*0.025;
    const a=Math.max(0.08,1-elapsed/3500);

    const g=ctx.createRadialGradient(
        x,y,0,x,y,r
    );

    g.addColorStop(0,'rgba(255,255,255,'+a+')');
    g.addColorStop(0.3,'rgba(0,255,136,0.25)');
    g.addColorStop(1,'rgba(0,255,136,0)');

    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
}

function finishAnimation(){
    if(finished)return;

    finished=true;

    updateCalculation(1);
    typeText('An unexpected coincidence.');

    setTimeout(()=>{
        intersection.textContent=_0xd(1);
        intersection.hidden=false;
    },1000);

    setTimeout(()=>{
        universe.style.opacity='0';
    },2500);

    setTimeout(()=>{
        cancelAnimationFrame(animationId);
        universe.hidden=true;

        message.querySelectorAll(
            '.personal-card, .message-text, .closing, footer'
        ).forEach(el=>{
            el.style.animation='none';
            el.style.opacity='1';
            el.style.transform='none';
        });

        message.hidden=false;

    },4000);
}

function startAnimation(){
    setupCanvas();

    paths=[
        makePath([
            [0.06,0.18],
            [0.09,0.19],
            [0.13,0.20],
            [0.18,0.22],
            [0.25,0.26],
            [0.35,0.32],
            [0.49,0.36],
            [0.69,0.39],
            [0.88,0.50],
            [0.93,0.67],
            [0.78,0.79],
            [0.52,0.75],
            [0.24,0.65],
            [0.10,0.47],
            [0.30,0.40],
            [0.35,0.4275],
            [0.40,0.455],
            [0.45,0.4825],
            [0.50,0.51]
        ],'#70caff'),

        makePath([
            [0.94,0.83],
            [0.91,0.82],
            [0.87,0.81],
            [0.82,0.79],
            [0.75,0.76],
            [0.65,0.72],
            [0.51,0.65],
            [0.31,0.59],
            [0.12,0.72],
            [0.07,0.52],
            [0.15,0.30],
            [0.34,0.17],
            [0.57,0.28],
            [0.83,0.43],
            [0.68,0.60],
            [0.635,0.5775],
            [0.59,0.555],
            [0.545,0.5325],
            [0.50,0.51]
        ],'#eac77d')
    ];

    prepareLabels();

    typeText('Among infinite possibilities...');

    setTimeout(()=>{
        typeText('Somewhere in the sequence...');
    },8500);

    const start=performance.now();

    setTimeout(finishAnimation,duration);

    function animate(now){
        const elapsed=Math.max(0,now-start);
        const progress=Math.min(elapsed/duration,1);

        drawStars();

        for(const path of paths){
            drawPath(path,progress);
        }

        drawLabels(progress);
        updateCalculation(progress);

        if(progress>=1){
            drawFlash(elapsed-duration);
            finishAnimation();
        }

        if(elapsed<duration+4000){
            animationId=requestAnimationFrame(animate);
        }
    }

    animationId=requestAnimationFrame(animate);
}

button.addEventListener('click',()=>{
    button.disabled=true;
    terminal.style.opacity='0';

    setTimeout(()=>{
        terminal.hidden=true;
        universe.hidden=false;

        requestAnimationFrame(()=>{
            requestAnimationFrame(startAnimation);
        });

    },800);
});
