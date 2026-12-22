"use strict";{
const $=i=>document.getElementById(i),KEY="gaodesi-gio",MOC=5e6,tiles=[...document.querySelectorAll(".tile")],by=new Map(tiles.map(t=>[t.dataset.id,t]));
const V=new Map(tiles.map(t=>{let v=[];try{v=JSON.parse(t.dataset.v||"[]")}catch{}return[t.dataset.id,v]}));
let sel={};
const ok=k=>{const[id,i]=k.split("#");const v=V.get(id);return by.has(id)&&/^\d+$/.test(i)&&(v.length?+i<v.length:i==="0")};
try{const o=JSON.parse(localStorage.getItem(KEY)||"{}");for(const k in o)if(ok(k)&&Number.isInteger(o[k])&&o[k]>0&&o[k]<=9999)sel[k]=o[k]}catch{}
const fold=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase();
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const vnd=x=>x.toLocaleString("vi-VN")+"đ";
const item=k=>{const[id,i]=k.split("#"),d=by.get(id).dataset,v=V.get(id)[+i];return{id,i:+i,n:d.n,q:d.q,v,qty:sel[k]}};
const keys=()=>Object.keys(sel).sort();
const calc=()=>{
  const it=keys().map(item),priced=it.filter(x=>x.v&&x.v[2]!=null);
  const le=priced.reduce((s,x)=>s+x.v[2]*x.qty,0),dl=le>=MOC,sub=dl?priced.reduce((s,x)=>s+x.v[3]*x.qty,0):le,vat=Math.round(sub*.01)*10;
  return{it,dl,le,sub,vat,tot:sub+vat,lh:it.length-priced.length};
};
const label=x=>x.v?[x.v[1],x.v[0]].filter(Boolean).join(" "):x.q;
const text=()=>{const c=calc();return["Chào Gaodesi Tools Việt Nam, tôi muốn đặt hàng (đặt trước, giao 7–14 ngày):",
  ...c.it.map((x,j)=>x.v&&x.v[2]!=null?`${j+1}. ${x.n} – ${label(x)} – SL ${x.qty} × ${vnd(x.v[c.dl?3:2])} = ${vnd(x.v[c.dl?3:2]*x.qty)}`:`${j+1}. ${x.n} (${label(x)}) – SL ${x.qty} – nhờ báo giá`),
  `Giá áp dụng: ${c.dl?"đại lý cấp 2 (đơn từ 5 triệu)":"giá lẻ"}`,`Tiền hàng chưa VAT: ${vnd(c.sub)}`,`VAT 10%: ${vnd(c.vat)}`,`Tổng thanh toán: ${vnd(c.tot)}${c.lh?" (chưa gồm món nhờ báo giá)":""}`,
  "Phí giao hàng: nhờ cửa hàng báo theo địa chỉ.","Tên, số điện thoại, địa chỉ nhận hàng: "].join("\n")};

const draw=()=>{
  const ks=keys(),c=calc();
  try{localStorage.setItem(KEY,JSON.stringify(sel))}catch{}
  const on=new Set(ks.map(k=>k.split("#")[0]));
  for(const t of tiles){const b=t.querySelector(".add"),y=on.has(t.dataset.id);b.setAttribute("aria-pressed",y);b.textContent=y?"Đã chọn":"Chọn"}
  $("n").textContent=ks.length;$("open").hidden=!ks.length;
  $("list").replaceChildren(...c.it.map((x,j)=>{
    const k=ks[j],q=(n,s,l)=>{const b=el("button",{type:"button",textContent:s});b.setAttribute("aria-label",l+" "+x.n);b.dataset.k=k;b.dataset.d=n;return b};
    const vs=V.get(x.id);let pick;
    if(vs.length>1){pick=el("select",{className:"cz"},...vs.map((v,i)=>el("option",{value:i,textContent:label({v}),selected:i===x.i})));pick.dataset.k=k;pick.setAttribute("aria-label","Chọn cỡ "+x.n)}
    else pick=el("small",{textContent:label(x)});
    const pr=x.v&&x.v[2]!=null?el("small",{className:"pr",textContent:vnd(x.v[c.dl?3:2])+" × "+x.qty+" = "+vnd(x.v[c.dl?3:2]*x.qty)}):el("small",{className:"pr",textContent:"Liên hệ báo giá"});
    return el("li",{},el("img",{src:by.get(x.id).querySelector("img").src,alt:""}),el("div",{},el("b",{textContent:x.n}),pick,pr),el("div",{className:"qty"},q(-1,"−","Bớt"),el("span",{textContent:x.qty}),q(1,"+","Thêm")));
  }));
  const row=(a,b,cl="")=>el("p",{className:cl},el("span",{textContent:a}),el("b",{textContent:b}));
  $("sum").replaceChildren(
    el("p",{className:"tier"+(c.dl?" yes":""),textContent:c.dl?"Đơn đủ 5 triệu: đã tính giá đại lý cấp 2.":c.le?`Thêm ${vnd(MOC-c.le)} nữa (chưa VAT) để cả đơn được giá đại lý cấp 2.`:""}),
    row("Tiền hàng chưa VAT",vnd(c.sub)),row("VAT 10%",vnd(c.vat)),row("Tổng thanh toán",vnd(c.tot),"tot"),
    el("p",{className:"note",textContent:(c.lh?"Có món chưa có giá trên web, cửa hàng sẽ báo giá. ":"")+"Đặt trước, giao 7–14 ngày. Chuyển khoản trước toàn bộ sau khi cửa hàng xác nhận đơn. Phí giao hàng báo riêng."}));
  $("msg").textContent="Zalo của cửa hàng: 086 539 3966.";
  if(!ks.length&&$("dlg").open)$("dlg").close();
};

document.querySelector(".shop").addEventListener("click",e=>{const b=e.target.closest(".add");if(!b)return;const id=b.closest(".tile").dataset.id,ks=keys().filter(k=>k.startsWith(id+"#"));if(ks.length)ks.forEach(k=>delete sel[k]);else sel[id+"#0"]=1;draw()});
$("list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const {k,d}=b.dataset,n=sel[k]+Number(d);if(n<1)delete sel[k];else sel[k]=Math.min(n,9999);draw();const f=document.querySelector(`#list button[data-k="${k}"][data-d="${d}"]`);if(f)f.focus()});
$("list").addEventListener("change",e=>{const s=e.target.closest("select");if(!s)return;const k=s.dataset.k,nk=k.split("#")[0]+"#"+s.value;if(nk!==k){sel[nk]=Math.min((sel[nk]||0)+sel[k],9999);delete sel[k]}draw();const f=document.querySelector(`#list select[data-k="${nk}"]`);if(f)f.focus()});
$("open").addEventListener("click",()=>$("dlg").showModal());
$("close").addEventListener("click",()=>$("dlg").close());
$("clear").addEventListener("click",()=>{sel={};draw()});
$("dlg").addEventListener("click",e=>{if(e.target===$("dlg"))$("dlg").close()});
const copy=async()=>{
  try{await navigator.clipboard.writeText(text());$("msg").textContent="Đã chép đơn. Mở Zalo 086 539 3966, dán vào khung chat, ghi tên và địa chỉ rồi gửi."}
  catch{$("msg").textContent="Máy không cho chép tự động. Giữ và chép đoạn này:\n\n"+text()}
};
$("copy").addEventListener("click",copy);
$("zalo").addEventListener("click",copy);

const hay=new Map(tiles.map(t=>[t,fold([t.dataset.n,t.dataset.q,V.get(t.dataset.id).map(v=>v[0]).join(" "),t.closest(".group").querySelector("h2").textContent].join(" "))]));
const find=()=>{
  const w=fold($("q").value).split(/\s+/).filter(Boolean);let n=0;
  for(const t of tiles){const ok=w.every(x=>hay.get(t).includes(x));t.hidden=!ok;n+=ok}
  for(const g of document.querySelectorAll(".group"))g.hidden=!g.querySelector(".tile:not([hidden])");
  document.querySelector(".shop").classList.toggle("hit",w.length>0);
  $("count").textContent=n+" sản phẩm";$("none").hidden=n>0;
};
for(const g of document.querySelectorAll(".group")){
  const u=g.querySelector(".tiles"),n=u.children.length;if(n<4)continue;u.classList.add("cut");if(n>9)g.classList.add("big");
  const b=el("button",{type:"button",className:"more",textContent:`Xem cả nhóm, ${n} món`});b.setAttribute("aria-label",`Xem cả ${n} món nhóm ${g.querySelector("h2").textContent}`);
  b.addEventListener("click",()=>{u.classList.remove("cut");b.remove();u.children[matchMedia("(max-width:700px)").matches?3:9].querySelector(".add").focus({preventScroll:true})});g.append(b);
}
$("q").addEventListener("input",find);
document.querySelector(".cats").addEventListener("click",()=>{if($("q").value){$("q").value="";find()}});

const p=document.querySelector(".plate");
if(matchMedia("(hover:hover)").matches)document.querySelector(".hero").addEventListener("pointermove",e=>{const r=p.getBoundingClientRect();p.style.setProperty("--x",(e.clientX-r.left)/r.width*100+"%");p.style.setProperty("--y0",(e.clientY-r.top)/r.height*100+"%")},{passive:true});
draw();find();
}
