// ═══════════════════════════════════════════════════════
//  CARLY CLIENT — فول أوتوماتيك
// ═══════════════════════════════════════════════════════
var selType=null,selCat=null,selPart=null;
var tipTimer=null,tipIdx=0,floatTimer=null;
var countdownTimer=null,pollTimer=null;
var orderData={};
var uploadedImageData=null;

function setProg(n){
  var nums=['١','٢','٣','٤','٥'];
  for(var i=1;i<=5;i++){
    var el=document.getElementById('ps'+i); if(!el)continue;
    el.className='ps'+(i<n?' done':i===n?' act':'');
    var nm=el.querySelector('.ps-num');
    if(i<n) nm.innerHTML='<i class="ti ti-check" style="font-size:.7rem"></i>';
    else nm.textContent=nums[i-1];
  }
}

function goStep(n){
  document.querySelectorAll('.step-block').forEach(function(b){b.classList.remove('show');});
  var t=document.getElementById('block'+n);
  if(t){
    t.classList.add('show');
    // سكرول للـ element مباشرة بعد ظهوره
    setTimeout(function(){
      t.scrollIntoView({behavior:'smooth', block:'start'});
      // fallback
      window.scrollTo(0,0);
    },100);
  }
  setProg(n);
  if(n===3){
    var cw=document.getElementById('chassisWrap');
    if(cw) cw.style.display=(selType==='used')?'none':'block';
    validateCar();
  }
}

function pickType(type,el){
  selType=type;
  document.querySelectorAll('.type-opt').forEach(function(c){c.classList.remove('on');});
  el.classList.add('on'); enableBtn('b1');
  addUserBubble({original:'جديد أصلي',commercial:'جديد تجاري',used:'مستعمل'}[type]);
  setTimeout(function(){addAgentBubble('ممتاز! اختر الآن القسم والقطعة 🔧');},700);
}

function pickCat(cat,el){
  selCat=cat; selPart=null;
  document.querySelectorAll('.cat-opt').forEach(function(c){c.classList.remove('on');});
  el.classList.add('on');
  ['partsWrap','customWrap','otherPartWrap'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none';});
  disableBtn('b2');
  var parts=PARTS_DATA[cat];
  if(parts&&parts.length){
    var icons=PART_ICONS[cat]||{},def=CAT_DEFAULT_ICON[cat]||'🔧';
    var grid=document.getElementById('partsGrid'); grid.innerHTML='';
    parts.forEach(function(p){
      var div=document.createElement('div');
      div.className='part-img-opt';
      div.innerHTML='<div class="part-img-thumb">'+(icons[p]||def)+'</div><div class="part-img-name">'+p+'</div>';
      div.addEventListener('click',(function(pp,ee){return function(){pickPart(pp,ee);};})(p,div));
      grid.appendChild(div);
    });
    document.getElementById('partsWrap').style.display='block';
  } else {
    document.getElementById('customWrap').style.display='block';
  }
}

function pickPart(part,el){
  document.querySelectorAll('.part-img-opt').forEach(function(b){b.classList.remove('on');});
  el.classList.add('on');
  if(part==='أخرى'){
    document.getElementById('otherPartWrap').style.display='block';
    document.getElementById('otherPart').value='';
    document.getElementById('otherPart').focus();
    selPart=null; disableBtn('b2');
  } else {
    var ow=document.getElementById('otherPartWrap'); if(ow)ow.style.display='none';
    selPart=part; enableBtn('b2');
  }
}
function onCustomPart(){var v=document.getElementById('customPart').value.trim();selPart=v.length>1?v:null;selPart?enableBtn('b2'):disableBtn('b2');}
function onOtherPart(){var v=document.getElementById('otherPart').value.trim();selPart=v.length>1?v:null;selPart?enableBtn('b2'):disableBtn('b2');}

function onBrandChange(){
  var brand=document.getElementById('brand').value;
  var ms=document.getElementById('carModel');
  var ow=document.getElementById('otherModelWrap');
  ms.innerHTML='<option value="">اختر الموديل</option>';
  ms.disabled=true; if(ow)ow.style.display='none'; disableBtn('b3');
  if(!brand)return;
  var models=(typeof CAR_MODELS!=='undefined'&&CAR_MODELS[brand])?CAR_MODELS[brand]:['أخرى'];
  models.forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m;ms.appendChild(o);});
  ms.disabled=false; validateCar();
}
function onModelChange(){
  var v=document.getElementById('carModel').value;
  var ow=document.getElementById('otherModelWrap');
  if(ow)ow.style.display=(v==='أخرى')?'block':'none';
  if(v==='أخرى'){var om=document.getElementById('otherModel');if(om){om.value='';om.focus();}}
  validateCar();
}
function validateCar(){
  var brand=document.getElementById('brand').value;
  var mr=document.getElementById('carModel').value;
  var yr=document.getElementById('carYear').value;
  var ch=document.getElementById('chassis')?document.getElementById('chassis').value.trim():'';
  var ow=document.getElementById('otherModelWrap');
  var om=document.getElementById('otherModel');
  var model=(mr==='أخرى')?(ow&&ow.style.display!=='none'&&om?om.value.trim():''):mr;
  var ok=brand!==''&&model.length>0&&yr!=='';
  if(selType!=='used')ok=ok&&ch.length>2; // رقم الشاسي 3 أحرف على الأقل
  ok?enableBtn('b3'):disableBtn('b3');
}

