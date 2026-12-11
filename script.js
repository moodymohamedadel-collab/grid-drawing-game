// ملاحظة: لو هترفع المشروع على CodePen، استبدل مسارات الصور في ASSETS بروابط CodePen Assets.
const CELL_CM = 1.25;
const CELL_PX = 24;

const ASSETS = {
  bouquet: "assets/rose_bouquet.jpg",
  rose: "assets/rose_single.jpg",
  villageCartoon: "assets/village_cartoon.jpg",
  villageReal: "assets/village_realistic.jpg",
  tree: "assets/tree.png"
};

const ITEMS = [
  {id:"bouquet",name:"باقة ورد أحمر",category:"flowers",src:ASSETS.bouquet,cols:12,rows:12,whiteBg:true},
  {id:"rose",name:"وردة حمراء",category:"flowers",src:ASSETS.rose,cols:10,rows:9,whiteBg:true},
  {id:"tree",name:"شجرة",category:"trees",src:ASSETS.tree,cols:9,rows:9,whiteBg:false},
  {id:"villageCartoon",name:"قرية كرتونية كاملة",category:"scenes",src:ASSETS.villageCartoon,cols:18,rows:18,whiteBg:false},
  {id:"villageReal",name:"قرية واقعية كاملة",category:"scenes",src:ASSETS.villageReal,cols:18,rows:18,whiteBg:false}
];

const $ = id => document.getElementById(id);
const board = $("board"), layer = $("shapesLayer"), catalog = $("catalog");
let columns = 80, rows = 60, nextId = 1, selectedId = null;
const placed = [];

function setBoardSize(){
  const w = Math.max(1, Number($("boardWidth").value)||100);
  const h = Math.max(1, Number($("boardHeight").value)||75);
  columns = Math.max(1,Math.round(w/CELL_CM));
  rows = Math.max(1,Math.round(h/CELL_CM));
  board.style.width = (columns*CELL_PX)+"px";
  board.style.height = (rows*CELL_PX)+"px";
  board.style.setProperty("--cell",CELL_PX+"px");
  $("gridInfo").textContent = `${columns} عمود × ${rows} صف`;
  $("totalInfo").textContent = `إجمالي الشبكة: ${columns*rows} مربع`;
  placed.forEach(p=>{p.x=Math.min(p.x,Math.max(0,columns-p.w));p.y=Math.min(p.y,Math.max(0,rows-p.h));renderOne(p);});
  updateTotals();
}
$("applySize").addEventListener("click",setBoardSize);

function renderCatalog(category="all"){
  catalog.innerHTML="";
  ITEMS.filter(it=>category==="all"||it.category===category).forEach(it=>{
    const card=document.createElement("div"); card.className="item-card";
    const img=document.createElement("img"); img.src=it.src; img.alt=it.name;
    const title=document.createElement("strong"); title.textContent=it.name;
    const size=document.createElement("small"); size.textContent=`حجم البداية: ${it.cols} × ${it.rows} مربع`;
    const btn=document.createElement("button"); btn.textContent="إضافة للشبكة";
    btn.addEventListener("click",()=>addShape(it));
    card.append(img,title,size,btn); catalog.append(card);
  });
}
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active"); renderCatalog(btn.dataset.category);
}));

