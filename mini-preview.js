(() => {
  const $=id=>document.getElementById(id), root=$('miniPreview');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const val=id=>$(id)?.value?.trim()||'', radio=name=>document.querySelector(`input[name="${name}"]:checked`)?.value||'';
  let detailTab='mpDetails', sheet='', selection={packageId:null,mode:'',term:'',startDate:'',specValues:{}}, mediaKey='', detailKey='', galleryIndex=0, lastTrigger=null, scheduled=false;
  root.innerHTML=`<div class="mini-heading"><strong>小程序预览</strong><span><i></i>实时同步 <button id="closeMiniPreview" aria-label="关闭预览">×</button></span></div>
  <div class="mini-device"><div class="mini-status"><span>9:41</span><span aria-hidden="true">▰ ▰ ▰</span></div>
  <div class="mini-scroll" id="miniScroll" tabindex="0" aria-label="滚动查看商品预览">
    <section id="mpOverview"><div class="mini-gallery" id="miniGallery"></div><div class="mini-gallery-tools"><button id="miniPrevious" aria-label="上一张图片">‹</button><span id="miniGalleryCount">暂无图片</span><button id="miniNext" aria-label="下一张图片">›</button></div>
    <div class="mini-card mini-product"><div class="mini-price-banner"><span id="miniPrice">租金待填写</span><span id="miniPromotion"></span></div><div class="mini-product-copy"><h3 id="miniTitle"></h3><div id="miniSelling" class="mini-selling"></div><button class="mini-guarantee" id="miniGuarantee" data-sheet="guarantee" hidden><span>保障</span>请保留原装盒 <b>›</b></button><div class="mini-deposit" id="miniDeposit" hidden></div></div></div>
    <div class="mini-card"><button class="mini-row" data-sheet="shipping"><span>发货</span><div id="miniShipping"></div><b>›</b></button><button class="mini-row" data-sheet="sku"><span>选择</span><div id="miniSelection"></div><b>›</b></button><button class="mini-row" data-sheet="params"><span>参数</span><div id="miniParams"></div><b>›</b></button></div></section>
    <nav class="mini-tabs mini-detail-tabs" aria-label="商品详情板块"><button data-jump="mpDetails" class="active">商品详情</button><button data-jump="mpRental">租赁说明</button><button data-jump="mpAssurance">放心租</button></nav>
    <section id="mpDetails" class="mini-card mini-detail"><h3>商品详情页</h3><div id="miniDetails"></div><div id="miniAccessories"></div><div id="miniAddonService"></div></section>
    <section id="mpRental" class="mini-card mini-text"><h3>租赁说明</h3><div id="miniRentalCopy"><img src="assets/rental-guides/notice.png" alt="租用前须知"><img src="assets/rental-guides/condition.png" alt="成色评级标准"><img src="assets/rental-guides/service.png" alt="租赁服务说明"><img src="assets/rental-guides/privacy.png" alt="隐私保障服务说明"></div></section>
    <section id="mpAssurance" class="mini-card mini-text"><h3>放心租</h3><img src="assets/rental-guides/assurance.png" alt="放心租服务说明"></section>
  </div><div class="mini-footer"><button data-jump="mpOverview" aria-label="返回商品顶部">⌂<small>商品</small></button><button id="miniFavorite" aria-pressed="false">♡<small>收藏</small></button><button class="mini-rent" data-sheet="sku">立即租赁</button></div>
  <div class="mini-overlay" id="miniOverlay" hidden><section class="mini-sheet" role="dialog" aria-modal="false" aria-labelledby="miniSheetTitle"><div class="mini-rental-flow" id="miniRentalFlow" hidden><span>租赁流程</span><div>方案选择 › 押金减免 › 订单审核 › 首期支付 › 商品发货</div></div><header><h3 id="miniSheetTitle"></h3><button id="miniCloseSheet" aria-label="关闭弹层">×</button></header><div id="miniSheetBody" class="mini-sheet-body"></div><button class="mini-sheet-done" id="miniSheetDone">我知道了</button></section></div></div>`;
  $('closeMiniPreview').onclick=()=>{root.hidden=true;root.parentElement.classList.add('preview-closed');$('showMiniPreview').hidden=false;};
  $('showMiniPreview').onclick=()=>{root.hidden=false;root.parentElement.classList.remove('preview-closed');$('showMiniPreview').hidden=true;};
  function attributes(){return [...document.querySelectorAll('#attributeFields .attribute-field')].map(f=>{const select=f.querySelector('select');return {label:f.querySelector('label').childNodes[0].textContent.trim(),value:select?.value||f.querySelector('input[type=text]')?.value||[...f.querySelectorAll('input:checked')].map(i=>i.value).join('、')};}).filter(x=>x.value);}
  function pricing(){
    const data=window.getProductPricing?.()||{dimensions:[],packages:[],modes:[],terms:[],rows:[]};
    const dimensions=data.dimensions||[];
    // Keep the preview selection usable even while another dimension is incomplete.
    const current=data.packages.find(p=>p.id===selection.packageId);
    selection.specValues=Object.fromEntries(dimensions.filter(d=>d.options.length).map(d=>{
      const previous=current?.specValues?.[d.id]??selection.specValues[d.id];
      return [d.id,d.options.includes(previous)?previous:d.options[0]];
    }));
    const sku=current||data.packages.find(p=>dimensions.every(d=>p.specValues?.[d.id]===selection.specValues[d.id]))||data.packages[0];
    selection.packageId=sku?.id??null;
    selection.specValues=sku?{...sku.specValues}:{};
    if(!data.modes.includes(selection.mode))selection.mode=data.modes[0]||'';
    if(!data.terms.some(t=>t.id===selection.term))selection.term=data.terms[0]?.id||'';
    return data;
  }
  function specificationValues(data){
    return (data.dimensions||[]).map(d=>({label:d.name,value:selection.specValues[d.id]})).filter(row=>row.value);
  }
  function previewParameters(data){
    const rows=new Map(attributes().map(row=>[row.label,row]));
    specificationValues(data).forEach(row=>rows.set(row.label,row));
    return [...rows.values()];
  }
  function selectedSpecification(data){
    return specificationValues(data).map(row=>row.value).join(' / ')||data.packages.find(p=>p.id===selection.packageId)?.name||'';
  }
  function selectedPrice(data){return data.rows.find(r=>r.packageId===selection.packageId&&r.mode===selection.mode)?.prices.find(p=>p.term===selection.term);}
  const money=v=>'¥'+Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
  function rentalDates(data){
    const term=data.terms.find(t=>t.id===selection.term);if(!term||!selection.startDate)return null;
    const [year,month,day]=selection.startDate.split('-').map(Number);const start=new Date(Date.UTC(year,month-1,day));if(!Number.isFinite(start.getTime()))return null;
    const end=new Date(start);
    if(term.unit==='月'){const targetMonth=month-1+term.n;const lastDay=new Date(Date.UTC(year,targetMonth+1,0)).getUTCDate();end.setUTCFullYear(year,targetMonth,Math.min(day,lastDay));}
    else end.setUTCDate(end.getUTCDate()+term.n);
    const days=Math.round((end-start)/86400000);if(days<=0||!Number.isFinite(days))return null;end.setUTCDate(end.getUTCDate()-1);
    return {start:selection.startDate,end:end.toISOString().slice(0,10),days};
  }
  function dailyRent(data,total){const term=data.terms.find(t=>t.id===selection.term),days=term?.unit==='天'?term.n:term?.n*30;return Number(total)>0&&days>0?money(Number(total)/days)+'/天':null;}
  function today(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');}
  function shipping(){const outgoing={free:'寄出包邮',collect:'寄出到付',install:'上门安装',template:val('freightTemplate')||'运费模板待选择',threshold:val('dispatchDays')?`租满${val('dispatchDays')}天寄出包邮，未满到付`:'包邮天数待填写'}[val('dispatchFee')]||'发货运费待设置';const back={free:'归还包邮',self:'归还自付',none:'无需归还',threshold:val('returnDays')?`实际租满${val('returnDays')}天归还包邮；未满提前归还运费自付`:'归还包邮天数待填写'}[val('returnFee')]||'归还运费待设置';return {outgoing,back};}
  function set(id,text){if($(id).textContent!==text)$(id).textContent=text;}
  function render(){scheduled=false;const data=pricing(),p=data.packages.find(p=>p.id===selection.packageId),price=selectedPrice(data),attrs=previewParameters(data),ship=shipping();
    $('miniTitle').innerHTML=`<span class="mini-condition">${esc(radio('condition'))}</span> ${esc(val('productTitle')||'商品标题待填写')}`;
    const selling=[...document.querySelectorAll('#sellingTags .selling-chip>span')].map(n=>n.textContent);$('miniSelling').innerHTML=selling.map(v=>`<span>${esc(v)}</span>`).join('');$('miniSelling').hidden=!selling.length;
    const total=Number(price?.total);set('miniPrice',total>0?(dailyRent(data,total)||money(total)+' / '+selection.term):'租金待填写');set('miniPromotion','');set('miniDeposit',p?.deposit?`商品押金 ${money(p.deposit)}`:'');$('miniDeposit').hidden=!p?.deposit;$('miniGuarantee').hidden=!$('keepPackaging').checked;
    $('miniShipping').innerHTML=`<div><em>寄</em>${esc([val('dispatchCarrier'),ship.outgoing,radio('platformType')==='闪租'&&radio('shippingTime')?`预计${radio('shippingTime')}小时内发货`:''].filter(Boolean).join(' · '))}</div><div><em>还</em>${esc(ship.back)}</div>`;
    set('miniSelection',[selectedSpecification(data),selection.mode,selection.term,p?'1件':''].filter(Boolean).join(' · ')||'请选择规格及租期');set('miniParams',attrs.map(a=>a.value).join(' | ')||'商品参数待填写');
    const media=window.getProductMedia?.()||{gallery:[],video:[],cover:[],detail:[]};const key=JSON.stringify([media.gallery,media.video,media.cover]);if(key!==mediaKey){mediaKey=key;const slides=media.gallery.map(i=>`<img src="${esc(i.url)}" alt="${esc(i.name)}" draggable="false">`);if(media.video[0])slides.push(`<video controls playsinline preload="metadata" src="${esc(media.video[0].url)}" ${media.cover[0]?`poster="${esc(media.cover[0].url)}"`:''}></video>`);$('miniGallery').innerHTML=slides.length?slides.map(s=>`<div class="mini-slide">${s}</div>`).join(''):'<div class="mini-image-empty"><span>▧</span>商品主图</div>';galleryIndex=0;$('miniGallery').scrollLeft=0;updateGallery();}
    const details=JSON.stringify(media.detail);if(details!==detailKey){detailKey=details;$('miniDetails').innerHTML=media.detail.length?media.detail.map(i=>`<img src="${esc(i.url)}" alt="${esc(i.name)}">`).join(''):'<div class="mini-placeholder">添加商品详情页图片后展示</div>';}
    const accessory=radio('accessoriesEnabled')==='on'&&val('accessoryList');$('miniAccessories').hidden=!accessory;$('miniAccessories').innerHTML=accessory?`<h4>随货清单</h4><p>${esc(accessory)}</p>`:'';
    const addon=window.getProductAddonService?.();$('miniAddonService').hidden=!addon;$('miniAddonService').textContent=addon?'增值服务 · 碎屏保险'+(addon.price?' ¥'+Number(addon.price).toFixed(2):'')+'（'+(addon.required?'必买':'可选')+'）':'';
    const rentalOn=radio('rentalInfo')==='on',assuranceOn=radio('assurance')==='on';if((detailTab==='mpRental'&&!rentalOn)||(detailTab==='mpAssurance'&&!assuranceOn))detailTab='mpDetails';$('mpDetails').hidden=detailTab!=='mpDetails';$('mpRental').hidden=!rentalOn||detailTab!=='mpRental';$('mpAssurance').hidden=!assuranceOn||detailTab!=='mpAssurance';root.querySelector('.mini-tabs [data-jump="mpAssurance"]').hidden=!assuranceOn;document.querySelector('.mini-tabs [data-jump="mpRental"]').hidden=!rentalOn;root.querySelectorAll('.mini-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.jump===detailTab));
    if(sheet)renderSheet();
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
  function updateGallery(){const total=$('miniGallery').querySelectorAll('.mini-slide').length;set('miniGalleryCount',total?`${galleryIndex+1} / ${total}`:'暂无图片');$('miniPrevious').disabled=!total||galleryIndex===0;$('miniNext').disabled=!total||galleryIndex>=total-1;}
  function slide(delta){$('miniGallery').scrollBy({left:delta*$('miniGallery').clientWidth,behavior:'smooth'});}
  $('miniPrevious').onclick=()=>slide(-1);$('miniNext').onclick=()=>slide(1);$('miniGallery').onscroll=()=>{galleryIndex=Math.round($('miniGallery').scrollLeft/Math.max(1,$('miniGallery').clientWidth));updateGallery();};
  let drag=null;$('miniGallery').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.target.tagName!=='VIDEO')drag={x:e.clientX,left:$('miniGallery').scrollLeft};});window.addEventListener('pointerup',e=>{if(drag){const diff=drag.x-e.clientX;if(Math.abs(diff)>35)slide(diff>0?1:-1);drag=null;}});
  function jump(id){if(['mpDetails','mpRental','mpAssurance'].includes(id)){if(id==='mpRental'&&radio('rentalInfo')!=='on')return;if(id==='mpAssurance'&&radio('assurance')!=='on')return;detailTab=id;render();}const target=$(id);if(!target||target.hidden)return;closeSheet();$('miniScroll').scrollTo({top:target.offsetTop-$('miniScroll').offsetTop,behavior:'smooth'});}
  function closeSheet(){if(!sheet)return;sheet='';$('miniOverlay').hidden=true;lastTrigger?.focus({preventScroll:true});}
  function renderSheet(){const data=pricing(),p=data.packages.find(p=>p.id===selection.packageId),ship=shipping();const titles={params:'规格参数',sku:'选择租赁方案',shipping:'配送与归还',guarantee:'安心租'};set('miniSheetTitle',titles[sheet]);$('miniSheetDone').textContent=sheet==='sku'?'立即租赁':'我知道了';$('miniSheetDone').disabled=false;root.querySelector('.mini-sheet').classList.toggle('mini-sku-sheet',sheet==='sku');$('miniRentalFlow').hidden=sheet!=='sku';let body='';
    if(sheet==='params'){const attrs=previewParameters(data);body=attrs.length?`<dl>${attrs.map(a=>`<div><dt>${esc(a.label)}</dt><dd>${esc(a.value)}</dd></div>`).join('')}</dl>`:'<div class="mini-placeholder">填写商品属性或规格后展示</div>';}
    if(sheet==='shipping')body=`<dl><div><dt>发货地址</dt><dd>${esc(val('dispatchAddress')||'待选择')}</dd></div><div><dt>快递公司</dt><dd>${esc(val('dispatchCarrier')||'待选择')}</dd></div><div><dt>寄出运费</dt><dd>${esc(ship.outgoing)}</dd></div><div><dt>归还运费</dt><dd>${esc(ship.back)}</dd></div></dl>`;
    if(sheet==='guarantee')body='<div class="guarantee-preview-title"><span>保障</span><h4>请保留原装盒</h4></div><p class="guarantee-preview-copy">为避免归还时因商品包装问题导致快递拒收、运输途中导致的设备破损，请用户保留商品的签收快递时的商品原装盒/包/快递箱内防震填充物，用以到期归还时包装商品使用。</p>';
    if(sheet==='sku'){
      const group=(title,field,items)=>{const dimension=field.startsWith('dimension:'),current=dimension?selection.specValues[field.slice(10)]:selection[field];return `<section class="mini-plan-group"><h4>${esc(title)}</h4><div class="mini-options mini-plan-${dimension?'dimension':field}">${items.length?items.map(([id,label])=>`<button data-select="${field}" data-value="${esc(id)}" class="${String(current)===String(id)?'selected':''}" aria-pressed="${String(current)===String(id)}">${esc(label)}</button>`).join(''):'<span class="mini-muted">待配置</span>'}</div></section>`;};
      const price=selectedPrice(data),total=Number(price?.total),dates=rentalDates(data),media=window.getProductMedia?.(),image=p?.image||media?.gallery?.[0]?.url;
      const hasStock=p?.stock!==undefined&&p.stock!==''&&Number(p.stock)>0;
      const selected=[selectedSpecification(data),selection.mode,selection.term,p?'1件':''].filter(Boolean).join('，');
      body=`<div class="mini-plan-summary"><div class="mini-plan-image">${image?`<img src="${esc(image)}" alt="所选商品图片">`:'<span>商品图片</span>'}</div><div class="mini-plan-info"><h4 title="${esc(val('productTitle'))}">${esc(val('productTitle')||'商品标题待填写')}</h4><div class="mini-plan-price">${total>0?(dailyRent(data,total)||money(total)+`<small> / ${esc(selection.term)}</small>`):'租金待填写'}</div>${total>0?`<div class="mini-plan-total">总租金：${money(total)}</div>`:''}<p class="mini-plan-stock">${p?.stock!==''&&p?.stock!==undefined?'剩余库存：'+esc(p.stock)+'件':'库存待填写'}</p><p class="mini-plan-selected">已选：${esc(selected||'请选择租赁方案')}</p></div></div>`;
      body+=`<div class="mini-plan-config">${group('租赁模式','mode',data.modes.map(m=>[m,m]))}${group('租期','term',data.terms.map(t=>[t.id,t.id]))}${(data.dimensions||[]).map(d=>group(d.name,'dimension:'+d.id,d.options.filter(v=>data.packages.some(p=>p.specValues?.[d.id]===v&&(data.dimensions||[]).every(other=>other.id===d.id||!selection.specValues[other.id]||p.specValues?.[other.id]===selection.specValues[other.id]))).map(v=>[v,v]))).join('')}<div class="mini-plan-date"><div><span>预计租期</span><strong>${dates?esc(dates.start)+'<br>至 '+esc(dates.end):'请选择起租日'}</strong></div><label class="mini-date-pick">${selection.startDate?'修改起租日':'选择起租日'} ›<input id="miniStartDate" type="date" min="${today()}" max="2099-12-31" value="${esc(selection.startDate)}" aria-label="选择起租日"></label></div><p class="mini-plan-error" id="miniPlanError" role="status" hidden></p></div>`;
      $('miniSheetDone').disabled=!p||!selection.mode||!selection.term||!hasStock||!(total>0);
      if(p&&p.stock!==''&&Number(p.stock)===0)$('miniSheetDone').textContent='暂时无货';
    }
    const scrollTop=$('miniSheetBody').scrollTop;
    $('miniSheetBody').innerHTML=body;$('miniSheetBody').scrollTop=scrollTop;
  }
  root.addEventListener('click',e=>{const jumpButton=e.target.closest('[data-jump]');if(jumpButton)jump(jumpButton.dataset.jump);const opener=e.target.closest('[data-sheet]');if(opener){lastTrigger=opener;sheet=opener.dataset.sheet;renderSheet();$('miniSheetBody').scrollTop=0;$('miniOverlay').hidden=false;$('miniCloseSheet').focus({preventScroll:true});}const option=e.target.closest('[data-select]');if(option){const field=option.dataset.select,value=option.dataset.value;if(field.startsWith('dimension:')){const id=field.slice(10),data=pricing();selection.specValues[id]=value;const candidates=data.packages.filter(p=>p.specValues?.[id]===value);candidates.sort((a,b)=>{const score=p=>(data.dimensions||[]).filter(d=>d.id!==id&&p.specValues?.[d.id]===selection.specValues[d.id]).length;return score(b)-score(a)});const match=candidates[0];selection.packageId=match?.id??null;selection.specValues=match?{...match.specValues}:{};}else{selection[field]=field==='packageId'?Number(value):value;}render();[...root.querySelectorAll('[data-select]')].find(n=>n.dataset.select===field&&n.dataset.value===value)?.focus({preventScroll:true});}});
  $('miniCloseSheet').onclick=closeSheet;$('miniSheetDone').onclick=()=>{if(sheet!=='sku'){closeSheet();return;}if(!$('miniStartDate').validity.valid||!rentalDates(pricing())){$('miniPlanError').textContent='请选择有效的起租日';$('miniPlanError').hidden=false;$('miniStartDate').focus();return;}closeSheet();toast('已选择租赁方案（预览演示）');};
  root.addEventListener('change',e=>{if(e.target.id!=='miniStartDate')return;if(!e.target.validity.valid)return;selection.startDate=e.target.value;render();$('miniStartDate')?.focus({preventScroll:true});});$('miniOverlay').onclick=e=>{if(e.target===$('miniOverlay'))closeSheet();};
  root.addEventListener('keydown',e=>{if(!sheet)return;if(e.key==='Escape'){e.preventDefault();closeSheet();}if(e.key==='Tab'){const buttons=[...$('miniOverlay').querySelectorAll('button:not(:disabled),input:not(:disabled)')],first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  $('miniFavorite').onclick=()=>{const button=$('miniFavorite'),active=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(active));button.innerHTML=(active?'♥':'♡')+'<small>收藏</small>';};

  function showPreviewArea(area){
    if(root.hidden)return;
    if(area==='params'||area==='sku'||area==='shipping'||area==='guarantee'){
      lastTrigger=null;sheet=area;render();$('miniScroll').scrollTo({top:0,behavior:'smooth'});$('miniSheetBody').scrollTop=0;$('miniOverlay').hidden=false;
    }else{lastTrigger=null;jump(area);}
  }
  document.addEventListener('product-media-changed',e=>{if(!root.hidden)requestAnimationFrame(()=>showPreviewArea(e.detail.key==='detail'?'mpDetails':'mpOverview'));});
  const interactiveForm=document.querySelector('#step2 .product-form');
  function navigateFromEdit(e){
    if(!e.isTrusted||root.hidden)return;
    const target=e.target;
    if(target.closest('.accessory-row'))showPreviewArea('mpDetails');
    else if(target.closest('#attributeFields'))showPreviewArea('params');
    else if(target.closest('#specSection'))showPreviewArea('sku');
    else if(target.closest('#serviceSection'))showPreviewArea('shipping');
    else if(target.closest('#basicSection')){
      if(target.name==='rentalInfo'&&target.value==='on'&&target.checked)showPreviewArea('mpRental');
      else if(target.name==='assurance'&&target.value==='on'&&target.checked)showPreviewArea('mpAssurance');
      else if(target.id==='keepPackaging'&&target.checked)showPreviewArea('guarantee');
      else showPreviewArea('mpOverview');
    }else if(target.closest('#descriptionSection')&&!target.closest('[data-media]'))showPreviewArea('mpDetails');
  }
  interactiveForm.addEventListener('change',navigateFromEdit);
  interactiveForm.addEventListener('input',e=>{if(e.target.matches('input[type=text],input[type=number],textarea'))navigateFromEdit(e)});
  const form=document.querySelector('#step2 .product-form');['input','change','click'].forEach(type=>form.addEventListener(type,schedule));document.addEventListener('product-preview-update',schedule);
  new MutationObserver(schedule).observe(form,{childList:true,subtree:true});
  document.querySelectorAll('.section-nav-item').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.target==='specSection'){root.querySelector('[data-sheet="sku"]').click();}else jump({basicSection:'mpOverview',descriptionSection:'mpDetails',serviceSection:'mpOverview'}[b.dataset.target]);if(b.dataset.target==='serviceSection'){$('miniScroll').scrollTo({top:$('miniShipping').closest('.mini-card').offsetTop-$('miniScroll').offsetTop,behavior:'smooth'});}}));
  render();
})();