function handleImgUpload(e){
  var file=e.target.files[0]; if(!file)return;
  if(file.size>5*1024*1024){showToast('الصورة أكبر من 5MB','err');return;}
  var reader=new FileReader();
  reader.onload=function(ev){
    uploadedImageData=ev.target.result;
    document.getElementById('imgUploadBox').classList.add('has-img');
    document.getElementById('imgUploadContent').innerHTML='<img src="'+uploadedImageData+'" class="img-preview"><div style="font-size:.75rem;color:var(--success);margin-top:.4rem"><i class="ti ti-check"></i> تم رفع الصورة</div>';
  };
  reader.readAsDataURL(file);
}

function validateContact(){
  var n=document.getElementById('clientName').value.trim();
  var p=document.getElementById('clientPhone').value.trim();
  (n.length>1&&p.length>7)?enableBtn('b4'):disableBtn('b4');
}

// ═══════════════════════════════════════════════════════
//  SUBMIT
// ═══════════════════════════════════════════════════════
function submitRequest(){
  var brand=document.getElementById('brand').value;
  var mr=document.getElementById('carModel').value;
  var ow=document.getElementById('otherModelWrap');
  var om=document.getElementById('otherModel');
  var model=(mr==='أخرى'&&ow&&om)?om.value.trim():mr;
  var year=document.getElementById('carYear').value;
  var chassis=document.getElementById('chassis')?document.getElementById('chassis').value:'';
  var notes=document.getElementById('carNotes').value;
  var name=document.getElementById('clientName').value;
  var phone=document.getElementById('clientPhone').value;
  var emirate=document.getElementById('clientEmirate').value;

  orderData={
    id:'ORD-'+Date.now(),
    type:selType,cat:selCat,part:selPart,
    brand:brand,model:model,year:year,chassis:chassis,notes:notes,
    clientName:name,clientPhone:phone,clientEmirate:emirate,
    hasImage:!!uploadedImageData,
    createdAt:new Date().toISOString(),
    status:'pending',
    dealerPrices:{},
    dealerNotes:{},
    bestPrice:null,
    payMethod:null,
    chosenDealer:null
  };

  saveOrder(orderData);

  // إرسال واتساب لكل ديلر برابط التسعير
  DEALERS.forEach(function(dealer,idx){
    setTimeout(function(){sendDealerWA(dealer,orderData);},idx*1500);
  });

  addAgentBubble('تم إرسال طلبك للموردين! ✅\n\nجاري انتظار الأسعار... سيصلك عرض الأسعار فور ردهم 🚀');
  goStep(5);
  startWaiting();
}

