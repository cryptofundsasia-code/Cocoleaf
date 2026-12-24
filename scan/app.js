'use strict';
const $=id=>document.getElementById(id);
const paths={
 scan:'M3 8V4Q3 3 4 3H8 M16 3H21V8 M21 16V21H16 M8 21H3V16 M3 12H21',
 drone:'M9 9L15 15M9 15L15 9 M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 report:'M5 3H15L20 8V21H5Z M9 16V13 M13 16V9 M17 16V12',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 arrow:'M9 5L16 12L9 19',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3L12 14M12 17h.1',
 upload:'M12 16V3M7 8L12 3L17 8M3 15V19Q3 21 5 21H19Q21 21 21 19V15',
 camera:'M2 7H7L9 4H15L17 7H22V20H2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 image:'M3 3H21V21H3Z M3 17L9 11L14 16L17 13L21 17M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const pages=[
 ['quet','scan','Quét lá','Quét lá dừa','Tải một hoặc nhiều ảnh để kiểm tra các vùng bất thường trên lá.'],
 ['drone','drone','Bản đồ drone','Bản đồ vườn dừa','Dùng video bay chậm, hướng thẳng xuống với các khung hình chồng lấp.'],
 ['bao-cao','report','Báo cáo','Báo cáo đã lưu','Xem lại kết quả trên trình duyệt này, lọc theo dấu hiệu và xuất dữ liệu.'],
 ['thu-vien','book','Thư viện','Thư viện dấu hiệu','Đối chiếu triệu chứng quan sát được với bốn nhóm dấu hiệu trên lá dừa.']
];
const diseases=[
 ['Bọ cánh cứng đen','Black Beetle Attack','Tìm vết khuyết hình chữ V trên tàu lá mới mở. Chụp thêm vùng đọt và kiểm tra dấu côn trùng.','#ed8052'],
 ['Thiếu magiê','Magnesium Deficiency','Quan sát dải vàng ở rìa lá già và phần giữa còn xanh. Đối chiếu nhiều tàu lá và xét nghiệm dinh dưỡng.','#e4bd34'],
 ['Thiếu kali','Potassium Deficiency','Tìm đốm vàng cam và đầu lá khô trên lá già. Kiểm tra phân bố triệu chứng từ gốc đến ngọn tàu lá.','#be6f46'],
 ['Mảng vàng','Yellow Patches','Ghi nhận vị trí, kích thước và sự lan rộng của mảng vàng. Kiểm tra cả hai mặt lá dưới ánh sáng tự nhiên.','#d2dd36']
];
function leaf(i){
 const color=diseases[i][3];
 return '<svg class="leaf" viewBox="0 0 60 54"><rect width="60" height="54" rx="10" fill="'+color+'26"/><g transform="rotate(38 30 27)"><path fill="#35714b" stroke="'+(i===1?color:'#498454')+'" stroke-width="3" d="M30 5Q10 32 30 46Q50 32 30 5"/><path stroke="#b9d781" stroke-width="1.5" d="M30 10V51M30 27L24 22M30 35L37 29" fill="none"/>'+
 ['<path fill="#232f26" d="M21 29L28 25L21 22M40 35L32 31L40 28"/><ellipse cx="35" cy="21" rx="4" ry="6" fill="#20251d"/>','','<g fill="#f4ad44"><circle cx="25" cy="27" r="3"/><circle cx="33" cy="20" r="2"/><circle cx="34" cy="33" r="3"/></g>','<path fill="#e8d545" d="M27 12Q32 24 38 21L39 31Q29 25 23 33Q20 24 27 12"/>'][i]+'</g></svg>';
}
function show(html){
 $('detail').innerHTML=html;
 if(!document.querySelector('dialog').open)document.querySelector('dialog').showModal();
}
$('close').onclick=()=>document.querySelector('dialog').close();
$('help').innerHTML=icon('help');
$('status').onclick=$('help').onclick=()=>show('<h2>Hướng dẫn quét</h2><p>Chụp rõ một tàu lá trong ánh sáng tự nhiên. Chọn nhiều ảnh để quét lần lượt. Ảnh chụp và báo cáo được lưu trong trình duyệt này.</p><p>Chế độ màu tô hồng các điểm ảnh vàng hoặc nâu, kể cả nền đất và vùng nắng. Tỷ lệ tính trên toàn ảnh, không phải mức độ bệnh.</p><p>Để phân đoạn bốn lớp, đặt trọng số đáng tin cậy coconut_disease_v5.pt trong ml/weights và chạy scan/server.py theo README. Khi đó ảnh được gửi tới máy chủ cục bộ để phân tích.</p><p>Bản tĩnh ghép 9 khung khi máy quay chỉ dịch chuyển, nếu không khớp sẽ hiện bảng khung hình. Dùng máy chủ OpenCV để ghép video có thay đổi góc.</p>');
const nav=document.querySelector('nav');
pages.forEach(([key,i,name])=>{
 const b=document.createElement('button');b.innerHTML=icon(i)+name;
 b.onclick=()=>{if(location.hash!=="#"+key){history.pushState(null,"","#"+key);route()}};nav.append(b);
});
diseases.forEach(([name,en,note],i)=>{
 const b=document.createElement('button');b.className='item';
 b.innerHTML=leaf(i)+'<div>'+name+'<span>'+en+'</span></div>'+icon('arrow');
 const content=leaf(i)+'<h2>'+name+'</h2><div class="muted">'+en+'</div><p>'+note+'</p>';
 b.onclick=()=>show(content);$('classes').append(b);
 $('library').insertAdjacentHTML('beforeend','<article>'+content+'</article>');
});
let page=0,api={},busy=false,db,records=[];
const ready=(async()=>{
 if(!window.SAMPLE&&location.protocol.startsWith('http')){
  try{api=await (await fetch('./api/status',{signal:AbortSignal.timeout(3500)})).json()}catch{}
 }
 $('status').textContent=api.ai?'YOLOv8-seg':'Chỉ quét màu';
})();
function route(){
 page=Math.max(0,pages.findIndex(p=>p[0]===location.hash.slice(1)));
 [...nav.children].forEach((b,i)=>b.classList.toggle('active',i===page));
 document.querySelector('h1').textContent=pages[page][3];$('desc').textContent=pages[page][4];
 $('work').hidden=page>1;$('history').hidden=page===3;$('library').hidden=page!==3;
 $('more').hidden=page===2;$('filter').hidden=page!==2;
 document.querySelector('#history h2').textContent=page===2?'Danh sách báo cáo':'Lần quét gần đây';
 $('source').textContent=page?'Tải video drone':'Tải ảnh lên';
 $('symbol').innerHTML=icon(page?'drone':'upload');
 document.querySelector('#drop h3').textContent=page?'Kéo thả video vào đây':'Kéo thả ảnh lá dừa vào đây';
 $('hint').textContent=page?'MP4, WebM · Tối đa 190 MB':'JPG, PNG, WebP · Tối đa 20 MB mỗi ảnh';
 $('input').multiple=!page;$('input').accept=page?'video/mp4,video/webm':'image/jpeg,image/png,image/webp';
 $('pick').innerHTML=icon(page?'upload':'image')+(page?'Chọn video':'Chọn ảnh');
 $('photo').hidden=!!page;$('photo').innerHTML=icon('camera')+'Chụp ảnh';
 $('demo').innerHTML=page?'Ảnh ghép tương đối, không có GPS.':'<span>Hỗ trợ quét hàng loạt</span><button id="sample">Thử ảnh mẫu →</button>';
 if(!page)$('sample').onclick=async()=>{
  const url=window.SAMPLE||'sample.webp';
  try{await run([new File([await (await fetch(url)).blob()],'Vườn dừa mẫu.webp',{type:'image/webp'})])}catch{$('msg').textContent='Không mở được ảnh mẫu. Hãy chọn ảnh từ máy.'}
 };
 if(!busy)$('msg').textContent='';
 list();
}
window.onhashchange=route;$('more').onclick=()=>location.hash='bao-cao';
$('pick').onclick=()=>$('input').click();$('photo').onclick=()=>$('camera').click();
for(const input of [$('input'),$('camera')])input.onchange=()=>{run([...input.files]);input.value=''};
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();$('drop').ondragleave();run([...e.dataTransfer.files])};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
async function picture(url){
 const image=new Image();image.src=url;await image.decode();
 const scale=Math.min(1,3600/Math.max(image.width,image.height));
 const c=canvas(Math.max(1,Math.round(image.width*scale)),Math.max(1,Math.round(image.height*scale)));
 c.getContext('2d').drawImage(image,0,0,c.width,c.height);return c;
}
function analyze(c,regions){
 const ctx=c.getContext('2d');
 if(regions){
  for(const [index,{label,polygon}] of regions.entries()){
   ctx.beginPath();polygon.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();
   ctx.fillStyle=diseases[label][3]+'85';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
   const size=Math.max(14,Math.ceil(c.width/55));
   ctx.font='bold '+size+'px sans-serif';
   const x=Math.min(polygon[0][0],c.width-size*1.5),y=Math.max(size,polygon[0][1]);
   ctx.fillStyle='#123b32';ctx.fillRect(x,y-size,size*1.4,size*1.4);
   ctx.fillStyle='white';ctx.fillText(String(index+1),x+2,y);
  }
  return regions.length?regions.map((r,i)=>(i+1)+'. '+diseases[r.label][0]+' '+Math.round(r.score*100)+'%').join(' · '):'Chưa phát hiện vùng nào ở ngưỡng 25%. Chưa thể kết luận cây khỏe.';
 }
 const frame=ctx.getImageData(0,0,c.width,c.height),d=frame.data;
 let n=0;
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2];
  if(r>75 && g>42 && g>=r*.52 && g<=r*1.08 && b<g*.76 && r-b>32){
   n++;d[i]=240;d[i+1]*=.36;d[i+2]=113;
  }
 }
 ctx.putImageData(frame,0,0);
 return (100*n/c.width/c.height).toFixed(2)+'% diện tích ảnh có sắc vàng hoặc nâu · Không xác định bệnh';
}
// Estimate translation between near-nadir frames using coarse-to-fine block matching.
function offset(a,b){
 const w=a.width,h=a.height;
 const pixels=c=>c.getContext('2d').getImageData(0,0,w,h).data;
 const p=pixels(a),q=pixels(b);
 function loss(dx,dy,step){
  let sum=0,n=0;
  for(let y=Math.max(0,-dy);y<Math.min(h,h-dy);y+=step)
   for(let x=Math.max(0,-dx);x<Math.min(w,w-dx);x+=step){
    const k=4*(x+w*y)+1;sum+=Math.abs(p[k+4*(dx+w*dy)]-q[k]);n++;
   }
  return sum/Math.max(n,1);
 }
 let dx=0,dy=0,error=Infinity;
 for(const stride of [8,2,1]){
  const ox=dx,oy=dy,rx=stride===8?Math.floor(w/16)*8:stride*5,ry=stride===8?Math.floor(h/16)*8:stride*5;
  error=Infinity;
  for(let y=oy-ry;y<=oy+ry;y+=stride)for(let x=ox-rx;x<=ox+rx;x+=stride){
   const e=loss(x,y,stride===8?17:8);
   if(e<error){dx=x;dy=y;error=e}
  }
 }
 return error<21&&error<loss(0,0,8)*.76?[dx,dy]:null;
}
function mosaic(frames){
 const positions=[[0,0]];
 for(let i=1;i<frames.length;i++){
  const shift=offset(frames[i-1],frames[i]);
  if(!shift)return null;
  positions.push(positions[i-1].map((x,j)=>x+shift[j]));
 }
 const xs=positions.map(p=>p[0]),ys=positions.map(p=>p[1]);
 const left=Math.min(...xs),top=Math.min(...ys);
 const out=canvas(Math.max(...xs)-left+frames[0].width,Math.max(...ys)-top+frames[0].height);
 frames.forEach((f,i)=>out.getContext('2d').drawImage(f,xs[i]-left,ys[i]-top));
 return out;
}
async function timeline(url){
 const video=document.createElement('video');video.muted=true;video.preload='auto';
 const wait=evt=>new Promise((ok,fail)=>{
  const t=setTimeout(()=>fail(Error('Quá thời gian đọc video')),15000);
  video['on'+evt]=()=>{clearTimeout(t);ok()};video.onerror=()=>{clearTimeout(t);fail(Error('Video không hỗ trợ'))};
 });
 const loaded=wait('loadedmetadata');video.src=url;await loaded;
 if(!Number.isFinite(video.duration))throw Error('Không đọc được thời lượng');
 const scale=640/Math.max(video.videoWidth,video.videoHeight),w=Math.round(video.videoWidth*scale),h=Math.round(video.videoHeight*scale);
 const frames=[],c=canvas(w*3,h*3),ctx=c.getContext('2d');
 for(let i=0;i<9;i++){
  const seek=wait('seeked');video.currentTime=video.duration*(i+.5)/9;await seek;
  const x=i%3*w,y=Math.floor(i/3)*h;
  const frame=canvas(w,h);frame.getContext('2d').drawImage(video,0,0,w,h);frames.push(frame);ctx.drawImage(frame,x,y);ctx.fillStyle='#13342a';ctx.fillRect(x,y,108,36);
  ctx.fillStyle='white';ctx.font='20px sans-serif';ctx.fillText(video.currentTime.toFixed(1)+' s',x+6,y+24);
 }
 const map=mosaic(frames);
 return map?[map,"Ảnh ghép tương đối · Giả định bay thẳng, không GPS"]:[c,"Không đủ điểm khớp · Bảng 9 khung theo thời gian"];
}
async function processFile(file,video){
 if(file.size>(video?190:20)*1048576||!file.type.startsWith(video?'video/':'image/'))throw Error('Sai định dạng hoặc vượt dung lượng cho phép');
 const url=URL.createObjectURL(file);
 try{
  let c,regions=null,info='';
  if(!video)c=await picture(url);
  if(video?api.stitch:api.ai){
   const body=new FormData();
   body.append('file',video?file:await new Promise(ok=>c.toBlob(ok,'image/jpeg',.96)),video?'flight.mp4':'leaf.jpg');
   body.append('video',video?'1':'0');
   const response=await fetch('./api/scan',{method:'POST',body});
   if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||'Máy chủ xử lý thất bại');
   const result=await response.json();
   c=await picture(result.image);regions=result.regions;info=result.info;
  }else if(video){
   [c,info]=await timeline(url);
  }
  const original=c.toDataURL('image/jpeg',.9),summary=analyze(c,regions);
  const thumb=canvas(120,100);thumb.getContext('2d').drawImage(c,0,0,120,100);
  return {id:crypto.randomUUID(),name:file.name,time:Date.now(),video,info,summary,
    mode:regions?'YOLOv8-seg':'Quét màu',thumb:thumb.toDataURL('image/jpeg'),
    original,mask:c.toDataURL('image/jpeg',.9),regions};
 }finally{URL.revokeObjectURL(url)}
}
function transact(store,op,key,value){
 return new Promise((ok,fail)=>{
  const tx=db.transaction(store,op==='get'||op==='getAll'?'readonly':'readwrite');
  const req=tx.objectStore(store)[op](key,value);
  tx.oncomplete=()=>ok(req.result);tx.onabort=()=>fail(tx.error);
 });
}
const memory=new Map();
const storage=new Promise(resolve=>{
 try{
  const req=indexedDB.open('cocoleaf-v1',1);
  req.onupgradeneeded=()=>{for(const name of ['meta','files'])req.result.createObjectStore(name)};
  req.onerror=()=>resolve();
  req.onsuccess=async()=>{
   db=req.result;
   try{records=(await transact('meta','getAll')).sort((a,b)=>b.time-a.time)}catch{db=null}
   resolve();list();
  };
 }catch{resolve()}
});
async function run(files){
 if(busy||!files.length)return;
 const video=page===1;busy=true;
 for(const id of ['pick','photo'])$(id).disabled=true;
 const errors=[];let last,temporary=false;
 if(video)files=files.slice(0,1);
 try{
  await Promise.all([ready,storage]);
  for(const [i,file] of files.entries()){
   $('msg').textContent='Đang xử lý '+(i+1)+'/'+files.length+' · '+file.name;
   try{
    const {mask,original,regions,...meta}=await processFile(file,video);
    const data={mask,original,regions};
    try{
     const tx=db.transaction(['files','meta'],'readwrite');
     tx.objectStore('files').put(data,meta.id);tx.objectStore('meta').put(meta,meta.id);
     await new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=fail});
    }catch{memory.set(meta.id,data);temporary=true}
    records.unshift(meta);last=meta;list();
   }catch(err){errors.push(file.name+' — '+err.message)}
  }
  $('msg').textContent=[temporary?'Không đủ bộ nhớ hoặc bị chặn lưu. Một số báo cáo chỉ có trong phiên này.':'',...errors].filter(Boolean).join(' • ');
  if(last&&files.length===1&&page===(video?1:0))await view(last);
 }finally{busy=false;for(const id of ['pick','photo'])$(id).disabled=false}
}
const date=r=>new Date(r.time).toLocaleString('vi-VN');
function filtered(){
 return page===2?records.filter(r=>(r.name+' '+r.summary+' '+r.mode).toLowerCase().includes(document.querySelector('#filter input').value.toLowerCase())):records.filter(r=>r.video===(page===1)).slice(0,4);
}
function list(){
 const rows=$('rows');rows.replaceChildren();
 const items=filtered();$('csv').disabled=!items.length;
 if(!items.length)rows.innerHTML='<div class="muted">Chưa có báo cáo phù hợp.</div>';
 for(const r of items){
  const b=document.createElement('button');b.className='item';
  b.innerHTML='<img alt=""><div><strong></strong><span></span></div>'+icon('arrow');
  b.querySelector('img').src=r.thumb;b.querySelector('strong').textContent=r.name;
  b.querySelector('span').textContent=date(r)+' · '+r.mode+' · '+r.summary.slice(0,95);
  b.onclick=()=>view(r);rows.append(b);
 }
}
function download(name,url){
 const link=document.createElement('a');link.href=url;link.download=name;link.click();
}
async function view(r){
 const data=memory.get(r.id)||await transact('files','get',r.id);
 show('<h2></h2><p class="muted"></p><div class="viewer"><img alt="Ảnh phân tích"></div><b></b><p id="note"></p><div class="tools"><button id="toggle">Ảnh gốc</button><button id="zoom">Phóng to</button><button id="save">Tải ảnh</button><button id="print">In / PDF</button><button id="remove">Xóa</button></div>');
 const el=$('detail'),img=el.querySelector('img');img.src=data.mask;
 el.querySelector('h2').textContent=r.name;
 el.querySelector('p').textContent=[date(r),r.mode,r.info].filter(Boolean).join(' · ');
 el.querySelector('b').textContent=r.summary;
 $('note').textContent=data.regions?'Phần trăm là độ tin cậy của từng vùng. Cần kiểm tra tại vườn.':'Màu hồng chỉ đánh dấu điểm ảnh theo màu, có thể bao gồm nền và bóng sáng. Chưa chạy YOLOv8.';
 let overlay=true,large=false;
 $('toggle').onclick=()=>{overlay=!overlay;img.src=overlay?data.mask:data.original;$('toggle').textContent=overlay?'Ảnh gốc':'Vùng đánh dấu'};
 $('zoom').onclick=()=>{large=!large;img.style.width=large?'240%':'100%';$('zoom').textContent=large?'Thu nhỏ':'Phóng to'};
 $('save').onclick=()=>download('Cocoleaf-'+r.time+'.jpg',img.src);
 $('print').onclick=()=>window.print();
 $('remove').onclick=async()=>{
  if(!confirm('Xóa báo cáo và ảnh này?'))return;
  if(!memory.delete(r.id)){
   for(const store of ['meta','files'])await transact(store,'delete',r.id);
  }
  records=records.filter(x=>x.id!==r.id);list();$('close').click();
 };
}
document.querySelector('#filter input').oninput=list;
$('csv').onclick=()=>{
 const quote=s=>'"'+String(s).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
 const rows=[['Tệp','Thời gian','Phương pháp','Kết quả','Ghi chú'],...filtered().map(r=>[r.name,date(r),r.mode,r.summary,r.info])];
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 download('Cocoleaf.csv',url);setTimeout(()=>URL.revokeObjectURL(url),5000);
};
route();