function addShape(item){
  const p={uid:nextId++,item,x:Math.max(0,Math.floor((columns-item.cols)/2)),y:Math.max(0,Math.floor((rows-item.rows)/2)),w:Math.min(item.cols,columns),h:Math.min(item.rows,rows),count:0};
  placed.push(p); createElement(p); selectShape(p.uid); calculateCount(p); updateTotals();
}
function createElement(p){
  const el=document.createElement("div"); el.className="shape"; el.dataset.uid=p.uid;
  const img=document.createElement("img"); img.src=p.item.src; img.alt=p.item.name; img.draggable=false;
  const count=document.createElement("span"); count.className="count"; count.textContent="جارٍ الحساب...";
  const handle=document.createElement("span"); handle.className="resize-handle"; handle.title="اسحب لتغيير الحجم";
  el.append(img,count,handle); layer.append(el); p.el=el; p.countEl=count;
  el.addEventListener("pointerdown",e=>{if(e.target===handle)return;startMove(e,p);});
  handle.addEventListener("pointerdown",e=>startResize(e,p));
  el.addEventListener("click",()=>selectShape(p.uid));
  renderOne(p);
}
function renderOne(p){
  if(!p.el)return;
  p.el.style.left=(p.x*CELL_PX)+"px";p.el.style.top=(p.y*CELL_PX)+"px";
  p.el.style.width=(p.w*CELL_PX)+"px";p.el.style.height=(p.h*CELL_PX)+"px";
}
function selectShape(uid){
  selectedId=uid;
  placed.forEach(p=>p.el?.classList.toggle("selected",p.uid===uid));
}
function startMove(e,p){
  e.preventDefault();selectShape(p.uid);p.el.setPointerCapture(e.pointerId);
  const sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y;
  const move=ev=>{
    p.x=Math.max(0,Math.min(columns-p.w,ox+Math.round((ev.clientX-sx)/CELL_PX)));
    p.y=Math.max(0,Math.min(rows-p.h,oy+Math.round((ev.clientY-sy)/CELL_PX)));
    renderOne(p);
  };
  const end=()=>{p.el.removeEventListener("pointermove",move);p.el.removeEventListener("pointerup",end);p.el.removeEventListener("pointercancel",end);};
  p.el.addEventListener("pointermove",move);p.el.addEventListener("pointerup",end);p.el.addEventListener("pointercancel",end);
}
function startResize(e,p){
  e.preventDefault();e.stopPropagation();selectShape(p.uid);
  const sx=e.clientX,sy=e.clientY,ow=p.w,oh=p.h,ratio=ow/oh;
  const move=ev=>{
    const dx=(ev.clientX-sx)/CELL_PX,dy=(ev.clientY-sy)/CELL_PX;
    let nw=Math.max(1,Math.round(Math.max(ow+dx,(oh+dy)*ratio)));
    nw=Math.min(nw,columns-p.x);
    let nh=Math.max(1,Math.round(nw/ratio));
    if(nh>rows-p.y){nh=rows-p.y;nw=Math.max(1,Math.round(nh*ratio));}
    p.w=nw;p.h=nh;renderOne(p);
  };
  const end=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);calculateCount(p);};
  window.addEventListener("pointermove",move);window.addEventListener("pointerup",end);
}

function calculateCount(p){
  const img=new Image();img.crossOrigin="anonymous";img.src=p.item.src;
  img.onload=()=>{
    const canvas=document.createElement("canvas");canvas.width=Math.max(1,p.w*CELL_PX);canvas.height=Math.max(1,p.h*CELL_PX);
    const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    let data;try{data=ctx.getImageData(0,0,canvas.width,canvas.height).data;}catch(err){p.count=p.w*p.h;p.countEl.textContent=`${p.count} مربع`;updateTotals();return;}
    let count=0;
    for(let gy=0;gy<p.h;gy++)for(let gx=0;gx<p.w;gx++){
      let touched=false;
      const x0=gx*CELL_PX,y0=gy*CELL_PX;
      for(let y=y0;y<y0+CELL_PX&&!touched;y++)for(let x=x0;x<x0+CELL_PX;x++){
        const k=(y*canvas.width+x)*4,a=data[k+3],r=data[k],g=data[k+1],b=data[k+2];
        const visible=a>25 && (!p.item.whiteBg || !(r>242&&g>242&&b>242));
        if(visible){touched=true;break;}
      }
      if(touched)count++;
    }
    p.count=count;p.countEl.textContent=`${count} مربع`;updateTotals();
  };
  img.onerror=()=>{p.count=p.w*p.h;p.countEl.textContent=`${p.count} مربع`;updateTotals();};
}
function updateTotals(){
  $("usedInfo").textContent=`مجموع مربعات الأشكال: ${placed.reduce((s,p)=>s+(p.count||0),0)}`;
}
$("clearBoard").addEventListener("click",()=>{placed.forEach(p=>p.el?.remove());placed.length=0;selectedId=null;updateTotals();});
renderCatalog();setBoardSize();