function buildDealerPriceURL(orderId,dealerId){
  var base=window.location.origin+window.location.pathname.replace(/[^\/]*$/,'');
  return base+'price.html?order='+orderId+'&dealer='+dealerId;
}

function sendDealerWA(dealer,order){
  var priceURL=buildDealerPriceURL(order.id,dealer.id);
  var msg=
    '🔔 *طلب جديد — كارلي*\n\n'+
    '📋 رقم الطلب: *'+order.id+'*\n'+
    '━━━━━━━━━━━━━━━━\n'+
    '🔩 *القطعة:* '+order.part+'\n'+
    '📦 *النوع:* '+(TYPE_NAMES[order.type]||order.type)+'\n'+
    '🚗 *السيارة:* '+order.brand+' '+order.model+' '+order.year+'\n'+
    (order.chassis?'🔑 *الشاسي:* '+order.chassis+'\n':'')+
    (order.notes?'📝 *ملاحظات:* '+order.notes+'\n':'')+
    '━━━━━━━━━━━━━━━━\n'+
    '⏰ الوقت المتاح: *٩٠ ثانية*\n\n'+
    '💰 *أرسل سعرك — اضغط الرابط:*\n'+priceURL;
  var waNum='971'+dealer.phone.replace(/^0/,'').replace(/\s/g,'');
  window.open('https://wa.me/'+waNum+'?text='+encodeURIComponent(msg),'_blank');
}

// ═══════════════════════════════════════════════════════
//  WAITING
// ═══════════════════════════════════════════════════════
function startWaiting(){
  document.getElementById('waitingState').style.display='block';
  document.getElementById('pricesState').style.display='none';
  document.getElementById('timeoutState').style.display='none';
  startTips(); startFloating();

  var remaining=90;
  var arc=document.getElementById('timerArc');
  var numEl=document.getElementById('timerNum');
  var circ=283;
  if(arc)arc.style.strokeDashoffset='0';

  countdownTimer=setInterval(function(){
    remaining--;
    if(numEl)numEl.textContent=remaining;
    if(arc){
      arc.style.strokeDashoffset=circ*(1-remaining/90);
      arc.style.stroke=remaining>30?'var(--brand)':remaining>10?'var(--warning)':'var(--danger)';
    }
    if(remaining<=0){clearAll();checkPrices(true);}
  },1000);

  // polling كل 3 ثوانٍ
  pollTimer=setInterval(function(){
    var latest=getOrderById(orderData.id);
    if(!latest)return;
    var prices=latest.dealerPrices||{};
    var responded=Object.keys(prices).filter(function(k){return prices[k]>0;});
    // إنهاء فور استلام رد من الجميع أو إذا مضى وقت كافٍ
    if(responded.length>=DEALERS.length){
      clearAll();
      latest.status='priced';
      saveOrder(latest);
      orderData=latest;
      showPrices(latest.dealerPrices);
    }
  },3000);
}

function checkPrices(timeout){
  var latest=getOrderById(orderData.id);
  var prices=(latest&&latest.dealerPrices)||{};
  var responded=Object.keys(prices).filter(function(k){return prices[k]>0;});
  if(responded.length>0){
    orderData=latest;
    showPrices(prices);
  } else {
    if(timeout)showTimeout();
  }
}

function clearAll(){
  if(countdownTimer){clearInterval(countdownTimer);countdownTimer=null;}
  if(pollTimer){clearInterval(pollTimer);pollTimer=null;}
  stopTips(); stopFloating();
}

