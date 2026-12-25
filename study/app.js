'use strict';
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
const names=['Thiếu kali','Thiếu magiê','Đốm vàng','Bọ cánh cứng'];
const options=names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
$('case').innerHTML=options;
$('label').innerHTML=options+'<option value="-1">Chưa chắc chắn</option>';
const map=L.map('map',{zoomControl:false,zoomSnap:.1,scrollWheelZoom:false,minZoom:7,maxZoom:18,attributionControl:false});
L.control.zoom({position:'topright',zoomInTitle:'Phóng to',zoomOutTitle:'Thu nhỏ'}).addTo(map);
L.control.attribution({prefix:false}).addTo(map).addAttribution('CocoMap · Vietnam 3D Map · Leaflet');
const group=L.featureGroup().addTo(map), layers={}, colors=['#e6eed2','#cde8a9','#a2d784','#60ba7e','#299568','#0b654f'];
let ward='Xã Châu Hòa',pin,point,records=[],rows,request=0;
const key='cocoleaf-study-1';
try{records=JSON.parse(localStorage.getItem(key)||'[]')}catch{$('storage').textContent='Chỉ lưu trong phiên này.'}
function save(){
 try{localStorage.setItem(key,JSON.stringify(records))}catch{$('storage').textContent='Bộ nhớ không khả dụng. Xuất dữ liệu trước khi đóng trang.'}
 render();
}
function inside([x,y],ring){
 let ok=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j];
  if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok;
 }
 return ok;
}
function locate(p){return Object.keys(DB.wards).find(w=>DB.wards[w].some(r=>inside(p,r)))}
for(const name of Object.keys(DB.wards).sort((a,b)=>a.localeCompare(b,'vi'))){
 $('ward').add(new Option(name,name));
 layers[name]=L.polygon(DB.wards[name].map(poly=>[poly.map(([x,y])=>[y,x])]),{bubblingMouseEvents:false})
 .addTo(group).bindTooltip(()=>name+' · '+fmt(rows[name][5])+' ha',{sticky:true})
 .on('click',e=>setPoint([e.latlng.lng,e.latlng.lat],'Ghim bản đồ'));
}
for(const [p] of DB.tong_hop.slice().reverse())$('period').add(new Option(p,p));
function fit(){map.fitBounds(group.getBounds(),{padding:[15,40],animate:false})}
$('fit').onclick=fit;
new ResizeObserver(()=>{map.invalidateSize();fit()}).observe($('map'));
function representative(name){
 const center=layers[name].getCenter(), p=[center.lng,center.lat];
 if(locate(p)===name)return p;
 // For concave and multipart wards, use the longest interior horizontal interval.
 let best=0, result;
 for(const ring of DB.wards[name]){
  const ys=ring.map(v=>v[1]), low=Math.min(...ys), high=Math.max(...ys);
  for(let step=1;step<20;step++){
   const y=low+(high-low)*step/20, xs=[];
   ring.forEach(([x1,y1],i)=>{
    const [x2,y2]=ring[(i+1)%ring.length];
    if((y1>y)!=(y2>y))xs.push(x1+(x2-x1)*(y-y1)/(y2-y1));
   });
   xs.sort((a,b)=>a-b);
   for(let j=1;j<xs.length;j+=2){
    const width=xs[j]-xs[j-1], mid=[xs[j]-width/2,y];
    if(width>best&&locate(mid)===name){best=width;result=mid}
   }
  }
 }
 return result;
}
function choose(name){
 setPoint(representative(name),'Điểm đại diện',null,name);
}
function setPoint(p,source,accuracy=null,name=locate(p)){
 request++;
 if(!name){$('status').textContent='Ngoài lớp địa giới hoặc sát ranh. Điểm cũ được giữ nguyên.';return}
 ward=name;$('ward').value=name;
 point={coordinates:p,source,accuracy};
 const ll=[p[1],p[0]];
 if(pin)pin.remove();
 pin=L.circleMarker(ll,{radius:9,weight:4,color:'white',fillColor:'#f07932',fillOpacity:1}).addTo(map).bindTooltip(name+' · '+source);
 map.panInside(ll,{padding:[48,55]});
 $('coords').textContent=source+' · '+p[1].toFixed(5)+'° N, '+p[0].toFixed(5)+'° E'+(accuracy?' · ±'+Math.round(accuracy)+' m':'');
 $('status').textContent='Chạm bản đồ để đặt điểm vườn. GPS chỉ dùng khi bạn cấp quyền.';
 paint();render();
}
function paint(){
 drawArea();
 rows=Object.fromEntries(DB.dien_tich.filter(r=>r[0]===$('period').value).map(r=>[r[2],r]));
 const area=$('metric').selectedIndex, breaks=area?[1,250,750,1500,3000]:[1,10,25,50,70];
 for(const [name,l] of Object.entries(layers)){
  const n=rows[name][4+area];
  l.setStyle({fillColor:colors[breaks.filter(t=>n>=t).length],fillOpacity:.97,color:name===ward?'#ef7528':'#fff',weight:name===ward?2.7:.9});
 }
 layers[ward].bringToFront();pin.bringToFront();
 $('legend').innerHTML='0 '+colors.map((c,i)=>'<i title="'+(breaks[i-1]||0)+' đến dưới '+(breaks[i]||'∞')+'" style="background:'+c+'"></i>').join('')+' ≥ '+(area?'3.000 ha':'70%');
 $('stats').innerHTML='<div><small>Diện tích dừa</small><b>'+fmt(rows[ward][5])+' ha</b></div><div><small>Độ phủ</small><b>'+fmt(rows[ward][4])+'%</b></div>';
}
$('metric').onchange=paint;
$('period').onchange=()=>{paint();render()};
$('ward').onchange=()=>choose($('ward').value);
$('gps').onclick=()=>{
 const id=++request;
 $('status').textContent='Đang chờ GPS…';
 const fail=()=>{if(id===request)$('status').textContent='Không lấy được GPS. Hãy chọn điểm trên bản đồ.'};
 if(!navigator.geolocation)return fail();
 navigator.geolocation.getCurrentPosition(({coords:c})=>{if(id===request)setPoint([c.longitude,c.latitude],'GPS',c.accuracy)},fail,{timeout:12000,enableHighAccuracy:true});
};
$('ip').onclick=async()=>{
 if(!confirm('Cho phép ipapi.co dùng IP kết nối để gợi ý vùng mạng? Không lưu IP hoặc tự đặt vị trí vườn.'))return;
 const id=++request;
 $('status').textContent='Đang tra vùng mạng…';
 try{
  const data=await (await fetch('https://ipapi.co/json/',{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})).json();
  if(!data.region)throw Error();
  if(id===request)$('status').textContent='Vùng mạng gần đúng · '+data.region+'. Hãy tự chọn vườn trên bản đồ.';
 }catch{if(id===request)$('status').textContent='Không tra được IP. Hãy chọn xã hoặc dùng GPS.'}
};
// Dirichlet smoothing with four virtual observations per ward.
function predict(){
 const photo=[.42,.35,.15,.08], k=+$('case').value;
 [photo[0],photo[k]]=[photo[k],photo[0]];
 const counts=[1.6,1.2,.8,.4];
 for(const r of records)if(r.ward===ward&&r.review)counts[r.review.label]++;
 const sum=a=>a.reduce((x,y)=>x+y,0), g=counts.map(v=>v/sum(counts)),lambda=+$('weight').value;
 const q=photo.map((v,i)=>v*(4*g[i])**lambda);
 return {photo,g,lambda,prob:q.map(v=>v/sum(q))};
}
const pct=v=>fmt(+(100*v).toFixed(1))+'%';
function plot(){
 const {photo,lambda,prob}=predict();
 $('place').textContent=ward;
 $('lambda').textContent=fmt(lambda);
 $('bars').innerHTML=names.map((n,i)=>'<div>'+n+'<b>'+pct(photo[i])+' → '+pct(prob[i])+'</b><i style="width:'+photo[i]*100+'%"></i><i style="width:'+prob[i]*100+'%"></i></div>').join('');
 $('entropy').textContent='Độ bất định U = '+fmt(-prob.reduce((s,v)=>s+v*Math.log(v),0)/Math.log(4));
 $('context').textContent=ward+' · '+point.source+' · '+$('period').value+' · Ảnh mẫu nghi '+names[+$('case').value].toLowerCase()+'.';
}
$('weight').oninput=plot;
$('case').onchange=()=>{$('label').value=$('case').value;plot()};
function render(){
 drawReviews();
 plot();
 $('agree').checked=false;
 $('effect').textContent='';
 const history=$('history');
 history.replaceChildren();
 const add=(el,tag,txt)=>{const child=document.createElement(tag);child.textContent=txt;el.append(child);return child};
 const votes=['A','B'].map(v=>records.filter(r=>r.vote===v).length);
 const delta=Math.log((votes[1]+1)/(votes[0]+1));
 $('bt').textContent='A · '+votes[0]+' lượt, B · '+votes[1]+' lượt. P(B ≻ A) = '+pct(1/(1+Math.exp(-delta)))+'. Ước lượng Bradley-Terry với một phiếu giả mỗi bên. Lựa chọn chỉ đánh giá lời giải thích.';
 const approved=records.filter(r=>r.review).length;
 add(history,'p',records.length+' quan sát · '+approved+' đã duyệt thử · '+(records.length-approved)+' chờ duyệt');
 if(!records.length)add(history,'p','Khi lưu, bạn sẽ thấy mã quan sát, tọa độ, dự đoán gốc và nhãn người trồng. Thử duyệt bằng một nhãn khác để đo thay đổi.');
 for(const r of records){
  const box=add(history,'details','');
  add(box,'summary',r.ward+' · '+(r.review?'Đã duyệt thử':'Chờ duyệt'));
  box.open=r===records[0];
  add(box,'small',r.id+' · '+new Date(r.time).toLocaleString('vi-VN')+' · '+r.point.coordinates.map(v=>v.toFixed(5)).join(', '));
  add(box,'p','Ảnh · '+names[r.sample]+' / Người trồng · '+(names[r.label]||'Chưa rõ')+' / Lựa chọn · '+(r.vote||'Bỏ qua')+' / '+r.note);
  if(r.review)add(box,'p','Duyệt mô phỏng · '+names[r.review.label]+' · '+pct(r.review.before)+' → '+pct(r.review.after)+' cho ảnh kế tiếp cùng loại.');
  else{
   const select=add(box,'select','');select.innerHTML='<option value="">Chọn nhãn chuyên gia mô phỏng</option>'+options;select.setAttribute('aria-label','Nhãn duyệt thử');
   const btn=add(box,'button','Duyệt thử và tính lại');btn.className='primary';btn.disabled=true;
   select.onchange=()=>btn.disabled=select.value==='';
   btn.onclick=()=>{
    const idx=+select.value;
    setPoint(r.point.coordinates,r.point.source,r.point.accuracy,r.ward);
    $('case').value=r.sample;$('weight').value=r.prediction.lambda;
    const before=predict().prob[idx];
    r.review={label:idx,time:new Date().toISOString(),before};
    r.review.after=predict().prob[idx];
    save();
    $('effect').textContent=r.ward+' · '+names[idx]+' thay đổi từ '+pct(before)+' thành '+pct(r.review.after)+' cho mẫu tiếp theo. Đây là thay đổi xác suất, chưa đo độ chính xác.';
   };
  }
 }
 $('download').disabled=$('reset').disabled=!records.length;
}
$('review').onsubmit=e=>{
 e.preventDefault();
 records.unshift({id:crypto.randomUUID?.()||Date.now().toString(36),time:new Date().toISOString(),simulation:true,model:'geo-demo-v1',classes:names,ward,point,period:$('period').value,hectares:rows[ward][5],cover:rows[ward][4],sample:+$('case').value,prediction:predict(),label:+$('label').value,vote:$('vote').value,note:$('note').value});
 $('note').value=$('vote').value='';save();
 $('history').scrollTop=0;
 if(innerWidth<850)$('history').scrollIntoView({block:'center'});
};
$('download').onclick=()=>{
 const data={type:'FeatureCollection',features:records.map(r=>({type:'Feature',geometry:{type:'Point',coordinates:r.point.coordinates},properties:r}))};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/geo+json'}));a.download='Cocoleaf-demo.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
$('reset').onclick=()=>{if(confirm('Xóa toàn bộ quan sát thử trên trình duyệt này?')){records=[];save()}};
function nav(){
 const links=[...document.querySelectorAll('nav a')];
 const current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=150).pop()||links[0];
 for(const a of links)a.classList.toggle('active',a===current);
}
window.addEventListener('scroll',nav);
fit();choose(ward);nav();