// Smart Arrange: تحسين محلي لتوزيع الأشكال مع الاحتفاظ بنسخة من ترتيب اللاعب.
let originalLayout = null;
let suggestedLayout = null;
const preview = $("aiPreview");

function overlaps(a,b,gap=0){
  return !(a.x+a.w+gap<=b.x || b.x+b.w+gap<=a.x || a.y+a.h+gap<=b.y || b.y+b.h+gap<=a.y);
}
function smartArrange(){
  if(!placed.length){
    $("aiMessage").textContent="ضيف شكل واحد على الأقل قبل إنهاء الرسم.";
    preview.hidden=false;
    return;
  }
  originalLayout=placed.map(p=>({uid:p.uid,x:p.x,y:p.y,w:p.w,h:p.h}));
  const ordered=[...placed].sort((a,b)=>(b.w*b.h)-(a.w*a.h));
  const occupied=[];
  const result=new Map();
  const centerX=columns/2, centerY=rows/2;

  for(const p of ordered){
    const maxX=Math.max(0,columns-p.w), maxY=Math.max(0,rows-p.h);
    let best=null;
    // نبحث أولاً عن مكان لا يلتصق بالأشكال الأخرى بمربع واحد على الأقل.
    for(const gap of [1,0]){
      for(let y=0;y<=maxY;y++) for(let x=0;x<=maxX;x++){
        const candidate={uid:p.uid,x,y,w:p.w,h:p.h};
        if(occupied.some(o=>overlaps(candidate,o,gap))) continue;
        const dx=x-p.x, dy=y-p.y;
        const cx=x+p.w/2, cy=y+p.h/2;
        const centerPenalty=((cx-centerX)**2+(cy-centerY)**2)*0.012;
        const movementPenalty=(dx*dx+dy*dy);
        const score=movementPenalty+centerPenalty;
        if(!best || score<best.score) best={...candidate,score};
      }
      if(best) break;
    }
    if(!best) best={uid:p.uid,x:p.x,y:p.y,w:p.w,h:p.h,score:0};
    occupied.push(best);
    result.set(p.uid,{x:best.x,y:best.y});
  }
  suggestedLayout=placed.map(p=>({uid:p.uid,...result.get(p.uid)}));
  suggestedLayout.forEach(pos=>{
    const p=placed.find(item=>item.uid===pos.uid);
    if(p){p.x=pos.x;p.y=pos.y;renderOne(p);}
  });
  $("aiMessage").textContent="Smart Arrange اقترح توزيعًا جديدًا. قارن النتيجة بالشكل الأصلي، واعتمدها أو ارجع.";
  $("artNextStep").hidden=true;
  preview.hidden=false;
}

$("finishDrawing").addEventListener("click",smartArrange);
$("acceptArrange").addEventListener("click",()=>{
  if(!suggestedLayout) return;
  originalLayout=null;
  $("aiMessage").textContent="تم اعتماد الترتيب المحسّن. رسمك الأصلي لم يتغير في مكتبة الأشكال.";
  $("artNextStep").hidden=false;
  suggestedLayout=null;
});
$("undoArrange").addEventListener("click",()=>{
  if(originalLayout){
    originalLayout.forEach(pos=>{
      const p=placed.find(item=>item.uid===pos.uid);
      if(p){p.x=pos.x;p.y=pos.y;renderOne(p);}
    });
  }
  originalLayout=null;suggestedLayout=null;preview.hidden=true;
});