// ═══════════════════════════════════════════════════════
//  SHOW PRICES — مرتبة من الأقل للأعلى مع اسم الديلر
// ═══════════════════════════════════════════════════════
function showPrices(dealerPrices){
  document.getElementById('waitingState').style.display='none';
  document.getElementById('pricesState').style.display='block';

  // بناء قائمة الأسعار مع أسماء الديلرين
  var priceList=[];
  DEALERS.forEach(function(d){
    if(dealerPrices[d.id]&&dealerPrices[d.id]>0){
      priceList.push({id:d.id,name:d.name,price:dealerPrices[d.id]});
    }
  });

  // ترتيب من الأقل للأعلى
  priceList.sort(function(a,b){return a.price-b.price;});

  var html='';
  priceList.forEach(function(item,idx){
    var isBest=idx===0;
    html+=
      '<div class="price-offer'+(isBest?' best-offer':'')+'" onclick="selectDealer('+item.id+','+item.price+',\''+item.name+'\',this)">'+
        '<div class="offer-rank">'+
          (isBest?'<span class="best-badge">🏆 أفضل سعر</span>':'<span class="rank-num">'+(idx+1)+'</span>')+
        '</div>'+
        '<div class="offer-info">'+
          '<div class="offer-dealer">'+item.name+'</div>'+
          '<div class="offer-price">'+Number(item.price).toLocaleString('ar')+' <span>درهم</span></div>'+
        '</div>'+
        '<div class="offer-select"><i class="ti ti-circle" id="sel-'+item.id+'"></i></div>'+
      '</div>';
  });

  document.getElementById('pricesList').innerHTML=html;
  document.getElementById('priceSummary').innerHTML=
    '<div class="ps-part">'+selPart+'</div>'+
    '<div class="ps-car">'+orderData.brand+' '+orderData.model+' '+orderData.year+'</div>';

  addAgentBubble('🎉 وصلت الأسعار!\n\nاختر العرض المناسب لك 👇');
}

var chosenDealerId=null, chosenPrice=null, chosenDealerName=null;

