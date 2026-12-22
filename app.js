/* أمثال القرآن والسنة — تطبيق القراءة والمشاركة */
(function(){
'use strict';
var D = window.DATA, ALL = D.quran.concat(D.sunna), BY = {};
ALL.forEach(function(it){ BY[it.id] = it; });
var BASE = 'https://kmasskmass-svg.github.io/amthal/';
var BOOK = {
  quran:{name:'أمثال القرآن الكريم', pdf:'books/amthal-quran.pdf', cover:'img/cover-quran.jpg', count:D.quran.length, unit:'مثلًا قرآنيًّا', rel:'من السنة'},
  sunna:{name:'أمثال السنة النبوية', pdf:'books/amthal-sunna.pdf', cover:'img/cover-sunna.jpg', count:D.sunna.length, unit:'مثلًا نبويًّا', rel:'من القرآن'}
};
var RECITERS = [['ar.alafasy','مشاري العفاسي'],['ar.husary','محمود خليل الحصري'],['ar.minshawi','محمد صديق المنشاوي'],['ar.abdulbasitmurattal','عبد الباسط عبد الصمد'],['ar.mahermuaiqly','ماهر المعيقلي'],['ar.abdurrahmaansudais','عبد الرحمن السديس'],['ar.saoodshuraym','سعود الشريم'],['ar.hudhaify','علي الحذيفي'],['ar.muhammadayyoub','محمد أيوب'],['ar.ahmedajamy','أحمد العجمي']];
var AN = '٠١٢٣٤٥٦٧٨٩';
function ar(n){ return String(n).replace(/\d/g,function(d){return AN[d];}); }
function $(s,r){ return (r||document).querySelector(s); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function stripRef(t){ return t.replace(/\s*\[[^\]]+\]\.?\s*$/,''); }
function toast(m){ var t=$('#toast'); t.textContent=m; t.classList.add('on'); setTimeout(function(){t.classList.remove('on');},2200); }
function reciter(){ return localStorage.getItem('reciter') || 'ar.alafasy'; }
try{ localStorage.getItem('x'); }catch(e){ window.localStorage = {getItem:function(){return null;},setItem:function(){}}; }
function mUrl(it){ return BASE + 'm/' + it.id + '.html'; }
function benText(b){ var t=(b.label? b.label+': ':'')+(b.text||''); if(b.sub&&b.sub.length) t=(t+' '+b.sub.join(' ')).replace(/:\s+/,': '); return t.trim(); }
function shareText(it){ return '«'+it.title+'» — من كتاب '+BOOK[it.book].name+'\n'+mUrl(it); }
function wa(text){ return 'https://wa.me/?text='+encodeURIComponent(text); }
function copy(t){ (navigator.clipboard? navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('نُسخ');},function(){ prompt('انسخ النص:',t); }); }
async function shareFile(blob,name,text){
  var f = new File([blob],name,{type:blob.type});
  if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],text:text||''}); return; }catch(e){ if(e.name==='AbortError') return; } }
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove();
  toast('حُفظ الملف، ثم ارفعه إلى حالة واتساب');
}
function ayahRanges(it){ return it.book==='quran'? it.refs : it.relRefs; }

