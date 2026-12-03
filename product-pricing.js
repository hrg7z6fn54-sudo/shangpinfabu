(() => {
 const floorEnabled=()=>true;
 const flashPurchase=()=>document.querySelector('input[name="platformType"]:checked')?.value==='闪租';
 const $=id=>document.getElementById(id), packages=[], values=new Map(), bulkPrices={basis:'total'}, bulkTermAmounts=new Map(), bulkFloorAmounts=new Map(), bulkScope=new Map();let nextId=1, daily=false, bulkImage=null, tableRentBasis='total';
 const specCatalog=[
  ['颜色',['黑色','白色','银色','灰色','蓝色','绿色','粉色','红色','其他']],['存储',['64GB','128GB','256GB','512GB','1TB','2TB']],['配置'],['显示器'],
  ['显卡芯片',['NVIDIA','AMD','Intel','其他']],['系统',['Windows','macOS','Android','iOS','HarmonyOS','Linux','其他']],['硬盘容量',['128GB','256GB','512GB','1TB','2TB','4TB']],
  ['尺寸'],['材质',['金属','塑料','实木','玻璃','皮革','布艺','其他']],['款式'],['类别'],['尺码',['XS','S','M','L','XL','XXL']],['版本'],['容量'],['适用人群',['通用','成人','儿童','老年人']],['重量'],['屏幕刷新率',['60Hz','90Hz','120Hz','144Hz','165Hz','240Hz']],['运行内存',['4GB','8GB','16GB','32GB','64GB','128GB']],['CPU',['酷睿i3','酷睿i5','酷睿i7','酷睿i9','AMD系列','其他']],['成色',['全新','99新','95新','90新','85新','80新','70新']],['包装方式'],['组合'],['适用年龄'],['运营商'],['地区'],['规格'],['配件']
 ];
 const dimensions=specCatalog.map(([name,choices],index)=>({id:String(index+1),name,choices:choices||[],enabled:false,required:false,options:[],draft:''})), combinationCache=new Map(),contextStates=new Map();
 let nextDimensionId=dimensions.length+1,contextKey='',pickerSelection=new Set();
 const signatureOf=specValues=>JSON.stringify(Object.entries(specValues).sort(([a],[b])=>a.localeCompare(b)));
 const enabledDimensions=()=>dimensions.filter(d=>d.enabled);
 const terms=[...[1,2,3,5,7,15].map(n=>({id:n+'天',n,unit:'天'})),...[1,3,6,12,18,24,36].map(n=>({id:n+'月',n,unit:'月'}))];const selectedTerms=new Set(['1月','6月','12月']);
 const modeList=()=>[...document.querySelectorAll('input[name="rentalMode"]:checked')].map(x=>x.value);
 const activeTerms=()=>terms.filter(t=>selectedTerms.has(t.id));
 const rows=()=>activeTerms().length?packages.flatMap(p=>modeList().map(mode=>({p,mode}))):[];
 const key=(p,mode,t)=>[p.id,mode,t.id].join('|');
 function price(p,mode,t){const id=key(p,mode,t);if(!values.has(id))values.set(id,{total:'',floor:''});return values.get(id);}
 const rentBasisLabels={total:'整期总租金',day:'按天单价',month:'按月单价'};
 const bulkModes=()=>modeList().filter(mode=>!bulkScope.get('_mode')?.size||bulkScope.get('_mode').has(mode));
 const bulkTerms=()=>activeTerms().filter(t=>!bulkScope.get('_term')?.size||bulkScope.get('_term').has(t.id));
 function rentFactor(basis,t){return basis==='total'?1:basis==='month'?(t.unit==='月'?t.n:t.n/30):(t.unit==='天'?t.n:t.n*30);}
 function rentTotal(amount,basis,t){return amount===''?'':(Number(amount)*rentFactor(basis,t)).toFixed(2);}
 function rentEditor(record,t,label){
  const row=node('div',undefined,'term-price-row rent-price-row'),heading=node('div',undefined,'rent-row-heading');
  heading.append(node('strong',t.id));row.append(heading);
  const control=node('div',undefined,'rent-amount-control');
  if(daily){
   const output=node('output',record.total===''?'未填写':(Number(record.total)/days(t)).toFixed(2),'rent-daily-value');
   output.setAttribute('aria-label',label+'单日租金预览');
   control.append(output,node('span','元/天'));
  }else{
   const input=numeric(record.total,label,v=>{record.total=v;record.amount=v;record.basis='total';});
   input.addEventListener('blur',()=>{if(input.value!==''&&Number.isFinite(Number(input.value))){input.value=Number(input.value).toFixed(2);record.total=input.value;record.amount=input.value;document.dispatchEvent(new Event('product-preview-update'));}});
   control.append(input,node('span','元/整期'));
  }
  row.append(control,node('small',daily?'总租金 ÷ '+days(t)+'天（仅预览）':'','rent-calculation'));return row;
 }
 function message(text=''){$('pricingError').textContent=text;$('pricingError').hidden=!text;}
 function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
 function numeric(value,label,onChange,integer=false){const i=document.createElement('input');i.type='number';i.min='0';i.step=integer?'1':'0.01';i.value=value;i.placeholder='请输入';i.setAttribute('aria-label',label);i.oninput=()=>{onChange(i.value);message();};return i;}
 const pager=new PrototypePagination($('pricingPager'),{pageSize:10,onChange:()=>renderTable()});
 function days(t){return t.unit==='天'?t.n:t.n*30;}

 window.getProductPricing=()=>({salesFloorEnabled:floorEnabled(),dimensions:enabledDimensions().map(d=>({id:d.id,name:d.name,options:d.name==='颜色'&&!d.options.length?['随机颜色']:[...d.options]})),packages:packages.map(p=>({...p,specValues:{...p.specValues}})),modes:modeList(),terms:activeTerms().map(t=>({...t})),rows:rows().map(({p,mode})=>({packageId:p.id,mode,prices:activeTerms().map(t=>({term:t.id,...price(p,mode,t),floor:floorEnabled()?price(p,mode,t).floor:'',effectiveFloor:floorEnabled()&&price(p,mode,t).floor!==''?price(p,mode,t).floor:price(p,mode,t).total}))}))});
 window.capturePricingTemplate=()=>structuredClone({salesFloorEnabled:floorEnabled(),dimensions,packages,prices:[...values],terms,selectedTerms:[...selectedTerms],modes:modeList(),tableRentBasis,nextId,nextDimensionId});
 window.applyPricingTemplate=data=>{
 dimensions.splice(0,dimensions.length,...data.dimensions);packages.splice(0,packages.length,...data.packages);values.clear();data.prices.forEach(([k,v])=>values.set(k,v));terms.splice(0,terms.length,...data.terms);selectedTerms.clear();data.selectedTerms.forEach(t=>selectedTerms.add(t));nextId=data.nextId;nextDimensionId=data.nextDimensionId;tableRentBasis='total';
 combinationCache.clear();packages.forEach(p=>combinationCache.set(signatureOf(p.specValues),p));document.querySelectorAll('[name="rentalMode"]').forEach(el=>el.checked=data.modes.includes(el.value));bulkScope.clear();message();renderDimensions();renderTerms();renderBulkPrices();renderTable();
 };
 const skuTooltip=node('div',undefined,'sku-hover-tooltip');skuTooltip.setAttribute('role','tooltip');skuTooltip.hidden=true;document.body.append(skuTooltip);
 function showSkuTooltip(target){const value=target.getAttribute('title');if(value){target.dataset.skuTip=value;target.removeAttribute('title');}if(!target.dataset.skuTip)return;skuTooltip.textContent=target.dataset.skuTip;skuTooltip.hidden=false;const r=target.getBoundingClientRect();skuTooltip.style.left=Math.max(8,Math.min(r.left,window.innerWidth-320))+'px';skuTooltip.style.top=(r.bottom+8)+'px';}
 document.addEventListener('pointerover',e=>{const target=e.target.closest?.('.sku-hint-label');if(target)showSkuTooltip(target);});document.addEventListener('pointerout',e=>{if(e.target.closest?.('.sku-hint-label'))skuTooltip.hidden=true;});document.addEventListener('focusin',e=>{if(e.target.matches?.('.sku-hint-label'))showSkuTooltip(e.target);});document.addEventListener('focusout',e=>{if(e.target.matches?.('.sku-hint-label'))skuTooltip.hidden=true;});window.addEventListener('scroll',()=>skuTooltip.hidden=true,true);
 let rentHeaderControls,floorHeaderControls;
 function renderListHeader(){
  const table=$('pricingRows').closest('table');table.classList.add('sku-list-table');
  if(!rentHeaderControls){rentHeaderControls=document.querySelector('.rent-view-control');floorHeaderControls=document.querySelector('.floor-header-actions');}
  const head=table.tHead;head.replaceChildren();const first=node('tr'),second=node('tr');
  const add=(title,hint,cls)=>{const th=node('th',undefined,cls);th.rowSpan=2;th.scope='col';const heading=node('strong',title);if(hint){heading.classList.add('sku-hint-label');heading.title=hint;heading.tabIndex=0;}th.append(heading);first.append(th);};
  add('套餐','','sku-name-col');add('SKU图','必须上传图片','sku-image-col');add('库存','按实际库存填写。','sku-stock-col');add('商品押金','如未填写设备价值时，《租赁协议》内《租赁物价值》取押金为值，请认真填写','sku-base-col');add('设备价值','以商家购买设备的金额为准，在租赁协议中展示为租赁物价值。','sku-base-col');
  if(flashPurchase())add('购买价','选填，未填写表示不支持购买。','sku-base-col');
  const count=Math.max(1,activeTerms().length),rent=node('th');rent.colSpan=count;rent.scope='colgroup';rent.append(rentHeaderControls);const rentLabel=rentHeaderControls.querySelector('#rentViewLabel');rentLabel.classList.add('sku-hint-label');rentLabel.title='温馨提示：根据国家相关规定：年租金须小于官网价的130%（手机类目目前按照支付宝规定，相应比例在商品规则中查看）';rentLabel.tabIndex=0;first.append(rent);
  if($('tableFloorToggle').checked){const floor=node('th');floor.colSpan=count;floor.scope='colgroup';const floorTitle=node('strong','销售最低价限制（可接受的最低价格）','sku-hint-label');floorTitle.title='销售下单时不可低于此价；未设置则沿用对应租期总租金。';floorTitle.tabIndex=0;floor.append(floorTitle,floorHeaderControls);first.append(floor);}
  for(let group=0;group<($('tableFloorToggle').checked?2:1);group++)(activeTerms().length?activeTerms():[{id:'租期'}]).forEach(t=>{const th=node('th',t.id,'sku-term-col');th.scope='col';second.append(th);});head.append(first,second);
 }
 function renderTable(){renderListHeader();document.querySelectorAll('[data-sales-floor]').forEach(el=>el.hidden=!floorEnabled());document.querySelector('.pricing-table').classList.toggle('without-sales-floor',!floorEnabled());$('bulkPurchasePrice').closest('.bulk-purchase-field').hidden=!flashPurchase();renderBulkScope();queueMicrotask(()=>document.dispatchEvent(new Event('product-preview-update')));const data=rows();pager.setState({total:data.length});const body=$('pricingRows');body.replaceChildren();if(!data.length){const tr=node('tr');const td=node('td','选择租赁模式、租期，并补全已选参数的选项后生成价格配置','pricing-empty');td.colSpan=5+(flashPurchase()?1:0)+Math.max(1,activeTerms().length)*($('tableFloorToggle').checked?2:1);tr.append(td);body.append(tr);return;}
 data.slice((pager.page-1)*pager.pageSize,pager.page*pager.pageSize).forEach(({p,mode})=>{const tr=node('tr');const name=node('td');if(enabledDimensions().length){enabledDimensions().forEach(d=>name.append(node('div',d.name+'：'+p.specValues[d.id],'sku-dimension-value')));}else{name.append(node('strong','默认规格'));}name.append(node('small',mode));tr.append(name);const baseCells=[];[['stock','库存'],['deposit','商品押金'],['value','设备价值']].forEach(([field,label])=>{const cell=node('td'),input=numeric(p[field],`${p.name} ${label}`,v=>{p[field]=v;body.querySelectorAll(`[data-base="${p.id}-${field}"]`).forEach(other=>other.value=v);},field==='stock');input.dataset.base=`${p.id}-${field}`;if(field==='deposit'||field==='value')input.addEventListener('blur',()=>normalizeMoney(input));cell.append(input);baseCells.push(cell);});
 if(flashPurchase()){const cell=node('td'),input=numeric(p.purchase||'',p.name+'协商购买价',v=>{p.purchase=v;p.purchaseEnabled=v!=='';body.querySelectorAll(`[data-purchase-price="${p.id}"]`).forEach(other=>other.value=v);});input.dataset.purchasePrice=p.id;input.placeholder='选填';cell.append(input);baseCells.push(cell);}
 const imageCell=node('td'),upload=node('input'),uploadButton=node('button',undefined,'sku-upload-button');uploadButton.type='button';uploadButton.setAttribute('aria-label',(p.image?'更换':'上传')+p.name+' SKU图');
 if(p.image){const img=document.createElement('img');img.src=p.image;img.alt=p.name+' SKU图';uploadButton.classList.add('has-image');uploadButton.append(img);}uploadButton.append(node('span','＋','sku-upload-plus'),node('span','上传图片','sku-upload-caption'),node('span','更换图片','sku-upload-replace'));
 upload.type='file';upload.accept='image/jpeg,image/png,image/webp';upload.hidden=true;upload.className='sku-file-input';uploadButton.onclick=()=>upload.click();upload.onchange=async()=>{const file=upload.files[0];upload.value='';if(!file)return;uploadButton.disabled=true;try{const url=await imageUrl(file);if(url){p.image=url;renderTable();}}finally{uploadButton.disabled=false;}};imageCell.append(uploadButton,upload);if(p.image){const view=node('button','查看大图','sku-image-view');view.type='button';view.onclick=()=>window.openProductImage(p.image,p.name+' SKU图');imageCell.append(view);}tr.append(imageCell,...baseCells);
 activeTerms().forEach(t=>{const cell=node('td');cell.append(rentEditor(price(p,mode,t),t,`${p.name} ${mode} ${t.id}租金`));tr.append(cell);});
 if($('tableFloorToggle').checked)activeTerms().forEach(t=>{const cell=node('td'),record=price(p,mode,t),input=numeric(record.floor,`${p.name} ${mode} ${t.id}销售最低价`,v=>record.floor=v);input.placeholder='默认总租金';cell.append(input);tr.append(cell);});body.append(tr);});
 }
 function dimensionMessage(text=''){$('specDimensionError').textContent=text;$('specDimensionError').hidden=!text;}
 function combinationCount(){return enabledDimensions().reduce((count,d)=>count*Math.max(1,d.options.length),1);}
 function rebuildCombinations(){
   const active=enabledDimensions();let combinations=[{}];
   for(const d of active)combinations=combinations.flatMap(combo=>(d.name==='颜色'&&!d.options.length?['随机颜色']:d.options).map(option=>({...combo,[d.id]:option})));
   packages.length=0;
   combinations.forEach(specValues=>{const signature=signatureOf(specValues);let sku=combinationCache.get(signature);if(!sku){sku={id:nextId++,name:'',specValues,stock:'',deposit:'',purchase:'',purchaseEnabled:false,value:'',image:null};combinationCache.set(signature,sku);}sku.name=active.map(d=>specValues[d.id]).join(' / ')||'默认规格';packages.push(sku);});
   message();renderTable();
 }
 function renameDimensionOption(d,oldValue,newValue){
   d.options[d.options.indexOf(oldValue)]=newValue;
   const moved=[];for(const [signature,sku] of combinationCache){if(sku.specValues[d.id]!==oldValue)continue;combinationCache.delete(signature);sku.specValues={...sku.specValues,[d.id]:newValue};moved.push(sku);}
   moved.forEach(sku=>{const signature=signatureOf(sku.specValues);combinationCache.set(signature,sku);});
   const chosen=bulkScope.get(d.id);if(chosen?.has(oldValue)){chosen.delete(oldValue);chosen.add(newValue);}
   rebuildCombinations();
 }
 function renderDimensions(){
   const editors=$('specDimensionEditors');editors.replaceChildren();
   enabledDimensions().forEach(d=>{
     const row=node('div',undefined,'spec-dimension-editor'),heading=node('div',undefined,'spec-dimension-label');const title=node('strong',d.name);if(d.required)title.append(node('em',' *','required-mark'));heading.append(title);const remove=node('button','移除','text-link');remove.type='button';remove.setAttribute('aria-label','移除'+d.name+'参数');remove.onclick=()=>{d.enabled=false;dimensionMessage();renderDimensions();rebuildCombinations();};if(!d.required&&d.name!=='颜色')heading.append(remove);row.append(heading);
     const valuesHost=node('div',undefined,'spec-dimension-values');function valueEditor(initialValue){
       let savedValue=initialValue;const item=node('div',undefined,'spec-option-field'),edit=node(d.choices.length?'select':'input'),del=node('button',undefined,'spec-option-delete');if(d.choices.length)edit.replaceChildren(...[...new Set([...d.choices,...d.options])].map(v=>new Option(v,v)));else{edit.type='text';edit.maxLength=60;}edit.value=savedValue;edit.setAttribute('aria-label','修改'+d.name+'：'+savedValue);edit.setAttribute('aria-describedby','specDimensionError');
       del.type='button';del.title='删除选项';del.setAttribute('aria-label','删除'+d.name+'选项'+savedValue);del.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
       function commit(){const next=edit.value.trim();if(next===savedValue){edit.value=savedValue;return;}if(!next){edit.value=savedValue;dimensionMessage('选项不能为空，已保留原值；如不需要，请点击删除');return;}if(d.options.some(value=>value!==savedValue&&value.normalize('NFKC').toLowerCase()===next.normalize('NFKC').toLowerCase())){edit.value=savedValue;dimensionMessage('该'+d.name+'选项已存在，已保留原值');return;}dimensionMessage();renameDimensionOption(d,savedValue,next);savedValue=next;edit.value=next;edit.setAttribute('aria-label','修改'+d.name+'：'+next);del.setAttribute('aria-label','删除'+d.name+'选项'+next);}
       edit.onblur=commit;edit.onchange=commit;edit.oninput=()=>dimensionMessage();edit.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();commit();}else if(e.key==='Escape'){edit.value=savedValue;dimensionMessage();edit.blur();}};
       del.onclick=()=>{const index=d.options.indexOf(savedValue);if(index!==-1)d.options.splice(index,1);dimensionMessage();renderDimensions();rebuildCombinations();};item.append(edit,del);return item;
     }
     d.options.forEach(value=>valuesHost.append(valueEditor(value)));
     const entry=node('div',undefined,'spec-value-entry'),input=node(d.choices.length?'select':'input');if(d.choices.length)input.replaceChildren(new Option('请选择'+d.name,''),...d.choices.filter(v=>!d.options.includes(v)).map(v=>new Option(v,v)));else input.maxLength=60;input.value=d.draft;input.placeholder='输入'+d.name;input.setAttribute('aria-label',d.name+'选项');input.oninput=()=>{d.draft=input.value;dimensionMessage();};const add=node('button','＋','btn secondary');add.type='button';add.title='添加'+d.name;add.setAttribute('aria-label','添加'+d.name+'选项');
     function commitNewValue(focusNext=false){
       const value=input.value.trim();
       if(!value){if(focusNext)input.focus({preventScroll:true});return;}
       if(d.options.some(x=>x.normalize('NFKC').toLowerCase()===value.normalize('NFKC').toLowerCase())){dimensionMessage('该'+d.name+'选项已存在');return;}
       d.options.push(value);
       if(combinationCount()>500){d.options.pop();dimensionMessage('规格组合过多，请减少参数选项（最多500组）');return;}
       d.draft='';input.value='';dimensionMessage();
       // Append in place so leaving a field does not replace the next focused control.
       valuesHost.insertBefore(valueEditor(value),entry);
       if(d.choices.length)input.replaceChildren(new Option('请选择'+d.name,''),...d.choices.filter(v=>!d.options.includes(v)).map(v=>new Option(v,v)));
       rebuildCombinations();
       if(focusNext)input.focus({preventScroll:true});
     }
     add.onclick=()=>commitNewValue(true);
     if(d.choices.length)input.onchange=()=>commitNewValue();
     else input.onblur=()=>commitNewValue();
     input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();commitNewValue(true);}};
     entry.append(input,add);valuesHost.append(entry);row.append(valuesHost);editors.append(row);

   });
 }
 function pickerMessage(text=''){$('specPickerError').textContent=text;$('specPickerError').hidden=!text;}
 function renderSpecPicker(){
  const host=$('specDimensionChoices'),q=$('specTypeSearch').value.trim().toLowerCase();host.replaceChildren();
  dimensions.filter(d=>d.name.toLowerCase().includes(q)).forEach(d=>{const label=node('label',undefined,'spec-type-option'),box=node('input');box.type='checkbox';box.checked=d.enabled||pickerSelection.has(d.id);box.disabled=d.enabled;box.onchange=()=>{box.checked?pickerSelection.add(d.id):pickerSelection.delete(d.id);pickerMessage();updatePickerCount();};label.append(box,node('span',d.name));if(d.enabled)label.append(node('small',d.required?'默认':'已添加'));host.append(label);});
  $('specTypeEmpty').hidden=Boolean(host.children.length);updatePickerCount();
 }
 function updatePickerCount(){$('specPickerCount').textContent=pickerSelection.size?'已选择 '+pickerSelection.size+' 项':'';$('confirmSpecPicker').disabled=!pickerSelection.size;}
 function closeSpecPicker(){$('specTypeDialog').close();$('openSpecPicker').focus({preventScroll:true});}
 $('openSpecPicker').onclick=()=>{pickerSelection.clear();$('specTypeSearch').value='';$('customDimensionName').value='';pickerMessage();renderSpecPicker();$('specTypeDialog').showModal();$('specTypeSearch').focus();};
 $('closeSpecPicker').onclick=$('cancelSpecPicker').onclick=closeSpecPicker;
 $('specTypeSearch').oninput=renderSpecPicker;
 $('confirmSpecPicker').onclick=()=>{const added=dimensions.filter(d=>pickerSelection.has(d.id));added.forEach(d=>d.enabled=true);if(combinationCount()>500){added.forEach(d=>d.enabled=false);return pickerMessage('规格组合过多，请减少选择（最多500组）');}dimensionMessage();renderDimensions();rebuildCombinations();closeSpecPicker();};
 $('addCustomDimension').onclick=()=>{const name=$('customDimensionName').value.trim();if(!name)return pickerMessage('请输入规格类型');if(['租赁模式','租期','品牌','型号'].includes(name))return pickerMessage('该信息已单独设置');if(dimensions.some(d=>d.name.normalize('NFKC').toLowerCase()===name.normalize('NFKC').toLowerCase()))return pickerMessage('该规格类型已存在，请直接选择');const d={id:String(nextDimensionId++),name,choices:[],enabled:false,required:false,options:[],draft:''};dimensions.push(d);pickerSelection.add(d.id);$('customDimensionName').value='';$('specTypeSearch').value='';pickerMessage();renderSpecPicker();};
 $('customDimensionName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('addCustomDimension').click();}};
 function syncConfiguredDimensions(){
  const context=window.getProductSpecContext?.();if(!context?.key||context.key===contextKey)return;
  if(contextKey)contextStates.set(contextKey,{dimensions:dimensions.map(d=>({...d,options:[...d.options]})),cache:new Map(combinationCache)});
  contextKey=context.key;const previous=contextStates.get(contextKey);combinationCache.clear();bulkScope.clear();
  if(previous){dimensions.splice(0,dimensions.length,...previous.dimensions);previous.cache.forEach((sku,key)=>combinationCache.set(key,sku));}
  else{dimensions.splice(0,dimensions.length,...specCatalog.map(([name,choices],index)=>({id:String(index+1),name,choices:choices||[],enabled:name==='规格'||name==='颜色'||context.configured.includes(name),required:name==='规格'||(name!=='颜色'&&context.configured.includes(name)),options:[],draft:''})));}
  dimensionMessage();renderDimensions();rebuildCombinations();
 }
 document.addEventListener('product-context-update',syncConfiguredDimensions);document.querySelectorAll('input[name="platformType"]').forEach(el=>el.addEventListener('change',renderTable));
 const presetTermIds=new Set([...['1','2','3','5','7','15'].map(n=>n+'天'),...['1','3','6','12','18','24','36'].map(n=>n+'月')]);
 function renderTerms(){const host=$('rentalTerms');host.replaceChildren();terms.forEach(t=>{const label=node('label',undefined,'choice-chip'+(selectedTerms.has(t.id)?' selected':''));const box=node('input');box.type='checkbox';box.checked=selectedTerms.has(t.id);box.onchange=()=>{box.checked?selectedTerms.add(t.id):selectedTerms.delete(t.id);renderTerms();renderBulkPrices();renderTable();};label.append(box,node('span',t.id));if(presetTermIds.has(t.id)){host.append(label);return}const wrapper=node('div',undefined,'custom-term-chip'),remove=node('button','×','custom-term-delete');remove.type='button';remove.setAttribute('aria-label','删除自定义租期'+t.id);remove.title='删除自定义租期';remove.onclick=()=>{const matching=[...values.entries()].filter(([k])=>{return k.split('|')[2]===t.id});const hasValues=matching.some(([,v])=>v.total!==''||v.floor!=='')||Boolean(bulkTermAmounts.get(t.id)||bulkFloorAmounts.get(t.id));if(hasValues&&!confirm('删除'+t.id+'将同时删除该租期已填写的租金和销售最低价，是否继续？'))return;terms.splice(terms.indexOf(t),1);selectedTerms.delete(t.id);matching.forEach(([k])=>values.delete(k));bulkTermAmounts.delete(t.id);bulkFloorAmounts.delete(t.id);bulkScope.get('_term')?.delete(t.id);message();renderTerms();renderBulkPrices();renderTable();};wrapper.append(label,remove);host.append(wrapper);});}

 function bulkFloorActive(){return $('tableFloorToggle').checked&&$('bulkFloorToggle').checked;}
 function renderBulkPrices(){
  const available=$('tableFloorToggle').checked;
  $('bulkFloorToggle').closest('label').hidden=!available;
  $('bulkFloorToggle').disabled=!available;
  if(!available){$('bulkFloorToggle').checked=false;bulkFloorAmounts.clear();}
  const host=$('bulkTermPrices');host.replaceChildren();
  const rent=node('div',undefined,'bulk-rent-field'),caption=node('div',undefined,'bulk-rent-caption');
  bulkPrices.basis='total';
  caption.append(node('span','租期总租金'));
  const line=node('div',undefined,'bulk-term-inputs');
  const suffix=bulkPrices.basis==='month'?'月单价':bulkPrices.basis==='day'?'日单价':'总租金';
  bulkTerms().forEach(t=>{const label=node('label',undefined,'bulk-term-amount'),amount=numeric(bulkTermAmounts.get(t.id)||'',t.id+suffix+'（元）',v=>{bulkTermAmounts.set(t.id,v);});amount.placeholder=t.id+suffix;amount.addEventListener('blur',()=>{if(amount.value!==''&&Number.isFinite(Number(amount.value))){amount.value=Number(amount.value).toFixed(2);bulkTermAmounts.set(t.id,amount.value);}});label.append(amount,node('span','元'));line.append(label);});
  if(!bulkTerms().length)line.append(node('span','请先选择租期','bulk-term-empty'));
  rent.append(caption,line);rent.hidden=!$('bulkRentToggle').checked;host.append(rent);
  const floor=node('div',undefined,'bulk-floor-field'),floorCaption=node('div',undefined,'bulk-floor-caption'),floorLine=node('div',undefined,'bulk-term-inputs');floorCaption.append(node('span','销售最低价'));bulkTerms().forEach(t=>{const label=node('label',undefined,'bulk-term-amount'),input=numeric(bulkFloorActive()?(bulkFloorAmounts.get(t.id)||''):'',t.id+'销售最低价（元）',v=>bulkFloorAmounts.set(t.id,v));input.placeholder=t.id+'最低价';label.append(input,node('span','元'));floorLine.append(label)});if(!bulkTerms().length)floorLine.append(node('span','请先选择租期','bulk-term-empty'));floor.append(floorCaption,floorLine);floor.hidden=!bulkFloorActive();host.append(floor);
 }
 ['bulkRentToggle','bulkFloorToggle'].forEach(id=>$(id).addEventListener('change',()=>{if(!$(id).checked)(id==='bulkRentToggle'?bulkTermAmounts:bulkFloorAmounts).clear();renderBulkPrices();}));
 document.querySelectorAll('input[name="rentalMode"]').forEach(c=>c.onchange=()=>{message();renderTable();});
 $('customTermNumber').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();const v=$('customTermNumber').value,unit='天';if(!/^\d+$/.test(v)||Number(v)<1)return message('租期请输入正整数');const n=Number(v),id=n+unit;if(!terms.some(t=>t.id===id))terms.push({id,n,unit,custom:true});selectedTerms.add(id);$('customTermNumber').value='';message();renderTerms();renderBulkPrices();renderTable();});
 async function imageUrl(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)){message('请选择 JPG、PNG 或 WebP 图片');return null;}const url=URL.createObjectURL(file);try{await new Promise((ok,fail)=>{const img=new Image();img.onload=ok;img.onerror=fail;img.src=url;});return url;}catch{URL.revokeObjectURL(url);message('图片无法读取');return null;}}
 $('bulkSkuButton').onclick=()=>$('bulkSkuFile').click();const bulkView=node('button','查看大图','sku-image-view');bulkView.type='button';bulkView.hidden=true;bulkView.onclick=()=>window.openProductImage(bulkImage,'批量SKU图');$('bulkSkuButton').after(bulkView);
 $('bulkSkuFile').onchange=async()=>{const f=$('bulkSkuFile').files[0];$('bulkSkuFile').value='';if(!f)return;$('bulkSkuButton').disabled=true;try{const url=await imageUrl(f);if(url){bulkImage=url;bulkView.hidden=false;$('bulkSkuPreview').src=url;$('bulkSkuPreview').hidden=false;$('bulkSkuButton').classList.add('has-image');$('bulkSkuButton').setAttribute('aria-label','更换SKU图');}}finally{$('bulkSkuButton').disabled=false;}};
 function bulkTargets(){return packages.filter(p=>enabledDimensions().every(d=>{const chosen=bulkScope.get(d.id);return !chosen?.size||chosen.has(p.specValues[d.id]);}));}
 function bulkMessage(text=''){$('bulkFillError').textContent=text;$('bulkFillError').hidden=!text;}
 function updateBulkScopeSummary(){const selected=[...bulkScope.values()].some(set=>set.size),count=bulkTargets().length;const ready=Boolean(bulkModes().length&&bulkTerms().length);$('applyPricingBulk').disabled=!count||!ready;}
 function renderBulkScope(){
   const host=$('bulkScopeFilters');host.replaceChildren();const active=enabledDimensions();for(const id of bulkScope.keys())if(!['_mode','_term'].includes(id)&&!active.some(d=>d.id===id))bulkScope.delete(id);
   const available=[...active.filter(d=>d.options.length||bulkScope.get(d.id)?.size),{id:'_mode',name:'租赁模式',options:modeList()},{id:'_term',name:'租期',options:activeTerms().map(t=>t.id)}];host.closest('.bulk-scope-section').hidden=false;
   available.forEach(d=>{if(!bulkScope.has(d.id))bulkScope.set(d.id,new Set());const chosen=bulkScope.get(d.id),field=node('div',undefined,'bulk-scope-field'),title=node('span',d.name),details=node('details',undefined,'bulk-scope-select'),summary=node('summary'),menu=node('div',undefined,'bulk-scope-menu');summary.setAttribute('aria-label','批量选择'+d.name);const refresh=()=>{summary.textContent=chosen.size?d.name+'：'+[...chosen].map(v=>v+(d.options.includes(v)?'':'（已移除）')).join('、'):'全部'+d.name;summary.title=summary.textContent;summary.classList.toggle('has-selection',Boolean(chosen.size));updateBulkScopeSummary();};
     [...new Set([...d.options,...chosen])].forEach(value=>{const label=node('label'),checkbox=node('input');checkbox.type='checkbox';checkbox.value=value;checkbox.checked=chosen.has(value);checkbox.onchange=()=>{checkbox.checked?chosen.add(value):chosen.delete(value);bulkMessage();refresh();if(d.id==='_term')renderBulkPrices();};label.append(checkbox,node('span',value+(d.options.includes(value)?'':'（已移除）')));menu.append(label);});
     details.append(summary,menu);details.addEventListener('toggle',()=>{if(details.open)host.querySelectorAll('details').forEach(other=>{if(other!==details)other.open=false;});});details.onkeydown=e=>{if(e.key==='Escape'){details.open=false;summary.focus();}};field.append(title,details);host.append(field);refresh();
   });updateBulkScopeSummary();
 }
 document.addEventListener('click',e=>{document.querySelectorAll('.bulk-scope-select[open]').forEach(select=>{if(!select.contains(e.target))select.open=false;});});
 document.querySelector('.pricing-bulk').addEventListener('input',()=>bulkMessage());
 function normalizeMoney(input){const value=input.value;if(value!==''&&Number.isFinite(Number(value))&&/\.\d{3,}/.test(value)){input.value=Number(value).toFixed(2);input.dispatchEvent(new Event('input',{bubbles:true}));}}
 document.querySelectorAll('[data-bulk="deposit"],[data-bulk="value"]').forEach(input=>input.addEventListener('blur',()=>normalizeMoney(input)));
 function validBase(field,v){return v!==''&&Number.isFinite(Number(v))&&(field==='stock'?/^\d+$/.test(v):Number(v)>0);}
 $('applyPricingBulk').onclick=()=>{if(!rows().length||!activeTerms().length)return bulkMessage('请先选择租赁模式和租期，并补全规格选项');const targets=bulkTargets();if(!targets.length)return bulkMessage('没有匹配的规格，请重新选择');const selectedBulkTerms=bulkTerms(),targetRows=targets.flatMap(p=>bulkModes().map(mode=>({p,mode})));if(!selectedBulkTerms.length||!targetRows.length)return bulkMessage('没有匹配的模式或租期，请重新选择');const base={};for(const i of document.querySelectorAll('[data-bulk]')){if(i.value==='')continue;if(!validBase(i.dataset.bulk,i.value))return bulkMessage('请填写有效的库存、押金、购买价和设备价值');base[i.dataset.bulk]=i.value;}if(flashPurchase()){const purchasePrice=$('bulkPurchasePrice').value;if(purchasePrice!==''&&!validBase('purchase',purchasePrice))return bulkMessage('请填写大于0的协商购买价');base.purchaseEnabled=purchasePrice!=='';base.purchase=purchasePrice;}for(const amount of selectedBulkTerms.flatMap(t=>[bulkTermAmounts.get(t.id)||'',bulkFloorActive()?(bulkFloorAmounts.get(t.id)||''):'']))if(amount!==''&&(!Number.isFinite(Number(amount))||Number(amount)<=0))return bulkMessage('租金和最低价须大于0');
 let changed=false,overwrite=false;for(const p of targets){for(const [f,v]of Object.entries(base)){changed=true;if(p[f]!==''&&p[f]!==v)overwrite=true;}if(bulkImage){changed=true;if(p.image&&p.image!==bulkImage)overwrite=true;}}
 for(const {p,mode}of targetRows)for(const t of selectedBulkTerms){const draft={total:rentTotal(bulkTermAmounts.get(t.id)||'',bulkPrices.basis,t),floor:bulkFloorActive()?(bulkFloorAmounts.get(t.id)||''):''},record=price(p,mode,t);for(const f of ['total','floor'])if(draft[f]!==''){changed=true;if(record[f]!==''&&record[f]!==draft[f])overwrite=true;}}
 if(!changed)return bulkMessage('请填写要批量应用的内容');if(overwrite&&!confirm('将更新'+targets.length+'个规格、'+bulkModes().length+'种模式、'+selectedBulkTerms.length+'个租期的所填价格；库存等基础信息按规格更新。是否继续？'))return;targets.forEach(p=>{Object.assign(p,base);if(bulkImage)p.image=bulkImage;});for(const {p,mode}of targetRows)for(const t of selectedBulkTerms){const record=price(p,mode,t);if((bulkTermAmounts.get(t.id)||'')!==''){record.basis=bulkPrices.basis;record.amount=bulkTermAmounts.get(t.id);record.total=rentTotal(bulkTermAmounts.get(t.id)||'',bulkPrices.basis,t);}if((bulkFloorActive()?(bulkFloorAmounts.get(t.id)||''):'')!=='')record.floor=bulkFloorAmounts.get(t.id);}bulkMessage();message();renderTable();toast('已填充'+targets.length+'个规格');};
 $('resetPricingBulk').onclick=()=>{bulkScope.clear();bulkMessage();renderBulkScope();document.querySelectorAll('[data-bulk]').forEach(i=>i.value='');$('bulkPurchasePrice').value='';bulkTermAmounts.clear();bulkFloorAmounts.clear();$('bulkRentToggle').checked=false;$('bulkFloorToggle').checked=false;bulkPrices.basis='total';bulkImage=null;bulkView.hidden=true;$('bulkSkuFile').value='';$('bulkSkuPreview').hidden=true;$('bulkSkuPreview').removeAttribute('src');$('bulkSkuButton').classList.remove('has-image');$('bulkSkuButton').setAttribute('aria-label','上传SKU图');renderBulkPrices();renderTable();message();};
 $('tableFloorToggle').addEventListener('change',()=>{renderBulkPrices();renderTable();});
 $('toggleDailyPrice').onclick=()=>{daily=!daily;$('rentViewLabel').textContent=daily?'单日租金（预览）':'整期总租金';$('toggleDailyPrice').textContent=daily?'返回总租金填写':'查看单日租金';$('toggleDailyPrice').setAttribute('aria-pressed',String(daily));renderTable();};
 const excelDialog=document.createElement('dialog');excelDialog.className='sku-excel-dialog';excelDialog.innerHTML=`<div class="excel-modal-head"><strong>Excel 批量编辑</strong><button type="button" data-close aria-label="关闭">×</button></div><div class="excel-step"><b>1</b><div><strong>下载表格，在 Excel 里修改</strong><p><button type="button" data-export>导出当前规格数据</button></p><small data-count></small></div></div><div class="excel-step"><b>2</b><div><strong>上传修改后的表格</strong><label class="excel-drop"><input type="file" accept=".xls,.xlsx,.csv" hidden><span>选择文件</span><small data-file>可直接拖拽文件到此处<br>支持 xls、xlsx、csv；最大 3MB，最多 500 行</small></label><div class="excel-error" role="alert"></div></div></div><div class="excel-actions"><button type="button" data-cancel>取消</button><button type="button" data-import disabled>确认导入</button></div>`;document.body.append(excelDialog);
 const ex=s=>excelDialog.querySelector(s),excelFile=ex('input[type=file]');let selectedExcel=null;
 const excelColumns=()=>['规格ID（请勿修改）','规格（请勿修改）','租赁模式（请勿修改）','库存','商品押金','设备价值',...(flashPurchase()?['购买价']:[]),...activeTerms().map(t=>t.id+'总租金'),...activeTerms().map(t=>t.id+'销售最低价')];
 function excelRows(){return rows().map(({p,mode})=>[String(p.id),enabledDimensions().map(d=>d.name+'：'+p.specValues[d.id]).join(' / ')||'默认规格',mode,p.stock,p.deposit,p.value,...(flashPurchase()?[p.purchase||'']:[]),...activeTerms().map(t=>price(p,mode,t).total),...activeTerms().map(t=>price(p,mode,t).floor)]);}
 function excelReset(){selectedExcel=null;excelFile.value='';ex('[data-file]').innerHTML='可直接拖拽文件到此处<br>支持 xls、xlsx、csv；最大 3MB，最多 500 行';ex('[data-import]').disabled=true;ex('.excel-error').textContent='';}
 $('excelEditOpen').onclick=()=>{excelReset();ex('[data-count]').innerHTML=`共 ${rows().length} 个 SKU；<strong class="excel-editable-hint">可修改：库存、商品押金、设备价值${flashPurchase()?'、购买价':''}、租金及销售最低价。</strong> <strong class="excel-identity-hint">套餐用于识别，请勿修改。</strong> SKU 图需在页面上传。`;excelDialog.showModal();};
 ex('[data-close]').onclick=ex('[data-cancel]').onclick=()=>excelDialog.close();
 ex('[data-export]').onclick=()=>{if(!rows().length){ex('.excel-error').textContent='请先选择规格、租赁模式和租期';return;}const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet([excelColumns(),...excelRows()]);ws['!cols']=excelColumns().map(()=>({wch:24}));XLSX.utils.book_append_sheet(wb,ws,'SKU明细');XLSX.writeFile(wb,'SKU批量编辑.xlsx');};
 function chooseExcel(file){excelReset();if(!file)return;if(!/\.(xlsx|xls|csv)$/i.test(file.name)||file.size>3*1024*1024){ex('.excel-error').textContent='请选择不超过 3MB 的 xls、xlsx 或 csv 文件';return;}selectedExcel=file;ex('[data-file]').textContent=file.name;ex('[data-import]').disabled=false;}
 excelFile.onchange=()=>chooseExcel(excelFile.files[0]);const drop=ex('.excel-drop');drop.ondragover=e=>{e.preventDefault();drop.classList.add('dragging');};drop.ondragleave=()=>drop.classList.remove('dragging');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('dragging');chooseExcel(e.dataTransfer.files[0]);};
 ex('[data-import]').onclick=async()=>{try{if(!selectedExcel)return;const wb=XLSX.read(await selectedExcel.arrayBuffer(),{type:'array'}),sheet=wb.Sheets[wb.SheetNames[0]],data=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:false}),cols=excelColumns(),expected=excelRows();if(data.length-1>500)throw Error('最多支持导入 500 行');if(JSON.stringify(data[0])!==JSON.stringify(cols))throw Error('表头与当前规格不一致，请重新导出表格');if(data.length-1!==expected.length||!expected.length)throw Error('行数与当前 SKU 不一致，请重新导出表格');const current=rows(),map=new Map(current.map((x,i)=>[String(x.p.id)+'\u0000'+x.mode,{...x,expected:expected[i]}])),seen=new Set(),updates=[],bases=new Map();
 for(let i=1;i<data.length;i++){const row=data[i],id=String(row[0]),k=id+'\u0000'+row[2],item=map.get(k);if(!item||seen.has(k)||row[1]!==item.expected[1])throw Error(`第 ${i+1} 行规格或模式不匹配，请勿修改识别信息`);seen.add(k);const clean=x=>String(x??'').trim(),base=row.slice(3,6+(flashPurchase()?1:0)).map(clean),amounts=row.slice(base.length+3,cols.length).map(clean);for(let j=0;j<base.length;j++){const v=base[j];if(v!==''&&(!/^\d+(\.\d{1,2})?$/.test(v)||(j===0?!/^\d+$/.test(v):Number(v)<=0)))throw Error(`第 ${i+1} 行基础信息格式有误`);}for(const v of amounts)if(v!==''&&(!/^\d+(\.\d{1,2})?$/.test(v)||Number(v)<=0))throw Error(`第 ${i+1} 行金额须大于 0，最多两位小数`);const prior=bases.get(id);if(prior&&JSON.stringify(prior)!==JSON.stringify(base))throw Error(`第 ${i+1} 行与相同规格的基础信息不一致`);bases.set(id,base);updates.push({item,base,amounts});}
 if(!confirm('导入将覆盖表格中的当前 SKU 数据，是否继续？'))return;updates.forEach(({item,base,amounts})=>{[item.p.stock,item.p.deposit,item.p.value]=base;if(flashPurchase()){item.p.purchase=base[3];item.p.purchaseEnabled=base[3]!=='';}activeTerms().forEach((t,j)=>{const v=price(item.p,item.mode,t);v.total=amounts[j]||'';v.amount=v.total;v.basis='total';v.floor=amounts[j+activeTerms().length]||'';});});renderTable();excelDialog.close();toast('SKU 数据导入成功');}catch(e){ex('.excel-error').textContent=e.message||'文件读取失败，请检查后重试';}};
 $('convertPricingDiscount').onclick=()=>{const discount=Number($('pricingDiscount').value);if(!(discount>0&&discount<=10))return message('请输入大于0且不超过10的折扣');const entries=rows().flatMap(({p,mode})=>activeTerms().map(t=>price(p,mode,t)));if(!entries.length||entries.some(p=>p.total===''||Number(p.total)<=0))return message('请先填写全部当前规格的租期总租金');const result=entries.map(p=>(Number(p.total)*discount/10).toFixed(2));if(result.some(v=>Number(v)<=0))return message('换算结果须大于0，请调整折扣');if(entries.some(p=>p.floor!=='')&&!confirm('换算将覆盖全部当前规格、模式及租期的销售最低价，是否继续？'))return;entries.forEach((p,i)=>p.floor=result[i]);message();renderTable();toast('已按'+discount+'折换算销售最低价');};
 document.querySelectorAll('input[name="accessoriesEnabled"]').forEach(i=>i.onchange=()=>$('accessoryEditor').hidden=!$('accessoriesOn').checked);
 $('submitBtn').addEventListener('click',e=>{
   const invalid=[];
   for(const {p,mode} of rows())for(const t of activeTerms()){
     const record=price(p,mode,t);
     if(floorEnabled()&&record.total!==''&&record.floor!==''&&Number(record.floor)>Number(record.total))invalid.push(`${p.name} · ${mode} · ${t.id}`);
   }
   if(!invalid.length)return;
   e.preventDefault();e.stopImmediatePropagation();
   $('backStep2').click();
   message('销售最低价不能高于总租金，请调整：'+invalid.join('；'));
   const jump=node('button','去处理','pricing-error-jump');jump.type='button';jump.onclick=()=>{$('pricingRows').scrollIntoView({behavior:'smooth',block:'center'});$('pricingRows').querySelector('input')?.focus({preventScroll:true});};$('pricingError').append(' ',jump);
   $('specSection').classList.remove('section-collapsed');
   $('pricingError').scrollIntoView({behavior:'smooth',block:'center'});
 },true);
 $('nextStep3').addEventListener('click',e=>{let issue='';if(!packages.length||!modeList().length||!activeTerms().length)issue='请选择租赁模式、租期，并补全已选参数的选项';else{for(const p of packages)for(const field of ['stock','deposit','value'])if(!validBase(field,p[field]))issue='请补全规格基础信息：库存为非负整数，押金及设备价值大于0';for(const p of packages)if(flashPurchase()&&p.purchaseEnabled&&!validBase('purchase',p.purchase))issue='请填写大于0的协商购买价';for(const {p,mode}of rows())for(const t of activeTerms()){const v=price(p,mode,t);if(v.total===''||Number(v.total)<=0||(floorEnabled()&&v.floor!==''&&Number(v.floor)<=0))issue='请补全各租期总租金，已填写的销售最低价须大于0';}}if(issue){e.preventDefault();e.stopImmediatePropagation();message(issue);$('specSection').classList.remove('section-collapsed');$('pricingError').scrollIntoView({behavior:'smooth',block:'center'});}},true);
 renderDimensions();renderTerms();renderBulkPrices();rebuildCombinations();
})();