function selectDealer(id,price,name,el){
  chosenDealerId=id; chosenPrice=price; chosenDealerName=name;
  document.querySelectorAll('.price-offer').forEach(function(o){o.classList.remove('selected');});
  el.classList.add('selected');
  document.querySelectorAll('[id^="sel-"]').forEach(function(i){i.className='ti ti-circle';});
  var selIco=document.getElementById('sel-'+id);
  if(selIco)selIco.className='ti ti-circle-check';
  document.getElementById('buySection').style.display='block';
  document.getElementById('buySection').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function selectPayMethod(method){
  document.querySelectorAll('.pay-opt').forEach(function(b){b.classList.remove('on');});
  var btn=document.getElementById('pay-'+method); if(btn)btn.classList.add('on');
  orderData.payMethod=method;
  document.getElementById('confirmPayBtn').style.display='flex';
}

function confirmPayment(){
  var method=orderData.payMethod; if(!method)return;
  if(!chosenDealerId){showToast('اختر عرضاً أولاً','err');return;}

  // تحديث الطلب
  var orders=getOrders();
  for(var i=0;i<orders.length;i++){
    if(orders[i].id===orderData.id){
      orders[i].payMethod=method;
      orders[i].chosenDealer=chosenDealerId;
      orders[i].chosenDealerName=chosenDealerName;
      orders[i].bestPrice=chosenPrice;
      orders[i].status='confirmed';
      orders[i].confirmedAt=new Date().toISOString();
      orderData=orders[i]; break;
    }
  }
  localStorage.setItem('carly_orders',JSON.stringify(orders));

  // إرسال إشعار للديلر الفائز
  var winner=DEALERS.find(function(d){return d.id===chosenDealerId;});
  if(winner) notifyWinnerDealer(winner,method);

  if(method==='online'){
    var u=PAY_LINK_BASE+'?order='+orderData.id+'&amount='+chosenPrice+'&name='+encodeURIComponent(orderData.clientName);
    window.open(u,'_blank');
    addAgentBubble('✅ تم تثبيت طلبك!\n\nتم فتح صفحة الدفع\nرقم طلبك: '+orderData.id+' 📦');
  } else {
    addAgentBubble('✅ تم تثبيت طلبك!\n\nكاش عند الاستلام 💵\nرقم طلبك: '+orderData.id+'\nسيتواصل معك فريق كارلي قريباً 📞');
  }

  document.getElementById('buySection').style.display='none';
  document.getElementById('confirmedSection').style.display='block';
  var cid=document.getElementById('confirmedOrderId'); if(cid)cid.textContent=orderData.id;
  var cdl=document.getElementById('confirmedDealer'); if(cdl)cdl.textContent=chosenDealerName;
  var cpr=document.getElementById('confirmedPrice'); if(cpr)cpr.textContent=Number(chosenPrice).toLocaleString('ar')+' درهم';

  var wf='مرحباً كارلي 👋\nطلبي رقم: '+orderData.id+'\nالقطعة: '+orderData.part+'\nالمبلغ: '+chosenPrice+' درهم\nالمورد: '+chosenDealerName;
  var wb=document.getElementById('waBtn'); if(wb)wb.href='https://wa.me/971'+CARLY_PHONE.replace(/^0/,'')+'?text='+encodeURIComponent(wf);
}

function notifyWinnerDealer(dealer,method){
  var msg=
    '🎉 *تم اختيار عرضك!*\n\n'+
    '📋 رقم الطلب: *'+orderData.id+'*\n'+
    '━━━━━━━━━━━━━━━━\n'+
    '👤 العميل: '+orderData.clientName+'\n'+
    '📞 الهاتف: '+orderData.clientPhone+'\n'+
    '🔩 القطعة: '+orderData.part+'\n'+
    '🚗 السيارة: '+orderData.brand+' '+orderData.model+' '+orderData.year+'\n'+
    '💰 السعر المتفق: *'+chosenPrice+' درهم*\n'+
    '💳 طريقة الدفع: '+(method==='online'?'أونلاين':'كاش عند الاستلام')+'\n'+
    '━━━━━━━━━━━━━━━━\n'+
    '✅ يرجى التواصل مع العميل لترتيب التسليم';
  var waNum='971'+dealer.phone.replace(/^0/,'').replace(/\s/g,'');
  window.open('https://wa.me/'+waNum+'?text='+encodeURIComponent(msg),'_blank');
}

function showTimeout(){
  document.getElementById('waitingState').style.display='none';
  document.getElementById('timeoutState').style.display='block';
  var t=encodeURIComponent('مرحباً كارلي\nطلب: '+selPart+'\nالسيارة: '+orderData.brand+' '+orderData.model+' '+orderData.year+'\nالعميل: '+orderData.clientName+'\nالهاتف: '+orderData.clientPhone);
  var b=document.getElementById('waTimeoutBtn'); if(b)b.href='https://wa.me/971'+CARLY_PHONE.replace(/^0/,'')+'?text='+t;
  addAgentBubble('انتهى وقت الانتظار ⏰\nسيتواصل معك فريق كارلي على '+CARLY_PHONE);
}

// ── FLOATING PARTS ──────────────────────────────────
var FE=['⚙️','🔧','🔩','🛞','🔋','💡','🪛','🔑','🛠️','⛽','🚗','💨','🔄','🌀','📡'];
function startFloating(){
  var c=document.getElementById('partsFloat'); if(!c)return;
  var i=0;
  floatTimer=setInterval(function(){
    var el=document.createElement('div');
    el.className='float-part';
    el.textContent=FE[i%FE.length];
    el.style.left=Math.random()*82+'%';
    el.style.animationDuration=(2+Math.random()*2.5)+'s';
    el.style.fontSize=(0.9+Math.random()*.9)+'rem';
    c.appendChild(el);
    setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},5000);
    i++;
  },450);
}
function stopFloating(){if(floatTimer){clearInterval(floatTimer);floatTimer=null;}}