/* ---------------- views ---------------- */
function setNav(k){ document.querySelectorAll('.nav a').forEach(function(a){ a.classList.toggle('on', a.dataset.k===k); }); }
function home(){
  setNav('home');
  var h='<section class="hero"><div class="orn">۞ ۞ ۞</div><h1>أمثال <span>القرآن الكريم</span> والسنة النبوية</h1>'+
  '<p>كتابان في الأمثال المصرّحة: الأول في أمثال القرآن الكريم مع نصوص أئمة التفسير، والثاني في أمثال الصحيحين مع نصوص شرّاح الحديث، من المتقدمين إلى المعاصرين.</p>'+
  '<div class="verse">﴿وَتِلْكَ الْأَمْثَالُ نَضْرِبُهَا لِلنَّاسِ وَمَا يَعْقِلُهَا إِلَّا الْعَالِمُونَ﴾ <span class="ref">[العنكبوت: ٤٣]</span></div>'+
  '<p class="note">إعداد: كليب بن أحمد بن ضيف الله الزهراني</p></section><div class="books">';
  ['quran','sunna'].forEach(function(b){ var B=BOOK[b];
    h+='<div class="book"><img src="'+B.cover+'" alt="'+B.name+'" onclick="location.hash=\'#/read/'+b+'/1\'"><div><h2>'+B.name+'</h2><div class="meta">'+ar(B.count)+' '+B.unit+'</div>'+
    '<div class="btns"><a class="btn" href="#/read/'+b+'/1">اقرأ الكتاب</a><a class="btn o" href="#/list/'+b+'">فهرس الأمثال</a><a class="btn o" href="'+B.pdf+'" download="'+B.name+'.pdf">تحميل PDF</a></div></div></div>';
  });
  h+='</div><div class="sec-t">مقطع تعريفي بالكتابين</div><div class="video-wrap"><video src="videos/intro.mp4" poster="img/intro.jpg" controls playsinline preload="none"></video></div>'+
  '<div class="btns" style="justify-content:center"><button class="btn wa" id="shareIntro">شارك المقطع</button><a class="btn o" href="videos/intro.mp4" download="أمثال القرآن والسنة.mp4">تحميل المقطع</a></div>'+
  '<div class="sec-t">مثل اليوم</div>';
  var it=ALL[Math.floor(Date.now()/864e5)%ALL.length];
  h+='<a class="item" href="#/m/'+it.id+'"><small>'+BOOK[it.book].name+' · '+esc(it.bab)+'</small><b>'+esc(it.title)+'</b><div class="note">'+esc(it.keyBenefit||'')+'</div></a>';
  $('#app').innerHTML=h;
  $('#shareIntro').onclick=function(){ fetch('videos/intro.mp4').then(function(r){return r.blob();}).then(function(b){ shareFile(b,'amthal-intro.mp4','أمثال القرآن الكريم والسنة النبوية\n'+BASE); }); };
}
function list(book){
  setNav(book);
  var B=BOOK[book], items=D[book];
  var h='<div class="hero" style="padding:6px 0"><h1 style="font-size:34px">'+B.name+'</h1></div>'+
  '<input class="search" id="q" placeholder="ابحث في الأمثال والفوائد…"><div class="tabs"><span class="tab'+(book==='quran'?' on':'')+'" data-b="quran">أمثال القرآن</span><span class="tab'+(book==='sunna'?' on':'')+'" data-b="sunna">أمثال السنة</span></div><div id="res"></div>';
  $('#app').innerHTML=h;
  document.querySelectorAll('.tab').forEach(function(t){ t.onclick=function(){ location.hash='#/list/'+t.dataset.b; }; });
  function draw(q){
    var out='', last=null, nq=q.trim();
    items.forEach(function(it){
      if(nq){ var hay=(it.title+' '+it.text+' '+it.bab+' '+it.benefits.map(benText).join(' ')); if(hay.indexOf(nq)<0) return; }
      if(it.bab!==last){ if(last!==null) out+='</div>'; out+='<div class="bab">'+esc(it.babName)+': '+esc(it.bab)+'</div><div class="list">'; last=it.bab; }
      out+='<a class="item" href="#/m/'+it.id+'"><small>الصفحة '+ar(it.page)+'</small><b>'+esc(it.title)+'</b></a>';
    });
    $('#res').innerHTML= out? out+'</div>' : '<p class="note">لا نتائج.</p>';
  }
  $('#q').oninput=function(){ draw(this.value); }; draw('');
}
function reciterSelect(id){
  return '<select id="'+id+'">'+RECITERS.map(function(r){ return '<option value="'+r[0]+'"'+(r[0]===reciter()?' selected':'')+'>'+r[1]+'</option>'; }).join('')+'</select>';
}
function mathal(id){
  var it=BY[id]; if(!it){ home(); return; } setNav(it.book);
  var B=BOOK[it.book], rg=ayahRanges(it);
  var main = it.book==='quran'
    ? '<div class="qtext">'+esc(stripRef(it.text))+'</div><div class="ref">'+esc(rg.map(function(r){return r.label;}).join(' '))+'</div>'
    : '<div class="htext">'+esc(it.text)+'</div>';
  var rel = it.related.length ? '<div class="card"><div class="sec-t" style="margin-top:0">'+B.rel+'</div>'+it.related.map(function(p){ return '<div class="'+(it.book==='sunna'?'qtext':'htext')+'">'+esc(p)+'</div>'; }).join('')+'</div>' : '';
  var aud = rg.length ? '<div class="audio">🎧 استمع إلى '+(it.book==='quran'?'الآية':'آية «من القرآن»')+' بصوت: '+reciterSelect('rec')+'<button class="btn sm" id="play">تشغيل</button>'+
    '<a class="btn sm o" target="_blank" rel="noopener" href="https://quran.com/'+rg[0].s+'/'+rg[0].from+(rg[0].to>rg[0].from?'-'+rg[0].to:'')+'">في موقع quran.com</a></div>' : '';
  var secs=[]; it.benefits.forEach(function(b){ var s=b.sec||'فوائد'; if(secs.indexOf(s)<0) secs.push(s); });
  var h='<div class="crumb"><a href="#/list/'+it.book+'">'+B.name+'</a> › '+esc(it.babName)+': '+esc(it.bab)+'</div>'+
  '<h1 class="m-title">'+esc(it.title)+'</h1>'+
  '<div class="card">'+main+aud+'<div class="btns"><a class="btn" href="#/read/'+it.book+'/'+it.page+'">اقرأه في الكتاب (ص '+ar(it.page)+')</a>'+
  '<a class="btn wa" target="_blank" href="'+wa(shareText(it))+'">شارك عبر واتساب</a><button class="btn o" id="cp">نسخ الرابط</button></div></div>'+
  rel+
  '<div class="card"><div class="sec-t" style="margin-top:0">مقطع المثل وبطاقته</div><div class="studio" style="grid-template-columns:1fr 1fr"><div class="video-wrap"><video src="videos/'+it.id+'.mp4" poster="cards/'+it.id+'.jpg" controls playsinline preload="none"></video></div>'+
  '<div><p class="note">مقطع جاهز (أقل من ٣٠ ثانية) يصلح لحالة واتساب، وبطاقة صورة بالمقاس نفسه.</p><div class="btns" style="flex-direction:column;align-items:flex-start">'+
  '<button class="btn wa" id="shv">شارك المقطع</button><button class="btn g" id="shc">شارك البطاقة</button><a class="btn" href="#/studio/'+it.id+'">اصنع مقطعك بصوتك</a></div>'+
  '<p class="note">قال فيه: '+esc(it.commentators.join('، '))+'.</p></div></div></div>'+
  '<div class="sec-t">الفوائد ('+ar(it.benefits.length)+')</div><div class="filters">'+['الكل'].concat(secs).map(function(s,i){return '<span class="chip'+(i?'':' on')+'" data-s="'+esc(s)+'">'+esc(s)+'</span>';}).join('')+'</div><div class="bens" id="bens"></div>';
  $('#app').innerHTML=h;
  function drawB(f){
    $('#bens').innerHTML=it.benefits.map(function(b,i){ if(f&&f!=='الكل'&&(b.sec||'فوائد')!==f) return '';
      return '<div class="ben"><div class="s">'+esc(b.sec||'فوائد')+'</div><div>'+(b.label?'<span class="l">'+esc(b.label)+':</span> ':'')+esc(b.text)+'</div>'+
      (b.sub&&b.sub.length?'<div>'+b.sub.map(esc).join('<br>')+'</div>':'')+
      '<div class="act"><a class="btn sm wa" target="_blank" href="'+wa('«'+benText(b)+'»\n— من فوائد «'+it.title+'»، كتاب '+B.name+'\n'+mUrl(it))+'">واتساب</a><button class="btn sm o" data-cp="'+i+'">نسخ</button><button class="btn sm g" data-img="'+i+'">بطاقة</button><a class="btn sm o" href="#/studio/'+it.id+'/'+i+'">مقطع</a></div></div>';
    }).join('');
  }
  drawB('الكل');
  document.querySelectorAll('.chip').forEach(function(c){ c.onclick=function(){ document.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');}); c.classList.add('on'); drawB(c.dataset.s); }; });
  $('#bens').onclick=function(e){ var t=e.target;
    if(t.dataset.cp){ var b=it.benefits[+t.dataset.cp]; copy('«'+benText(b)+'»\n— من فوائد «'+it.title+'»، كتاب '+B.name+'\n'+mUrl(it)); }
    if(t.dataset.img){ var b2=it.benefits[+t.dataset.img]; var cv=document.createElement('canvas'); cv.width=1080; cv.height=1920; Slides.draw(cv.getContext('2d'),1080,1920,{book:it.book,top:'فائدة من «'+it.title+'»',body:benText(b2),color:'#1D4A63'}); cv.toBlob(function(bl){ shareFile(bl,'faida-'+it.id+'.jpg',mUrl(it)); },'image/jpeg',.9); }
  };
  $('#cp').onclick=function(){ copy(shareText(it)); };
  $('#shv').onclick=function(){ fetch('videos/'+it.id+'.mp4').then(function(r){return r.blob();}).then(function(b){ shareFile(b,'mathal-'+it.id+'.mp4',shareText(it)); }); };
  $('#shc').onclick=function(){ fetch('cards/'+it.id+'.jpg').then(function(r){return r.blob();}).then(function(b){ shareFile(b,'mathal-'+it.id+'.jpg',shareText(it)); }); };
  if(rg.length){ var player=new Audio(), q=[];
    $('#rec').onchange=function(){ localStorage.setItem('reciter',this.value); };
    $('#play').onclick=async function(){ var btn=this; if(!player.paused){ player.pause(); q=[]; btn.textContent='تشغيل'; return; }
      btn.textContent='…'; try{ q=await Audio2.urls(rg,$('#rec').value); }catch(e){ toast('تعذّر جلب التلاوة'); btn.textContent='تشغيل'; return; }
      var next=function(){ if(!q.length){ btn.textContent='تشغيل'; return; } player.src=q.shift(); player.play(); btn.textContent='إيقاف'; };
      player.onended=next; next(); };
  }
  window.scrollTo(0,0);
}

/* ---------------- audio (alquran.cloud) ---------------- */
var Audio2={
  urls: async function(ranges,ed){ var out=[];
    for(var r of ranges){ for(var a=r.from;a<=r.to;a++){ var j=await (await fetch('https://api.alquran.cloud/v1/ayah/'+r.s+':'+a+'/'+ed)).json(); out.push(j.data.audio); } }
    return out; },
  buffer: async function(ctx,ranges,ed){ var urls=await Audio2.urls(ranges,ed), bufs=[];
    for(var u of urls){ var ab=await (await fetch(u,{mode:'cors'})).arrayBuffer(); bufs.push(await ctx.decodeAudioData(ab)); }
    var len=bufs.reduce(function(s,b){return s+b.length;},0), sr=bufs[0].sampleRate, out=ctx.createBuffer(1,len,sr), o=0;
    bufs.forEach(function(b){ out.getChannelData(0).set(b.getChannelData(0),o); o+=b.length; }); return out; }
};

/* ---------------- slide drawing (canvas) ---------------- */
var Slides={
  wrap:function(ctx,t,w){ var L=[]; t.split('\n').forEach(function(p){ var cur=''; p.split(/\s+/).forEach(function(wd){ if(!wd) return; var x=cur?cur+' '+wd:wd; if(ctx.measureText(x).width<=w||!cur) cur=x; else { L.push(cur); cur=wd; } }); if(cur) L.push(cur); }); return L; },
  fit:function(ctx,t,w,h,max,min,bold,lh){ for(var sz=max; sz>=min; sz-=2){ ctx.font=(bold?'700 ':'')+sz+'px Amiri'; var L=Slides.wrap(ctx,t,w); if(L.length*sz*lh<=h) return {L:L,sz:sz}; } return {L:L,sz:min}; },
  draw:function(ctx,W,H,o){ var s=W/1080, cx=W/2;
    ctx.fillStyle='#FBF7EF'; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#1D4A63'; ctx.lineWidth=5*s; var m=28*s; ctx.strokeRect(m,m,W-2*m,H-2*m);
    ctx.strokeStyle='#B08D57'; ctx.lineWidth=2*s; m+=12*s; ctx.strokeRect(m,m,W-2*m,H-2*m);
    ctx.direction='rtl'; ctx.textAlign='center'; ctx.textBaseline='top';
    var y=110*s; ctx.fillStyle='#B08D57'; ctx.font='700 '+(40*s)+'px Amiri'; ctx.fillText(BOOK[o.book].name,cx,y);
    y+=95*s; ctx.lineWidth=3*s; [-1,0,1].forEach(function(k){ ctx.beginPath(); ctx.arc(cx+k*34*s,y,7*s,0,7); ctx.stroke(); }); y+=50*s;
    if(o.top){ var T=Slides.fit(ctx,o.top,W-200*s,260*s,64*s,40*s,true,1.6); ctx.fillStyle='#1D4A63'; ctx.font='700 '+T.sz+'px Amiri'; T.L.forEach(function(l){ ctx.fillText(l,cx,y); y+=T.sz*1.6; }); y+=30*s; }
    var ah=H-y-260*s, B=Slides.fit(ctx,o.body||'',W-200*s,ah,(o.max||58)*s,30*s,false,1.85), th=B.L.length*B.sz*1.85, yy=y+Math.max(0,(ah-th)/2);
    ctx.fillStyle=o.color||'#2a2a2a'; ctx.font=B.sz+'px Amiri'; B.L.forEach(function(l){ ctx.fillText(l,cx,yy); yy+=B.sz*1.85; });
    if(o.sub){ ctx.fillStyle='#B08D57'; ctx.font=(34*s)+'px Amiri'; ctx.fillText(o.sub,cx,H-230*s); }
    if(o.voice){ ctx.fillStyle='#0B5D3B'; ctx.font=(30*s)+'px Amiri'; ctx.fillText(o.voice,cx,H-185*s); }
    ctx.direction='ltr'; ctx.fillStyle='#1D4A63'; ctx.font=(30*s)+'px Amiri'; ctx.fillText('kmasskmass-svg.github.io/amthal',cx,H-140*s); ctx.direction='rtl';
  }
};

/* ---------------- studio ---------------- */
function studio(id,pre){
  var it=BY[id]; if(!it){ home(); return; } setNav('studio');
  var B=BOOK[it.book], rg=ayahRanges(it), voices={};
  var slides=[{k:'title',name:'عنوان المثل',on:true}];
  var main=stripRef(it.text), parts=Studio.split(main,300);
  parts.forEach(function(p,i){ slides.push({k:'main',name:(it.book==='quran'?'نص الآية':'نص الحديث')+(parts.length>1?' ('+ar(i+1)+')':''),body:p,on:true,ayah:it.book==='quran'&&i===0}); });
  if(it.related.length){ var rt=stripRef(it.related[0].replace(/^قال الله تعالى:\s*/,'')); Studio.split(rt,300).forEach(function(p,i){ slides.push({k:'rel',name:B.rel+(i?' ('+ar(i+1)+')':''),body:p,on:it.book==='sunna',ayah:it.book==='sunna'&&i===0}); }); }
  it.benefits.forEach(function(b,i){ slides.push({k:'ben',name:benText(b).slice(0,80)+'…',body:benText(b),on:(pre!=null? +pre===i : benText(b)===it.keyBenefit),bi:i}); });
  slides.push({k:'end',name:'خاتمة ورابط الكتاب',on:true});
  var h='<div class="crumb"><a href="#/m/'+it.id+'">'+esc(it.title)+'</a> › صانع المقاطع</div><h1 class="m-title">اصنع مقطعًا لحالة واتساب</h1>'+
  '<div class="studio"><div><div class="card"><b>١) اختر الشرائح</b><p class="note">يُقسَّم المقطع تلقائيًّا إلى أجزاء لا يزيد كل منها على ٣٠ ثانية. ويمكنك أن تسجل بصوتك قراءة أي شريحة.</p><div id="sl"></div></div>'+
  (rg.length?'<div class="card"><b>٢) تلاوة الآية</b><div class="row"><label class="ck"><input type="checkbox" id="useAyah" checked> أدرج تلاوة الآية في شريحتها</label></div><div class="row">القارئ: '+reciterSelect('srec')+'</div><p class="note">إن لم تُدرج التلاوة بقي المقطع بلا صوت في شريحة الآية.</p></div>':'')+
  '<div class="card"><b>'+(rg.length?'٣':'٢')+') أنشئ المقطع</b><div class="row"><button class="btn" id="gen">إنشاء المقاطع</button><span class="note" id="gst"></span></div><div id="segs"></div></div></div>'+
  '<div class="preview"><canvas id="pv" width="720" height="1280"></canvas><p class="note" style="text-align:center">معاينة الشريحة</p></div></div>';
  $('#app').innerHTML=h;
  var pv=$('#pv'), pctx=pv.getContext('2d');
  function opt(sl){ if(sl.k==='title') return {book:it.book,body:it.title,sub:it.bab,color:'#1D4A63',max:80};
    if(sl.k==='main') return {book:it.book,top:it.title,body:sl.body,sub:it.book==='quran'&&rg[0]?rg[0].label:'',color:it.book==='quran'?'#0B5D3B':'#2a2a2a'};
    if(sl.k==='rel') return {book:it.book,top:B.rel,body:sl.body,sub:it.book==='sunna'&&rg[0]?rg[0].label:'',color:it.book==='sunna'?'#0B5D3B':'#2a2a2a'};
    if(sl.k==='ben') return {book:it.book,top:'فائدة',body:sl.body,color:'#1D4A63',voice:voices[slides.indexOf(sl)]?'بصوت المشارك':''};
    return {book:it.book,body:'اقرأ المثل كاملًا مع أقوال أهل العلم في كتاب «'+B.name+'»',color:'#1D4A63',max:54}; }
  function preview(i){ Slides.draw(pctx,720,1280,opt(slides[i])); }
  function drawList(){
    $('#sl').innerHTML=slides.map(function(sl,i){ return '<div class="seg"><label class="ck" style="flex:1"><input type="checkbox" data-i="'+i+'"'+(sl.on?' checked':'')+'> <span>'+esc(sl.name)+'</span></label>'+
      '<button class="btn sm o" data-pv="'+i+'">معاينة</button>'+(sl.k!=='end'&&sl.k!=='title'?'<button class="btn sm '+(voices[i]?'g':'o')+'" data-rec="'+i+'">'+(voices[i]?'🎙 أعد التسجيل':'🎙 سجّل صوتك')+'</button>':'')+'</div>'; }).join('');
  }
  drawList(); document.fonts.load('40px Amiri').then(function(){ preview(0); });
  var mr=null;
  $('#sl').onclick=async function(e){ var t=e.target;
    if(t.dataset.i!=null){ slides[+t.dataset.i].on=t.checked; }
    if(t.dataset.pv!=null) preview(+t.dataset.pv);
    if(t.dataset.rec!=null){ var i=+t.dataset.rec;
      if(mr&&mr.state==='recording'){ mr.stop(); return; }
      try{ var st=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(err){ toast('لم يُسمح بالميكروفون'); return; }
      var ch=[]; mr=new MediaRecorder(st); mr.ondataavailable=function(ev){ ch.push(ev.data); };
      mr.onstop=function(){ st.getTracks().forEach(function(x){x.stop();}); voices[i]=new Blob(ch,{type:mr.mimeType}); slides[i].on=true; drawList(); toast('سُجّل الصوت'); };
      mr.start(); t.textContent='⏹ إيقاف التسجيل'; preview(i); }
  };
  if(rg.length) $('#srec').onchange=function(){ localStorage.setItem('reciter',this.value); };
  $('#gen').onclick=async function(){
    var btn=this; btn.disabled=true; $('#segs').innerHTML=''; var st=$('#gst');
    try{ await Studio.run(it,slides.filter(function(s){return s.on;}),{opt:opt,voices:voices,idx:function(s){return slides.indexOf(s);},ayah:rg.length&&$('#useAyah').checked?{ranges:rg,ed:$('#srec').value}:null,status:function(m){st.textContent=m;},out:$('#segs')}); st.textContent='اكتمل. راجع كل جزء ثم اعتمده وشاركه.'; }
    catch(err){ console.error(err); st.textContent='تعذّر الإنشاء: '+(err.message||err); }
    btn.disabled=false;
  };
  window.scrollTo(0,0);
}
var Studio={
  split:function(t,n){ if(t.length<=n) return [t]; var out=[], rest=t; while(rest.length>n){ var cut=rest.slice(0,n), k=Math.max(cut.lastIndexOf('، '),cut.lastIndexOf('. '),cut.lastIndexOf(': ')); if(k<n*.5) k=cut.lastIndexOf(' '); out.push(rest.slice(0,k+1).trim()); rest=rest.slice(k+1).trim(); } if(rest) out.push(rest); return out; },
  mime:function(){ var c=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm']; for(var m of c) if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m)) return m; return ''; },
  run:async function(it,sel,o){
    if(!sel.length) throw new Error('اختر شريحة واحدة على الأقل');
    var mime=Studio.mime(); if(!mime) throw new Error('المتصفح لا يدعم تسجيل الفيديو');
    var AC=window.AudioContext||window.webkitAudioContext, actx=new AC();
    o.status('تجهيز الصوت…');
    var ayahBuf=null; if(o.ayah){ try{ ayahBuf=await Audio2.buffer(actx,o.ayah.ranges,o.ayah.ed); }catch(e){ toast('تعذّر جلب التلاوة، سيُنشأ المقطع بدونها'); } }
    var plan=[];
    for(var sl of sel){ var dur, audio=null, op=o.opt(sl), len=(op.body||'').length, vi=o.idx(sl);
      if(sl.k==='title') dur=3; else if(sl.k==='end') dur=3; else dur=Math.min(12,4+len/40);
      if(o.voices[vi]){ audio=await actx.decodeAudioData(await o.voices[vi].arrayBuffer()); dur=Math.max(dur,audio.duration+0.6); }
      else if(sl.ayah&&ayahBuf){ audio=ayahBuf; dur=Math.max(dur,ayahBuf.duration+0.6); }
      plan.push({op:op,dur:dur,audio:audio,end:sl.k==='end'}); }
    // split into ≤30s segments; a slide longer than 30s keeps its own segment (audio is never cut)
    var segs=[], cur=[], t=0; plan.forEach(function(p){ if(cur.length&&t+p.dur>29.5){ segs.push(cur); cur=[]; t=0; } cur.push(p); t+=p.dur; }); if(cur.length) segs.push(cur);
    if(segs.length>1){ var ls=segs[segs.length-1]; if(ls.length===1&&ls[0].end){ segs.pop(); } }
    var long=plan.filter(function(p){return p.dur>30;}).length;
    if(long) toast('بعض الشرائح أطول من ٣٠ ثانية بسبب طول الصوت، قسّم التسجيل أو التلاوة');
    var cv=document.createElement('canvas'); cv.width=720; cv.height=1280; var ctx=cv.getContext('2d');
    for(var si=0; si<segs.length; si++){
      o.status('تسجيل الجزء '+ar(si+1)+' من '+ar(segs.length)+'…');
      var blob=await Studio.record(cv,ctx,actx,segs[si],mime);
      Studio.addSeg(o.out,it,blob,si,segs.length,mime);
    }
  },
  record:function(cv,ctx,actx,seg,mime){ return new Promise(function(res){
    var dest=actx.createMediaStreamDestination(), vs=cv.captureStream(30);
    var osc=actx.createConstantSource? actx.createConstantSource():null; if(osc){ var g=actx.createGain(); g.gain.value=0; osc.connect(g).connect(dest); osc.start(); }
    var stream=new MediaStream(vs.getVideoTracks().concat(dest.stream.getAudioTracks()));
    var rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000}), ch=[];
    rec.ondataavailable=function(e){ if(e.data.size) ch.push(e.data); };
    rec.onstop=function(){ if(osc) osc.stop(); res(new Blob(ch,{type:mime.split(';')[0]})); };
    var total=seg.reduce(function(s,p){return s+p.dur;},0), starts=[], acc=0; seg.forEach(function(p){ starts.push(acc); acc+=p.dur; });
    var imgs=seg.map(function(p){ var c=document.createElement('canvas'); c.width=720; c.height=1280; Slides.draw(c.getContext('2d'),720,1280,p.op); return c; });
    actx.resume(); rec.start(200); var t0=performance.now(), a0=actx.currentTime+0.05;
    seg.forEach(function(p,i){ if(p.audio){ var s=actx.createBufferSource(); s.buffer=p.audio; s.connect(dest); s.start(a0+starts[i]+0.3); } });
    (function frame(){ var t=(performance.now()-t0)/1000; if(t>=total){ ctx.drawImage(imgs[imgs.length-1],0,0); setTimeout(function(){rec.stop();},150); return; }
      var i=0; while(i<starts.length-1&&t>=starts[i+1]) i++;
      ctx.globalAlpha=1; ctx.drawImage(imgs[i],0,0);
      var into=t-starts[i]; if(i>0&&into<0.4){ ctx.globalAlpha=1-into/0.4; ctx.drawImage(imgs[i-1],0,0); ctx.globalAlpha=1; }
      requestAnimationFrame(frame); })();
  }); },
  addSeg:function(out,it,blob,i,n,mime){
    var ext=mime.indexOf('mp4')>=0?'mp4':'webm', url=URL.createObjectURL(blob), d=document.createElement('div'); d.className='seg';
    d.innerHTML='<video src="'+url+'" controls playsinline></video><div style="flex:1"><b>الجزء '+ar(i+1)+' من '+ar(n)+'</b><div class="st">راجع المقطع قبل نشره.</div>'+
      (ext==='webm'?'<div class="note">صيغة هذا المتصفح WebM؛ إن لم يقبله واتساب فاستعمل Safari أو Chrome الحديث.</div>':'')+
      '<div class="btns"><button class="btn sm o ap">اعتماد</button><button class="btn sm wa sh" disabled>شارك في الحالة</button><button class="btn sm o dl" disabled>تحميل</button></div></div>';
    out.appendChild(d);
    var name='amthal-'+it.id+'-'+(i+1)+'.'+ext;
    $('.ap',d).onclick=function(){ this.textContent='✓ معتمد'; this.classList.add('g'); $('.sh',d).disabled=false; $('.dl',d).disabled=false; };
    $('.sh',d).onclick=function(){ shareFile(blob,name,'«'+it.title+'»\n'+mUrl(it)); };
    $('.dl',d).onclick=function(){ var a=document.createElement('a'); a.href=url; a.download=name; a.click(); };
  }
};

/* ---------------- PDF reader ---------------- */
var Reader={doc:null,book:null,page:1,scale:1,rendering:false};
function read(book,page){
  setNav('read'); var B=BOOK[book];
  $('#app').innerHTML='<div class="reader-bar"><b style="color:var(--navy)">'+B.name+'</b><button class="btn sm" id="nx">التالية ›</button><input id="pg" type="number" min="1"><span id="pc" class="note"></span><button class="btn sm" id="pr">‹ السابقة</button>'+
  '<button class="btn sm o" id="zi">＋</button><button class="btn sm o" id="zo">－</button><a class="btn sm o" href="#/list/'+book+'">الفهرس</a><a class="btn sm o" href="'+B.pdf+'" download="'+B.name+'.pdf">تحميل</a></div><div id="pages"><p class="note">جارٍ تحميل الكتاب…</p></div>';
  var go=function(){ Reader.page=Math.max(1,Math.min(Reader.doc.numPages,page|0||1)); renderPage(); };
  if(Reader.book===book&&Reader.doc) go();
  else { pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    pdfjsLib.getDocument(B.pdf).promise.then(function(doc){ Reader.doc=doc; Reader.book=book; go(); },function(){ $('#pages').innerHTML='<p>تعذّر عرض الكتاب هنا، <a href="'+B.pdf+'">افتحه مباشرة</a>.</p>'; }); }
  function nav(d){ var p=Reader.page+d; if(p<1||p>Reader.doc.numPages) return; location.hash='#/read/'+book+'/'+p; }
  $('#nx').onclick=function(){nav(1);}; $('#pr').onclick=function(){nav(-1);};
  $('#zi').onclick=function(){ Reader.scale*=1.2; renderPage(); }; $('#zo').onclick=function(){ Reader.scale/=1.2; renderPage(); };
  $('#pg').onchange=function(){ location.hash='#/read/'+book+'/'+this.value; };
  var sx=null; $('#pages').ontouchstart=function(e){ sx=e.touches[0].clientX; }; $('#pages').ontouchend=function(e){ if(sx==null) return; var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>70) nav(dx>0?1:-1); sx=null; };
  document.onkeydown=function(e){ if(!/^#\/read/.test(location.hash)) return; if(e.key==='ArrowLeft') nav(1); if(e.key==='ArrowRight') nav(-1); };
}
function renderPage(){
  var doc=Reader.doc, n=Reader.page; $('#pg').value=n; $('#pc').textContent='من '+ar(doc.numPages);
  doc.getPage(n).then(function(p){ var w=Math.min($('#pages').clientWidth||700,900), v0=p.getViewport({scale:1}), sc=w/v0.width*Reader.scale, dpr=window.devicePixelRatio||1, v=p.getViewport({scale:sc*dpr});
    var c=document.createElement('canvas'); c.width=v.width; c.height=v.height; c.style.width=(v.width/dpr)+'px';
    $('#pages').innerHTML=''; $('#pages').appendChild(c); p.render({canvasContext:c.getContext('2d'),viewport:v}); window.scrollTo(0,0); });
}

/* ---------------- router ---------------- */
function route(){
  var h=location.hash.replace(/^#\/?/,'').split('/');
  if(h[0]==='list') list(h[1]==='sunna'?'sunna':'quran');
  else if(h[0]==='m') mathal(h[1]);
  else if(h[0]==='studio') studio(h[1],h[2]);
  else if(h[0]==='read') read(h[1]==='sunna'?'sunna':'quran',+h[2]||1);
  else home();
}
window.addEventListener('hashchange',route); route();
})();