function drawArea(){
 const annual=DB.dien_tich.filter(r=>r[2]===ward&&r[0].startsWith('Năm '));
 const maximum=Math.max(...annual.map(r=>r[5]));
 $('trendTitle').textContent='Diện tích dừa · '+ward;
 $('trend').innerHTML=annual.map(r=>'<div><span>'+r[0].slice(-4)+'</span><div class="track"><i style="width:'+(maximum?100*r[5]/maximum:0)+'%"></i></div><b>'+fmt(r[5])+' ha</b></div>').join('');
 const diff=annual.at(-1)[5]-annual[0][5];
 $('change').textContent='Từ 2023 đến 2026 · '+(diff>0?'+':'')+fmt(+diff.toFixed(2))+' ha. Thang từ 0 đến '+fmt(maximum)+' ha theo xã. Kỳ tháng 12 được tách riêng khỏi chuỗi năm.';
}
function drawReviews(){
 const local=records.filter(r=>r.ward===ward),n=local.filter(r=>r.review).length;
 $('progressChart').innerHTML='<b>'+ward+'</b>'+(local.length?
 '<div class="chartline"><span>Đã duyệt · '+n+'</span><span>Chờ duyệt · '+(local.length-n)+'</span></div><div class="track"><i style="width:'+100*n/local.length+'%"></i><i style="flex:1"></i></div>':
 '<small>Chưa có quan sát tại địa bàn này.</small>');
}

