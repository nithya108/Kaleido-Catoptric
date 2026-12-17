    (() => {
      "use strict";
      const SIZE = 8, CELL = 64, PAD = 38, VIEW = PAD * 2 + SIZE * CELL;
      const LEVELS = [
        { name:"The First Glimmer", title:"Basic Light Reflection", first:1, last:3, desc:"One mirror, one ray. Learn to bend the morning sun." },
        { name:"Silvered Hands", title:"Mirror Rotation", first:4, last:5, desc:"Turn each mirror to find its one true angle." },
        { name:"A Choir of Glass", title:"Multiple Mirrors", first:6, last:8, desc:"A chain of mirrors carries light across the rose." },
        { name:"Where Light Turns", title:"Light Beam Direction", first:9, last:10, desc:"Read the sun's entry and steer its changing course." },
        { name:"The Wandering Shade", title:"Moving Obstacles", first:11, last:13, desc:"A drifting shadow crosses the path. Time your beam." },
        { name:"The Ebbing Hour", title:"Ebb Tide Mechanics", first:14, last:15, desc:"The receiver opens only as the tide ebbs." },
        { name:"The Floodlit Nave", title:"Flood Tide Mechanics", first:16, last:18, desc:"Catch the flood tide's brief window of light." },
        { name:"The Rose's Reflection", title:"Symmetry Alignment", first:19, last:21, desc:"Align a pair of mirrors across the rose's axis." },
        { name:"The Sun's Labyrinth", title:"Advanced Light Puzzles", first:22, last:23, desc:"Read the whole window; each angle matters." },
        { name:"The Solstice Rose", title:"Final Master Challenge", first:24, last:25, desc:"The cathedral's last rose asks for every lesson." }
      ];
      const PHASES = [
        { route:"A", title:"Catch the morning light", copy:"A single silvered mirror can turn the sun's path. Find the angle that wakes the glass.", tags:["First reflection"] },
        { route:"B", title:"A higher ray", copy:"The receiver has moved. Lead the sunlight upward, then across the rose.", tags:["Turn · reflect"] },
        { route:"C", title:"The first rose", copy:"One more turn opens the first stained-glass petal. Follow the ray.", tags:["Three turns"] },
        { route:"A", title:"A different facet", copy:"The mirror is set at a new angle. Rotate it until the ray finds its mark.", tags:["Mirror rotation"] },
        { route:"D", title:"Sunset in reverse", copy:"Light enters from the other side. Notice the incoming direction before you turn.", tags:["New entry point"] },
        { route:"B", title:"A chain of reflections", copy:"Several facets must work together. Start at the sun and follow the route one bend at a time.", tags:["Multiple mirrors"] },
        { route:"E", title:"Cross the nave", copy:"The beam enters from above. Its path runs sideways through the colored glass.", tags:["Crossing rays"] },
        { route:"F", title:"The long passage", copy:"A longer line of mirrors carries the beam to a low receiver.", tags:["Long route"] },
        { route:"D", title:"Turn toward the dawn", copy:"The sunlight comes from the right now. Trace its direction before adjusting the facets.", tags:["Beam direction"] },
        { route:"E", title:"The northern rose", copy:"Read the entry arrow, then guide light down and across the window.", tags:["Read the source"] },
        { route:"B", title:"The moving shade", copy:"A shadow sweeps across one clear tile. Wait for its gap, then send the ray through.", tags:["Moving obstacle","Timing"] },
        { route:"C", title:"A drifting shadow", copy:"The shade is quicker here. Set the route first, then watch for a clear instant.", tags:["Moving obstacle","Timing"] },
        { route:"F", title:"Shadow at the threshold", copy:"The final shadow passes the receiver's approach. Patience is part of the solution.", tags:["Moving obstacle","Long route"] },
        { route:"B", title:"The ebbing tide", copy:"The receiver glows only during the ebb. Solve the reflections, then let the tide turn.", tags:["Ebb tide","Timing"] },
        { route:"D", title:"Low-water light", copy:"The tide ebbs in a steady rhythm. Your mirrors can be ready before the opening.", tags:["Ebb tide","New entry"] },
        { route:"C", title:"The rising water", copy:"At flood, the receiver opens for a moment. Watch the waterline and time your ray.", tags:["Flood tide","Timing"] },
        { route:"E", title:"The floodlit arch", copy:"A higher tide and a longer route. Align the beam before the next flood window.", tags:["Flood tide","Multiple turns"] },
        { route:"F", title:"The last high tide", copy:"The flood rises quickly. Keep the route in mind, and let the receiver catch the light.", tags:["Flood tide","Long route"] },
        { route:"B", title:"The vertical axis", copy:"Two facets share a vertical axis. Their angles must agree before the rose can resonate.", tags:["Symmetry","Vertical axis"] },
        { route:"B", title:"The shifted axis", copy:"The old axis no longer lines up. Find the paired facets and restore their shared angle.", tags:["Misaligned axis","Symmetry"] },
        { route:"B", title:"The rose in balance", copy:"Balance the paired mirrors, then guide the ray through the full rose.", tags:["Symmetry","Three turns"] },
        { route:"E", title:"Prismatic passage", copy:"Multiple bends, a new entry direction, and a narrow receiver await.", tags:["Advanced","Crossing rays"] },
        { route:"D", title:"The farthest facet", copy:"A longer route rewards careful observation. The sun's entry arrow is your compass.", tags:["Advanced","Reverse entry"] },
        { route:"B", title:"The master rose", copy:"Align the chained facets, balance the rose, and catch the ebbing receiver.", tags:["Master challenge","Symmetry","Ebb tide"] },
        { route:"F", title:"Solstice", copy:"Every lesson returns: direction, reflection, patience. Let the final rose drink the sun.", tags:["Final challenge","Flood tide","All facets"] }
      ];
      const ROUTES = {
        A: { start:[0,3], points:[[4,3],[4,7]] },
        B: { start:[0,3], points:[[2,3],[2,1],[6,1],[6,7]] },
        C: { start:[0,6], points:[[1,6],[1,2],[5,2],[5,7]] },
        D: { start:[7,4], points:[[5,4],[5,1],[1,1],[1,7]] },
        E: { start:[3,0], points:[[3,2],[6,2],[6,6],[0,6]] },
        F: { start:[0,1], points:[[6,1],[6,6],[2,6],[2,7]] }
      };
      const DIRS = [{x:1,y:0,name:"R"},{x:0,y:1,name:"D"},{x:-1,y:0,name:"L"},{x:0,y:-1,name:"U"}];
      const $ = id => document.getElementById(id);
      const canvas = $("gameCanvas"), ctx = canvas.getContext("2d", { alpha:false });
      const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
      let phaseIndex = 0, furthest = loadProgress(), mirrors = [], ray = [], selectedMirrorIndex = 0;
      let source, receiver, routeCells = [], obstacleCell = null, obstacleCandidates = [], obstacleActive = false, startedAt = performance.now();
      let solved = false, paused = false, overlayMode = "", hintTimer = 0, toastTimer = 0, lastWinKey = "", moves = 0;
      let width = 0, height = 0, dpr = 1;
      let unit = 1;
      let pauseStartedAt = 0, hiddenAt = 0;
      const px = n => n * unit;
      const phaseLevel = index => LEVELS.findIndex(level => index + 1 >= level.first && index + 1 <= level.last);
      const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
      function loadProgress() {
        try {
          const stored=Number(localStorage.getItem("solstice-furthest"));
          return Number.isInteger(stored)&&stored>=1&&stored<=26?stored:1;
        }
        catch (error) { console.warn("Progress could not be loaded.", error); return 1; }
      }
      function saveProgress() {
        try { localStorage.setItem("solstice-furthest",String(furthest)); }
        catch (error) { console.warn("Progress could not be saved.", error); showToast("Progress could not be saved on this device."); }
      }
      function lineCells(a,b) {
        const dx = Math.sign(b[0]-a[0]), dy = Math.sign(b[1]-a[1]), out = [];
        let x=a[0],y=a[1];
        while(x!==b[0] || y!==b[1]) { x+=dx; y+=dy; out.push([x,y]); }
        return out;
      }
      function turnType(inDir,outDir) {
        const slash = { "R-U":"/","U-R":"/","L-D":"/","D-L":"/" };
        const back = { "R-D":"\\","D-R":"\\","L-U":"\\","U-L":"\\" };
        return slash[`${inDir}-${outDir}`] || back[`${inDir}-${outDir}`] || "/";
      }
      function makePuzzle(index) {
        const p = PHASES[index], route = ROUTES[p.route], points = [route.start,...route.points];
        source = { x:route.start[0], y:route.start[1] };
        const path = [route.start], turns = [];
        for(let segment=0;segment<points.length-1;segment++) {
          const a=points[segment],b=points[segment+1];
          const cells=lineCells(a,b); path.push(...cells);
          if(segment < points.length-2) {
            const next=points[segment+2];
            const d1=direction(a,b), d2=direction(b,next);
            turns.push({x:b[0],y:b[1],solution:turnType(d1.name,d2.name), incoming:d1.name, outgoing:d2.name});
          }
        }
        receiver={x:route.points[route.points.length-1][0],y:route.points[route.points.length-1][1]};
        routeCells=path.map(([x,y])=>({x,y}));
        mirrors=turns.map((m,i)=>({...m,orientation: i===0 ? (m.solution==="/"?"\\":"/") : (i%2===0 ? (m.solution==="/"?"\\":"/") : m.solution)}));
        selectedMirrorIndex=0;
        const level=phaseLevel(index);
        const symmetry=level===7;
        if(symmetry && mirrors.length>1) {
          const pair=mirrors.find((m,i)=>i>0&&m.solution===mirrors[0].solution);
          if(pair) { mirrors[0].paired=true; pair.paired=true; }
        }
        obstacleCell=null; obstacleCandidates=[]; obstacleActive=false; startedAt=performance.now();
        if(level===4) {
          obstacleCandidates=routeCells.slice(2,-2).filter(c=>!mirrors.some(m=>m.x===c.x&&m.y===c.y));
          obstacleCell=obstacleCandidates[0]||null;
        }
        ray=[]; solved=false; moves=0; lastWinKey=""; updateInterface(); updateRay();
      }
      function direction(a,b) {
        const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);
        return DIRS.find(d=>d.x===dx&&d.y===dy) || DIRS[0];
      }
      function mirrorAt(x,y) { return mirrors.find(m=>m.x===x&&m.y===y); }
      function phaseIsTide(index=phaseIndex) { return [13,14,15,16,17,23,24].includes(index); }
      function tideType(index=phaseIndex) { return [13,14,23].includes(index) ? "ebb" : "flood"; }
      function tideOpen(now=performance.now()) {
        if(!phaseIsTide()) return true;
        const offset=(now-startedAt)%5100;
        return tideType()==="ebb" ? offset>=2600&&offset<4200 : offset<1850;
      }
      function symmetryAligned() {
        const pair=mirrors.filter(m=>m.paired);
        return pair.length<2 || pair.every(m=>m.orientation===pair[0].orientation);
      }
      function updateRay(now=performance.now()) {
        const level=phaseLevel(phaseIndex);
        const isMoving=level===4;
        let blockNow=false;
        if(isMoving && obstacleCandidates.length) {
          const cycle=(now-startedAt)%3600;
          blockNow=cycle>550&&cycle<1850;
          obstacleCell=obstacleCandidates[Math.floor(cycle/900)%obstacleCandidates.length];
          obstacleActive=blockNow;
        }
        const seen=new Set(), segments=[];
        let x=source.x,y=source.y, dir=direction([source.x,source.y],[routeCells[1].x,routeCells[1].y]);
        let reached=false, loop=false, blocked=false;
        for(let step=0;step<80;step++) {
          const state=`${x},${y},${dir.name}`;
          if(seen.has(state)) { loop=true; break; }
          seen.add(state);
          const nx=x+dir.x,ny=y+dir.y;
          segments.push({x1:x,y1:y,x2:nx,y2:ny});
          x=nx;y=ny;
          if(x<0||y<0||x>=SIZE||y>=SIZE) break;
          if(x===receiver.x&&y===receiver.y) { reached=true; break; }
          if(isMoving && obstacleCell && obstacleActive && x===obstacleCell.x&&y===obstacleCell.y) { blocked=true; break; }
          const m=mirrorAt(x,y);
          if(m) {
            const out=m.orientation==="/" ? ({R:"U",U:"R",L:"D",D:"L"})[dir.name] : ({R:"D",D:"R",L:"U",U:"L"})[dir.name];
            dir=DIRS.find(d=>d.name===out);
          }
        }
        ray=segments;
        const valid=reached&&!loop&&tideOpen(now)&&symmetryAligned();
        if(valid && !solved && !paused && !overlayMode) completePhase();
        $("liveDot").classList.toggle("active",reached);
        $("liveText").textContent= reached ? (valid?"Receiver charged":!symmetryAligned()?"Align paired facets":!tideOpen()?`Waiting for ${tideType()}`:"Ray at receiver") : blocked?"Shadow blocks ray":loop?"Ray loops":"Ray in motion";
        if(phaseIsTide()) $("boardTip").textContent=`${tideType()==="ebb"?"Ebb":"Flood"} tide · receiver ${tideOpen(now)?"open":"closed"}`;
        else if(level===4) $("boardTip").textContent="The moving shade blocks the ray for a moment.";
        else $("boardTip").textContent="The rose window remembers every ray.";
      }
      function completePhase() {
        solved=true;
        if(furthest<phaseIndex+2) { furthest=Math.min(26,phaseIndex+2); saveProgress(); }
        updateInterface();
        showOverlay("win");
        const key=`${phaseIndex}`;
        if(lastWinKey!==key) { lastWinKey=key; showToast("The rose window catches the sun."); }
      }
      function showToast(message) {
        const el=$("toast"); el.textContent=message; el.classList.add("show");
        clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2300);
      }
      function showOverlay(mode) {
        overlayMode=mode; const overlay=$("overlay"), card=$("overlayCard");
        if(mode==="win") {
          const last=phaseIndex===24;
          card.innerHTML=`<div class="win-sun" aria-hidden="true">✦</div><h2>${last?"The rose is whole":"Light restored"}</h2><p>${last?"Every facet is aligned. The solstice sun fills the cathedral in color.":`Phase ${phaseIndex+1} is complete in ${moves} mirror turns. A new light waits beyond the next arch.`}</p><button class="primary-button" id="overlayContinue">${last?"Relive the journey":"Next phase"} &nbsp;→</button>`;
          $("overlayContinue").addEventListener("click",()=>last?loadPhase(0):loadPhase(Math.min(24,phaseIndex+1)));
        } else {
          card.innerHTML=`<div class="paused-mark" aria-hidden="true">Ⅱ</div><h2>Light at rest</h2><p>Your mirrors are waiting. Take a moment, then continue where you left off.</p><button class="primary-button" id="overlayContinue">Resume</button>`;
          $("overlayContinue").addEventListener("click",resume);
        }
        overlay.hidden=false;
      }
      function hideOverlay() { $("overlay").hidden=true; overlayMode=""; }
      function pause() { if(solved||paused)return; paused=true;pauseStartedAt=performance.now();showOverlay("pause");$("pauseButton").setAttribute("aria-label","Resume game"); }
      function resume() { if(paused)startedAt+=performance.now()-pauseStartedAt;paused=false;hideOverlay();$("pauseButton").setAttribute("aria-label","Pause game");updateRay(); }
      function loadPhase(index) {
        phaseIndex=clamp(index,0,Math.min(24,furthest-1));
        paused=false; solved=false; hideOverlay(); $("pauseButton").setAttribute("aria-label","Pause game"); makePuzzle(phaseIndex);
      }
      function resetPhase() { makePuzzle(phaseIndex); hideOverlay(); paused=false; $("pauseButton").setAttribute("aria-label","Pause game"); }
      function rotateAt(x,y) {
        if(paused||solved) return;
        const m=mirrorAt(x,y); if(!m) return;
        selectedMirrorIndex=mirrors.indexOf(m);
        m.orientation=m.orientation==="/"?"\\":"/";
        moves++;
        $("movesCount").textContent=`${moves} mirror ${moves===1?"turn":"turns"}`;
        updateRay(); draw();
        if(m.paired&&!symmetryAligned()) showToast("The paired facets need the same angle.");
      }
      function updateInterface() {
        const levelIndex=phaseLevel(phaseIndex), level=LEVELS[levelIndex], p=PHASES[phaseIndex];
        document.title=`Phase ${phaseIndex+1} — ${p.title} · Solstice`;
        $("phaseKicker").textContent=`LEVEL ${String(levelIndex+1).padStart(2,"0")} · PHASE ${String(phaseIndex+1).padStart(2,"0")}`;
        $("levelTitle").textContent=level.name;
        $("levelCaption").textContent=`Level ${levelIndex+1} of 10 · ${level.last-level.first+1} phases`;
        $("missionTitle").textContent=p.title; $("missionCopy").textContent=p.copy;
        $("phaseCount").textContent=`${phaseIndex+1-level.first+1} / ${level.last-level.first+1}`;
        $("progressChip").textContent=`${Math.max(0,furthest-1)} / 25 phases restored`;
        $("movesCount").textContent=`${moves} mirror ${moves===1?"turn":"turns"}`;
        const progress=$("levelProgress"); progress.innerHTML="";
        for(let i=level.first;i<=level.last;i++) {
          const seg=document.createElement("span"); if(i<furthest) seg.classList.add("done"); progress.appendChild(seg);
        }
        const levelSelect=$("levelSelect");
        levelSelect.innerHTML="";
        LEVELS.forEach((item,i)=>{
          const option=document.createElement("option");option.value=String(i);option.textContent=`${String(i+1).padStart(2,"0")} · ${item.name}`;
          option.disabled=item.first>furthest;option.selected=i===levelIndex;levelSelect.appendChild(option);
        });
        const nav=$("phaseList"); nav.innerHTML="";
        for(let i=level.first-1;i<level.last;i++) {
          const b=document.createElement("button"); b.className="phase-button"; b.textContent=String(i+1).padStart(2,"0");
          const phaseState=i<furthest-1?"completed":i>=furthest?"locked":"available";
          b.setAttribute("aria-label",`Phase ${i+1}, ${phaseState}`);
          if(i===phaseIndex)b.setAttribute("aria-current","step");
          b.disabled=i>=furthest;
          if(i===phaseIndex)b.classList.add("active");
          if(i<furthest-1)b.classList.add("complete");
          b.addEventListener("click",()=>loadPhase(i)); nav.appendChild(b);
        }
        const tags=$("mechanicTags"); tags.innerHTML="";
        p.tags.forEach(t=>{const el=document.createElement("span");el.className="tag";el.textContent=t;tags.appendChild(el);});
        $("hintButton").disabled=solved;
        $("resetButton").disabled=solved;
      }
      function revealHint() {
        const next=mirrors.find(m=>m.orientation!==m.solution);
        if(next) {
          mirrors.forEach(m=>{m.hint=false;});
          next.hint=true; hintTimer=performance.now()+1900;
          showToast(`Try turning the mirror at column ${next.x+1}, row ${next.y+1}.`);
        } else if(!symmetryAligned()) showToast("The paired facets must share the same angle.");
        else if(!tideOpen()) showToast(`The receiver will open when the tide ${tideType()}s.`);
        else showToast("The route is aligned. Watch for the moving shadow.");
        draw();
      }
      function resize() {
        const rect=canvas.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        width=rect.width;height=rect.height;dpr=Math.min(window.devicePixelRatio||1,2);
        canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
        ctx.setTransform(dpr,0,0,dpr,0,0);draw();
      }
      function cellCenter(x,y) {
        const scale=Math.min(width,height)/VIEW, left=(width-VIEW*scale)/2, top=(height-VIEW*scale)/2;
        return {x:left+(PAD+(x+.5)*CELL)*scale,y:top+(PAD+(y+.5)*CELL)*scale,size:CELL*scale};
      }
      function roundedRectPath(x,y,w,h,r) {
        ctx.beginPath();
        ctx.moveTo(x+r,y);
        ctx.arcTo(x+w,y,x+w,y+h,r);
        ctx.arcTo(x+w,y+h,x,y+h,r);
        ctx.arcTo(x,y+h,x,y,r);
        ctx.arcTo(x,y,x+w,y,r);
        ctx.closePath();
      }
      function draw() {
        if(!ctx||!width||!height)return;
        const sc=Math.min(width,height)/VIEW,left=(width-VIEW*sc)/2,top=(height-VIEW*sc)/2;
        unit=sc;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
        ctx.fillStyle="#14212a";ctx.fillRect(0,0,width,height);
        const bg=ctx.createRadialGradient(width*.48,height*.38,px(30),width*.5,height*.5,Math.max(width,height)*.72);
        bg.addColorStop(0,"#293b40");bg.addColorStop(.58,"#1b2b34");bg.addColorStop(1,"#15232c");
        ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
        drawRoseFrame(left,top,sc);
        const x0=left+px(PAD),y0=top+px(PAD),board=px(SIZE*CELL);
        ctx.fillStyle="rgba(13,23,29,.55)";ctx.fillRect(x0,y0,board,board);
        const tileColors=["rgba(202,118,100,.045)","rgba(105,166,153,.045)","rgba(221,184,111,.04)","rgba(127,140,188,.045)"];
        for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
          const xx=x0+px(x*CELL),yy=y0+px(y*CELL);
          ctx.fillStyle=tileColors[(x*3+y*5)%tileColors.length];ctx.fillRect(xx+px(1),yy+px(1),px(CELL-2),px(CELL-2));
          ctx.strokeStyle="rgba(222,219,190,.065)";ctx.lineWidth=px(.7);ctx.strokeRect(xx,yy,px(CELL),px(CELL));
          if((x+y)%2===0){ctx.strokeStyle="rgba(232,222,184,.035)";ctx.lineWidth=px(1);
            ctx.beginPath();ctx.moveTo(xx+px(8),yy+px(8));ctx.lineTo(xx+px(CELL-8),yy+px(CELL-8));ctx.moveTo(xx+px(CELL-8),yy+px(8));ctx.lineTo(xx+px(8),yy+px(CELL-8));ctx.stroke();}
        }
        const now=performance.now(), tide=phaseIsTide();
        if(tide) {
            const isOpen=tideOpen(now), ebb=tideType()==="ebb";
            const waterLevel=isOpen?(ebb?0.88:0.73):(ebb?0.73:0.88);
            const waterY=y0+px(SIZE*CELL)*waterLevel+Math.sin(now/380)*px(3);
            ctx.fillStyle=isOpen?"rgba(73,154,151,.055)":"rgba(62,115,133,.13)";
            ctx.fillRect(x0,waterY,board,y0+board-waterY);
            ctx.strokeStyle=isOpen?"rgba(120,210,191,.32)":"rgba(105,177,192,.35)";ctx.lineWidth=px(1.2);
          const waveTime=reducedMotion.matches?0:now;
          ctx.beginPath();ctx.moveTo(x0,waterY);for(let xx=0;xx<=board;xx+=px(8))ctx.lineTo(x0+xx,waterY+Math.sin((xx/sc/32)+waveTime/310)*px(2));ctx.stroke();
        }
        drawAxis(left,top,sc);
        drawPath(left,top,sc,now);
        drawSource(left,top,sc);
        drawReceiver(left,top,sc,now);
        mirrors.forEach(m=>drawMirror(left,top,sc,m,now));
        if(obstacleCell) drawObstacle(left,top,sc,now);
        drawSymmetry(left,top,sc);
        if(!paused) updateRay(now);
        ctx.restore();
      }
      function drawRoseFrame(left,top,sc) {
        const x=left+px(PAD-8),y=top+px(PAD-8),s=px(SIZE*CELL+16);
        ctx.save();ctx.strokeStyle="rgba(224,205,151,.35)";ctx.lineWidth=px(1.3);ctx.strokeRect(x,y,s,s);
        ctx.strokeStyle="rgba(224,205,151,.12)";ctx.lineWidth=px(4);ctx.strokeRect(x+px(5),y+px(5),s-px(10),s-px(10));
        for(let i=0;i<8;i++){const a=i*Math.PI/4,cx=x+s/2,cy=y+s/2,r=s*.49;
          ctx.beginPath();ctx.arc(cx,cy,r,a-.1,a+.1);ctx.strokeStyle=i%2?"rgba(222,190,126,.23)":"rgba(146,195,174,.22)";ctx.lineWidth=px(3);ctx.stroke();}
        ctx.restore();
      }
      function drawPath(left,top,sc,now) {
        if(ray.length<1)return;
        ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
        const tide=phaseIsTide(), glow=tideOpen(now), dashTime=reducedMotion.matches?0:now;
        for(const seg of ray) {
          const x1=left+px(PAD+(seg.x1+.5)*CELL),y1=top+px(PAD+(seg.y1+.5)*CELL);
          const x2=left+px(PAD+(seg.x2+.5)*CELL),y2=top+px(PAD+(seg.y2+.5)*CELL);
          ctx.strokeStyle="rgba(255,221,130,.12)";ctx.lineWidth=px(13);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
          ctx.strokeStyle=tide&&!glow?"rgba(255,209,127,.38)":"rgba(255,226,151,.86)";ctx.lineWidth=px(3.2);
          ctx.setLineDash([px(7),px(9)]);ctx.lineDashOffset=-(dashTime/47)%px(16);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
      function drawSource(left,top,sc) {
        const c=cellCenter(source.x,source.y), first=routeCells[1],d=direction([source.x,source.y],[first.x,first.y]);
        const angle=Math.atan2(d.y,d.x);
        ctx.save();ctx.translate(c.x,c.y);ctx.rotate(angle);
        const grad=ctx.createRadialGradient(0,0,px(2),0,0,px(24));grad.addColorStop(0,"rgba(255,230,151,.9)");grad.addColorStop(1,"rgba(255,197,105,0)");
        ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,px(24),0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#f5d77f";ctx.beginPath();ctx.arc(0,0,px(7),0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#fff4c9";ctx.beginPath();ctx.arc(0,0,px(3),0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="rgba(255,226,155,.78)";ctx.lineWidth=px(1.5);ctx.beginPath();ctx.moveTo(px(9),0);ctx.lineTo(px(22),0);ctx.lineTo(px(17),-px(4));ctx.moveTo(px(22),0);ctx.lineTo(px(17),px(4));ctx.stroke();
        ctx.restore();
      }
      function drawReceiver(left,top,sc,now) {
        const c=cellCenter(receiver.x,receiver.y),open=tideOpen(now)&&symmetryAligned();
        ctx.save();const r=px(25);const g=ctx.createRadialGradient(c.x,c.y,px(2),c.x,c.y,r);
        g.addColorStop(0,open?"rgba(142,230,185,.32)":"rgba(142,211,182,.12)");g.addColorStop(1,"rgba(142,211,182,0)");
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle=open?"rgba(153,231,189,.86)":"rgba(142,211,182,.42)";ctx.lineWidth=px(1.5);
        ctx.beginPath();ctx.arc(c.x,c.y,px(11),0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(c.x,c.y,px(6),0,Math.PI*2);ctx.stroke();
        ctx.fillStyle=open?"#9de8bf":"#6caa91";ctx.beginPath();ctx.arc(c.x,c.y,px(2.5),0,Math.PI*2);ctx.fill();
        for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(c.x+Math.cos(a)*px(14),c.y+Math.sin(a)*px(14));ctx.lineTo(c.x+Math.cos(a)*px(18),c.y+Math.sin(a)*px(18));ctx.stroke();}
        ctx.restore();
      }
      function drawMirror(left,top,sc,m,now) {
        const c=cellCenter(m.x,m.y),selected=document.activeElement===canvas&&mirrors[selectedMirrorIndex]===m;
        ctx.save();ctx.translate(c.x,c.y);
        if(selected){ctx.strokeStyle="rgba(247,223,155,.9)";ctx.lineWidth=px(2);ctx.beginPath();ctx.arc(0,0,px(25),0,Math.PI*2);ctx.stroke();}
        if(m.hint&&now<hintTimer){ctx.strokeStyle="rgba(242,218,141,.9)";ctx.lineWidth=px(2);ctx.beginPath();ctx.arc(0,0,px(25+Math.sin(now/80)*2),0,Math.PI*2);ctx.stroke();}
        ctx.fillStyle=m.paired?"rgba(201,157,93,.19)":"rgba(98,143,151,.16)";roundedRectPath(-px(19),-px(19),px(38),px(38),px(9));ctx.fill();
        ctx.strokeStyle=m.paired?"rgba(229,190,117,.6)":"rgba(178,205,199,.3)";ctx.lineWidth=px(1);ctx.stroke();
        ctx.rotate(m.orientation==="/"?-Math.PI/4:Math.PI/4);
        ctx.shadowColor="#e9f1e0";ctx.shadowBlur=px(12);ctx.strokeStyle="#dce8df";ctx.lineWidth=px(5);
        ctx.beginPath();ctx.moveTo(0,-px(21));ctx.lineTo(0,px(21));ctx.stroke();
        ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=px(1.2);ctx.beginPath();ctx.moveTo(-px(2),-px(19));ctx.lineTo(-px(2),px(19));ctx.stroke();
        ctx.restore();
        if(m.paired){ctx.save();ctx.fillStyle="#e4c67f";ctx.font=`${px(9)}px Georgia`;ctx.textAlign="center";ctx.fillText("✧",c.x+px(23),c.y-px(19));ctx.restore();}
      }
      function drawObstacle(left,top,sc,now) {
        const c=cellCenter(obstacleCell.x,obstacleCell.y);
        const active=obstacleActive,bob=Math.sin((reducedMotion.matches?0:now)/180)*px(2);
        ctx.save();ctx.translate(c.x,c.y+bob);
        ctx.fillStyle=active?"rgba(90,110,123,.85)":"rgba(90,110,123,.36)";
        ctx.beginPath();ctx.moveTo(-px(10),px(8));ctx.lineTo(-px(6),-px(8));ctx.lineTo(px(5),-px(11));ctx.lineTo(px(11),px(4));ctx.lineTo(px(3),px(10));ctx.closePath();ctx.fill();
        ctx.strokeStyle=active?"rgba(191,205,203,.74)":"rgba(191,205,203,.38)";ctx.lineWidth=px(1);ctx.stroke();
        ctx.restore();
      }
      function drawAxis(left,top,sc) {
        if(phaseLevel(phaseIndex)!==7)return;
        ctx.save();ctx.strokeStyle="rgba(225,193,128,.25)";ctx.lineWidth=px(1);ctx.setLineDash([px(4),px(6)]);
        const paired=mirrors.find(m=>m.paired),axisX=paired?paired.x+0.5:SIZE/2;
        const x=left+px(PAD+axisX*CELL),y=top+px(PAD+SIZE*CELL*.5),misaligned=phaseIndex===19,offset=misaligned?px(12):0;
        ctx.beginPath();ctx.moveTo(x-offset,y-px(SIZE*CELL/2));ctx.lineTo(x+offset,y+px(SIZE*CELL/2));ctx.stroke();ctx.setLineDash([]);
        ctx.restore();
      }
      function drawSymmetry(left,top,sc) {
        const pair=mirrors.filter(m=>m.paired);
        if(pair.length<2)return;
        const a=cellCenter(pair[0].x,pair[0].y),b=cellCenter(pair[1].x,pair[1].y);
        ctx.save();ctx.strokeStyle="rgba(229,190,117,.25)";ctx.lineWidth=px(1);ctx.setLineDash([px(3),px(5)]);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle="rgba(229,190,117,.55)";
        [a,b].forEach(point=>{ctx.beginPath();ctx.arc(point.x,point.y,px(2),0,Math.PI*2);ctx.fill();});
        ctx.restore();
      }
      function handlePointer(event) {
        const rect=canvas.getBoundingClientRect(),sc=Math.min(width,height)/VIEW,left=(width-VIEW*sc)/2,top=(height-VIEW*sc)/2;
        const x=Math.floor((event.clientX-rect.left-left-PAD*sc)/(CELL*sc));
        const y=Math.floor((event.clientY-rect.top-top-PAD*sc)/(CELL*sc));
        if(x>=0&&y>=0&&x<SIZE&&y<SIZE)rotateAt(x,y);
      }
      function animate(now) {
        if(!paused&&!solved) { updateRay(now); draw(); }
        requestAnimationFrame(animate);
      }
      canvas.addEventListener("pointerdown",handlePointer);
      canvas.addEventListener("keydown",event=>{
        if(!mirrors.length)return;
        if(["ArrowRight","ArrowDown"].includes(event.key)){
          event.preventDefault();selectedMirrorIndex=(selectedMirrorIndex+1)%mirrors.length;draw();
        }else if(["ArrowLeft","ArrowUp"].includes(event.key)){
          event.preventDefault();selectedMirrorIndex=(selectedMirrorIndex+mirrors.length-1)%mirrors.length;draw();
        }else if(["Enter"," "].includes(event.key)){
          event.preventDefault();const m=mirrors[selectedMirrorIndex];rotateAt(m.x,m.y);
        }
      });
      $("restartButton").addEventListener("click",resetPhase);
      $("resetButton").addEventListener("click",resetPhase);
      $("pauseButton").addEventListener("click",()=>paused?resume():pause());
      $("hintButton").addEventListener("click",revealHint);
      $("levelSelect").addEventListener("change",event=>{
        const level=LEVELS[Number(event.target.value)];
        if(level&&level.first<=furthest)loadPhase(level.first-1);
      });
      window.addEventListener("keydown",event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName))return;
        const key=event.key.toLowerCase();
        if(key==="p"){event.preventDefault();paused?resume():pause();}
        else if(key==="r"){event.preventDefault();resetPhase();}
        else if(key==="h"){event.preventDefault();revealHint();}
      });
      window.addEventListener("resize",resize);
      document.addEventListener("visibilitychange",()=>{
        if(document.hidden)hiddenAt=performance.now();
        else if(hiddenAt){if(!paused)startedAt+=performance.now()-hiddenAt;hiddenAt=0;updateRay();draw();}
      });
      makePuzzle(phaseIndex); resize(); requestAnimationFrame(animate);
    })();