function startTips(){
  var tips=TIPS_DATA[selCat]||['حافظ على الصيانة الدورية لسيارتك.'];
  tipIdx=0;
  var de=document.getElementById('tipDots');
  if(de){var h='';tips.forEach(function(_,i){h+='<div class="tdot'+(i===0?' a':'')+'"></div>';});de.innerHTML=h;}
  var tt=document.getElementById('tipText'); if(tt)tt.textContent=tips[0];
  tipTimer=setInterval(function(){
    tipIdx=(tipIdx+1)%tips.length;
    document.querySelectorAll('.tdot').forEach(function(d,i){i===tipIdx?d.classList.add('a'):d.classList.remove('a');});
    var tt2=document.getElementById('tipText'); if(tt2)tt2.textContent=tips[tipIdx];
  },3000);
}
function stopTips(){if(tipTimer){clearInterval(tipTimer);tipTimer=null;}}

function addAgentBubble(text){
  var box=document.getElementById('chatBox');
  var row=document.createElement('div');
  row.className='bubble-row agent';
  row.innerHTML='<div class="bav ag"><i class="ti ti-robot"></i></div><div class="bubble ag">'+text.replace(/\n/g,'<br>')+'<div class="btime">'+formatTime()+'</div></div>';
  box.appendChild(row);
  row.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function addUserBubble(text){
  var box=document.getElementById('chatBox');
  var row=document.createElement('div');
  row.className='bubble-row user';
  row.innerHTML='<div class="bav us"><i class="ti ti-user"></i></div><div class="bubble us">'+text+'<div class="btime">'+formatTime()+'</div></div>';
  box.appendChild(row);
}

function enableBtn(id){var b=document.getElementById(id);if(b){b.disabled=false;b.style.opacity='1';}}
function disableBtn(id){var b=document.getElementById(id);if(b){b.disabled=true;b.style.opacity='.4';}}
function showToast(msg,type){var t=document.getElementById('toast');t.textContent=msg;t.className='toast show '+(type||'');setTimeout(function(){t.className='toast';},3000);}

function startNew(){
  clearAll();
  selType=null;selCat=null;selPart=null;uploadedImageData=null;
  chosenDealerId=null;chosenPrice=null;chosenDealerName=null;
  document.querySelectorAll('.type-opt,.cat-opt,.part-img-opt').forEach(function(e){e.classList.remove('on');});
  ['brand','carYear','chassis','carNotes','clientName','clientPhone','customPart','otherPart','otherModel'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
  var ms=document.getElementById('carModel');if(ms){ms.innerHTML='<option value="">اختر الماركة أولاً</option>';ms.disabled=true;}
  var em=document.getElementById('clientEmirate');if(em)em.value='';
  ['partsWrap','customWrap','otherPartWrap','otherModelWrap'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none';});
  var ib=document.getElementById('imgUploadBox');if(ib)ib.classList.remove('has-img');
  var ic=document.getElementById('imgUploadContent');
  if(ic)ic.innerHTML='<i class="ti ti-photo-up" style="font-size:2rem;color:var(--muted2);display:block;margin-bottom:.5rem"></i><div style="font-size:.85rem;color:var(--muted)">انقر لرفع صورة القطعة</div>';
  document.getElementById('chatBox').innerHTML='';
  ['b1','b2','b3','b4'].forEach(function(b){disableBtn(b);});
  addAgentBubble('أهلاً بك مجدداً! 👋\nاختر نوع القطعة للبدء 👇');
  goStep(1);
}

document.addEventListener('DOMContentLoaded',function(){
  var yrSel=document.getElementById('carYear');
  if(yrSel){for(var y=2026;y>=1990;y--){var o=document.createElement('option');o.value=y;o.textContent=y;yrSel.appendChild(o);}}
  addAgentBubble('أهلاً بك في كارلي! 👋\n\nأجنتك الذكي لقطع الغيار. سأحصل لك على أفضل سعر من الموردين أوتوماتيك.\n\nاختر نوع القطعة للبدء 👇');
  setProg(1);
});