// Paired simulation results from research/experiment.py. These never affect the map or review log.
function drawScenario(){
 const scenario=$('scenario').selectedIndex;
 const values=[[.539,.500,.471],[.539,.613,.539],[.539,.724,.470]][scenario];
 const labels=['Tín hiệu ảnh giả lập','Ảnh + ngữ cảnh GIS','Tham chiếu lý tưởng'];
 $('comparison').innerHTML=values.map((v,i)=>'<div class="chartline">'+labels[i]+'<b>'+v.toFixed(3).replace('.',',')+'</b></div><div class="track '+(i===1?'':'neutral')+'"><i style="width:'+v*100+'%"></i></div>').join('')+
 '<strong>'+['Giảm 0,039 nat','Tăng 0,074 nat','Tăng 0,185 nat'][scenario]+' khi thêm GIS</strong>';
 $('interpretation').textContent=[
  'Trong mô phỏng này, ngữ cảnh bổ sung thông tin hữu ích cho tín hiệu ảnh.',
  'Khi nhãn độc lập với độ phủ, việc cộng thêm thông tin địa lý làm dự đoán kém chính xác hơn.',
  'Khi quan hệ đảo chiều, trọng số dương đẩy dự đoán sai hướng. Cần kiểm định lại trước khi áp dụng ở vùng mới.'
 ][scenario];
}
$('scenario').onchange=drawScenario;
drawScenario();
