"use strict";{
const $=i=>document.getElementById(i),KEY="gaodesi-chon",tiles=[...document.querySelectorAll(".tile")],by=new Map(tiles.map(t=>[t.dataset.id,t]));
let sel={};
try{const o=JSON.parse(localStorage.getItem(KEY)||"{}");for(const k in o)if(by.has(k)&&Number.isInteger(o[k])&&o[k]>0&&o[k]<=9999)sel[k]=o[k]}catch{}
const fold=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase();
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const text=()=>["Chào Gaodesi Tools Việt Nam, báo giá giúp tôi:",...Object.keys(sel).sort().map((k,i)=>{const d=by.get(k).dataset;return `${i+1}. ${d.n} (${d.q}) - số lượng: ${sel[k]}`})].join("\n");

const draw=()=>{
  const ks=Object.keys(sel).sort();
  try{localStorage.setItem(KEY,JSON.stringify(sel))}catch{}
  for(const t of tiles){const on=t.dataset.id in sel,b=t.querySelector(".add");b.setAttribute("aria-pressed",on);b.textContent=on?"Đã chọn":"Chọn"}
  $("n").textContent=ks.length;$("open").hidden=!ks.length;
  $("list").replaceChildren(...ks.map(k=>{
    const d=by.get(k).dataset,q=(n,s,l)=>{const b=el("button",{type:"button",textContent:s});b.setAttribute("aria-label",l+" "+d.n);b.dataset.k=k;b.dataset.d=n;return b};
    return el("li",{},el("img",{src:by.get(k).querySelector("img").src,alt:""}),el("div",{},el("b",{textContent:d.n}),el("small",{textContent:d.q})),el("div",{className:"qty"},q(-1,"−","Bớt"),el("span",{textContent:sel[k]}),q(1,"+","Thêm")));
  }));
  $("msg").textContent="Zalo của cửa hàng: 086 539 3966.";
  if(!ks.length&&$("dlg").open)$("dlg").close();
};

document.querySelector(".shop").addEventListener("click",e=>{const b=e.target.closest(".add");if(!b)return;const k=b.closest(".tile").dataset.id;if(k in sel)delete sel[k];else sel[k]=1;draw()});
$("list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const {k,d}=b.dataset,n=sel[k]+Number(d);if(n<1)delete sel[k];else sel[k]=Math.min(n,9999);draw();const f=document.querySelector(`#list button[data-k="${k}"][data-d="${d}"]`);if(f)f.focus()});
$("open").addEventListener("click",()=>$("dlg").showModal());
$("close").addEventListener("click",()=>$("dlg").close());
$("clear").addEventListener("click",()=>{sel={};draw()});
$("dlg").addEventListener("click",e=>{if(e.target===$("dlg"))$("dlg").close()});
const copy=async()=>{
  try{await navigator.clipboard.writeText(text());$("msg").textContent="Đã chép. Mở Zalo 086 539 3966, dán vào khung chat rồi gửi."}
  catch{$("msg").textContent="Máy không cho chép tự động. Giữ và chép đoạn này:\n\n"+text()}
};
$("copy").addEventListener("click",copy);
$("zalo").addEventListener("click",copy);

const hay=new Map(tiles.map(t=>[t,fold([t.dataset.n,t.dataset.q,t.closest(".group").querySelector("h2").textContent].join(" "))]));
const find=()=>{
  const w=fold($("q").value).split(/\s+/).filter(Boolean);let n=0;
  for(const t of tiles){const ok=w.every(x=>hay.get(t).includes(x));t.hidden=!ok;n+=ok}
  for(const g of document.querySelectorAll(".group"))g.hidden=!g.querySelector(".tile:not([hidden])");
  document.querySelector(".shop").classList.toggle("hit",w.length>0);
  $("count").textContent=n+" sản phẩm";$("none").hidden=n>0;
};
for(const g of document.querySelectorAll(".group")){
  const u=g.querySelector(".tiles"),n=u.children.length-3;if(n<1)continue;u.classList.add("cut");
  const b=el("button",{type:"button",className:"more",textContent:`Xem thêm ${n} món`});b.setAttribute("aria-label",`Xem thêm ${n} món nhóm ${g.querySelector("h2").textContent}`);
  b.addEventListener("click",()=>{u.classList.remove("cut");b.remove();u.children[3].querySelector(".add").focus({preventScroll:true})});g.append(b);
}
$("q").addEventListener("input",find);
document.querySelector(".cats").addEventListener("click",()=>{if($("q").value){$("q").value="";find()}});

const p=document.querySelector(".plate");
if(matchMedia("(hover:hover)").matches)document.querySelector(".hero").addEventListener("pointermove",e=>{const r=p.getBoundingClientRect();p.style.setProperty("--x",(e.clientX-r.left)/r.width*100+"%");p.style.setProperty("--y0",(e.clientY-r.top)/r.height*100+"%")},{passive:true});
draw();find();
}
