const tree=[
 {name:'创客家具',children:['办公桌椅','沙发','收纳家具']},
 {name:'手机',children:['智能手机','功能机/非智能机','手机配件']},
 {name:'电脑设备',children:['笔记本','台式机','一体机','平板电脑','电脑配件']},
 {name:'摄影航拍',children:['无人机','摄影机','数码相机','运动相机','镜头','摄影配件']},
 {name:'游戏装备',children:['游戏本','游戏主机','游戏配件']},
 {name:'自动售货机',children:['饮料售货机','综合售货机']},
 {name:'家电家居',children:['厨房电器','生活电器','家具']},
 {name:'户外',children:['露营装备','运动器材']},
 {name:'安防设备',children:['摄像头','门禁设备']},
 {name:'智能设备',children:['智能手表','智能音箱']},
 {name:'办公设备',children:['打印机','投影仪']},
 {name:'休闲娱乐',children:['乐器','影音设备']}
];
const leaves={
 '智能手机':['智能机','单屏手机','折叠屏手机'], '功能机/非智能机':['功能机','老人机'], '手机配件':['手机保护套/壳','手机贴膜','手机电池'],
 '笔记本':['商务本','游戏本','轻薄本'],'台式机':['一体机','游戏台式机'],'一体机':['家用一体机'],'平板电脑':['平板电脑'],'电脑配件':['键盘','鼠标'],
 '无人机':['航拍无人机','行业无人机'],'摄影机':['单反','微单','摄像机','运动相机','数码相机','摄影机','镜头','摄影配件'], '数码相机':['单反','微单','卡片机'],
 '运动相机':['运动相机'],'镜头':['镜头'],'摄影配件':['摄影配件']
};
const categories=[
 ['手机','智能手机','智能机'],['手机','功能机/非智能机','功能机'],['手机','手机配件','手机保护套/壳'],['手机','手机配件','手机贴膜'],['手机','手机配件','手机电池'],
 ['电脑设备','笔记本','商务本'],['电脑设备','笔记本','游戏本'],['电脑设备','笔记本','轻薄本'],['电脑设备','台式机','游戏台式机'],
 ['摄影航拍','无人机','航拍无人机'],['摄影航拍','摄影机','单反'],['摄影航拍','摄影机','微单'],['摄影航拍','摄影机','运动相机'],['摄影航拍','摄影机','摄像机'],['摄影航拍','摄影机','数码相机'],['摄影航拍','摄影机','摄影机'],['摄影航拍','镜头','镜头'],['摄影航拍','摄影配件','摄影配件'],
 ['游戏装备','游戏本','游戏本'],['游戏装备','游戏主机','游戏主机']
];
const brandCats={苹果:[['手机','智能手机','智能机'],['电脑设备','笔记本','轻薄本'],['手机','手机配件','手机保护套/壳'],['手机','智能手机','智能机']],华为:[['手机','智能手机','智能机'],['电脑设备','笔记本','商务本'],['手机','手机配件','手机保护套/壳']],罗技:[['电脑设备','电脑配件','键盘'],['电脑设备','电脑配件','鼠标']],索尼:[['摄影航拍','摄影机','微单'],['摄影航拍','镜头','镜头'],['游戏装备','游戏主机','游戏主机']]};
const brandByCategory={'智能机':['苹果','华为','小米','OPPO','vivo'],'功能机':['诺基亚','飞利浦'],'手机保护套/壳':['苹果','华为','小米'],'手机贴膜':['苹果','华为','小米'],'商务本':['苹果','联想','华为','戴尔'],'轻薄本':['苹果','联想','华为'],'游戏本':['联想','华硕','戴尔','苹果'],'单反':['佳能','尼康','索尼'],'微单':['索尼','佳能','富士'],'航拍无人机':['大疆','道通'],'镜头':['佳能','尼康','索尼'],'摄影配件':['大疆','索尼'],'键盘':['罗技','雷蛇'],'鼠标':['罗技','雷蛇']};
const models={苹果:['iPhone 15 Pro','iPhone 15','MacBook Air','MacBook Pro'],华为:['Mate 60 Pro','Pura 70','MateBook X Pro'],小米:['小米 14','Redmi K70'],罗技:['MX Master 3S','G Pro X'],索尼:['A7M4','A6700','FE 24-70mm']};
let selected=[null,null,null], currentStep=1, recent=[];
const recentCategoryKey='product-recent-category-model-v1';
try{const stored=JSON.parse(localStorage.getItem(recentCategoryKey)||'[]');if(Array.isArray(stored))recent=stored.filter(p=>Array.isArray(p)&&p.length===5&&p.every(x=>typeof x==='string'&&x)).slice(0,5)}catch{}
function saveRecentCategories(){try{localStorage.setItem(recentCategoryKey,JSON.stringify(recent))}catch{}}
const $=s=>document.querySelector(s), input=$('#searchInput'), results=$('#results');
function path(p){return p.filter(Boolean).join(' > ')}
function renderRecent(){const host=$('#recentList');host.replaceChildren();if(!recent.length){const empty=document.createElement('span');empty.className='recent-empty';empty.textContent='暂无最近发布记录';host.append(empty);return}recent.forEach(p=>{const button=document.createElement('button');button.type='button';button.className='recent-chip';button.textContent=path(p);button.onclick=()=>selectPath(p.slice(0,3),p[3],p[4]);host.append(button)})}
function renderColumns(){
 const c1=$('#col1'),c2=$('#col2'),c3=$('#col3');
 c1.innerHTML=tree.map((x,i)=>`<div class="cat-item ${selected[0]===x.name?'active':''}" data-level="0" data-index="${i}">${x.name}<span class="chev">›</span></div>`).join('');
 const node=tree.find(x=>x.name===selected[0]);c2.innerHTML=node?node.children.map((x,i)=>`<div class="cat-item ${selected[1]===x?'active':''}" data-level="1" data-index="${i}">${x}<span class="chev">›</span></div>`).join(''):'<div class="cat-item">请选择左侧一级类目</div>';
 const ln=leaves[selected[1]]||[];c3.innerHTML=selected[1]?ln.map((x,i)=>`<div class="cat-item ${selected[2]===x?'active':''}" data-level="2" data-index="${i}">${x}</div>`).join(''):'<div class="cat-item">请选择中间类目</div>';
 document.querySelectorAll('.cat-item[data-level]').forEach(el=>el.onclick=()=>{const l=+el.dataset.level; if(l===0){selected=[tree[+el.dataset.index].name,null,null]}else if(l===1){selected=[selected[0],tree.find(x=>x.name===selected[0]).children[+el.dataset.index],null]}else selected=[selected[0],selected[1],ln[+el.dataset.index]];updateSelection();});

}
function renderBindingColumns(){
 const full=selected.every(Boolean),brand=$('#brandSelect'),model=$('#modelSelect');
 function populate(host,select,empty,kind){host.replaceChildren();const choices=[...select.options].filter(o=>o.value);if(!choices.length){const message=document.createElement('div');message.className='category-level-empty';message.textContent=empty;host.append(message);return;}
 choices.forEach(option=>{const button=document.createElement('button');button.type='button';button.className='cat-item binding-item'+(select.value===option.value?' active':'');button.setAttribute('aria-pressed',String(select.value===option.value));const label=document.createElement('span');label.textContent=option.textContent;button.append(label);if(kind==='brand'){const arrow=document.createElement('span');arrow.className='chev';arrow.textContent='›';button.append(arrow);}button.onclick=()=>{if(select.value===option.value)return;select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));};host.append(button);});}
 populate($('#col4'),brand,full?'暂无可选品牌':'待选择类目','brand');populate($('#col5'),model,brand.value?'暂无可选型号':'待选择品牌','model');
 $('#selectedPath').textContent=path([...selected,brand.value,model.value])||'暂未选择';
}
function updateContinueAvailability(){const full=selected.every(Boolean);$('#nextBtn').disabled=!(full&&$('#brandSelect').value.trim()&&$('#modelSelect').value.trim());renderBindingColumns()}
function configuredBrands(category=selected){return brandByCategory[category[2]]||(category[0]==='电脑设备'?['华为','联想','戴尔','苹果']:[])}
function configuredModels(brand,category=selected){if(category[0]==='电脑设备'&&!['键盘','鼠标'].includes(category[2]))return ({华为:['华为 B730-K5891B','MateBook X Pro'],联想:['ThinkBook 16p','ThinkPad X1 Carbon'],戴尔:['XPS 13','OptiPlex 7010'],苹果:['MacBook Air','MacBook Pro'],华硕:['天选 5','ROG 幻16']})[brand]||[];return models[brand]||[]}
function fillOptions(select,items,placeholder,value=''){select.replaceChildren(new Option(placeholder,''),...items.map(x=>new Option(x,x)));select.value=items.includes(value)?value:'';select.disabled=!items.length}
function updateSelection(preferredBrand='',preferredModel=''){renderColumns();const full=selected.every(Boolean);fillOptions($('#brandSelect'),full?configuredBrands():[],'请选择品牌',preferredBrand);fillOptions($('#modelSelect'),full?configuredModels($('#brandSelect').value):[],'请选择型号',preferredModel);updateContinueAvailability()}


function selectPath(p,brand='',model=''){selected=p.slice(0,3);while(selected.length<3)selected.push(null);updateSelection(brand,model);input.value='';renderResults();toast('已选择：'+path([...selected,$('#brandSelect').value,$('#modelSelect').value]));}
function normalizeSearch(value){return String(value).normalize('NFKC').toLowerCase().replace(/[\s\-‐‑–—_·.>/]+/g,'');}
function searchablePaths(){return tree.flatMap(top=>top.children.flatMap(second=>(leaves[second]||[]).map(third=>[top.name,second,third])));}
function getResults(q){
 const query=normalizeSearch(q);if(!query)return [];
 const matches=[],seen=new Set();const add=(p,brand,model,type,rank)=>{const key=JSON.stringify([p,brand,model]);if(seen.has(key))return;seen.add(key);matches.push({p,brand,model,type,rank});};
 for(const p of searchablePaths()){
   const categoryText=normalizeSearch(path(p));if(categoryText.includes(query))add(p,'','','分类匹配',6);
   for(const brand of configuredBrands(p)){
     const brandText=normalizeSearch(brand);if(brandText.includes(query))add(p,brand,'','品牌匹配',brandText===query?4:5);
     for(const model of configuredModels(brand,p)){
       const modelText=normalizeSearch(model),fullText=normalizeSearch([...p,brand,model].join(' '));
       if(modelText.includes(query))add(p,brand,model,'型号匹配',modelText===query?0:modelText.startsWith(query)?1:2);
       else if(!categoryText.includes(query)&&!brandText.includes(query)&&fullText.includes(query))add(p,brand,model,'型号匹配',3);
     }
   }
 }
 return matches.sort((a,b)=>a.rank-b.rank);
}
function escapeSearchText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function highlight(value,q){
 const chars=Array.from(value),map=[],marked=new Set();let normalized='';chars.forEach((char,index)=>{const fragment=normalizeSearch(char);normalized+=fragment;for(let i=0;i<fragment.length;i++)map.push(index);});
 const tokens=[normalizeSearch(q),...q.trim().split(/\s+/).map(normalizeSearch)].filter(Boolean);
 tokens.forEach(token=>{let at=normalized.indexOf(token);while(at!==-1){for(let i=at;i<at+token.length;i++)marked.add(map[i]);at=normalized.indexOf(token,at+token.length);}});
 return chars.map((char,i)=>(marked.has(i)?'<mark>':'')+escapeSearchText(char)+(marked.has(i)?'</mark>':'')).join('');
}
function renderResults(){const q=input.value.trim();$('#clearSearch').style.display=q?'block':'none';const found=q?getResults(q):[];if(!found.length){results.replaceChildren();results.classList.remove('open');input.setAttribute('aria-expanded','false');return;}
 let html='',last='';found.forEach((x,i)=>{if(x.type!==last){html+=`<div class="result-group">${x.type}</div>`;last=x.type;}const segments=[...x.p,x.brand,x.model].filter(Boolean);html+=`<div class="result-item" role="option" tabindex="0" data-i="${i}"><span class="result-path">${segments.map(v=>highlight(v,q)).join('<span class="sep">›</span>')}</span><span class="result-meta">${x.model?'选择此型号':x.brand?'选择此品牌':'选择此类目'} ↗</span></div>`;});results.innerHTML=html;results.classList.add('open');input.setAttribute('aria-expanded','true');
 const items=[...results.querySelectorAll('.result-item')];items.forEach((el,i)=>{el.onclick=()=>selectPath(found[i].p,found[i].brand,found[i].model);el.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}else if(e.key==='ArrowDown'){e.preventDefault();items[Math.min(i+1,items.length-1)].focus();}else if(e.key==='ArrowUp'){e.preventDefault();if(i===0)input.focus();else items[i-1].focus();}else if(e.key==='Escape'){results.classList.remove('open');input.focus();results.classList.remove('open');input.setAttribute('aria-expanded','false');}};});
}
function showStep(n){currentStep=n;$('#newProductBadge').hidden=n!==1;document.querySelectorAll('.content').forEach(x=>x.classList.add('hidden'));$(`#step${n}`).classList.remove('hidden');if(n>=2){$('#basicCategory').textContent=path(selected);if(n===2){renderAttributes();syncSectionControls();document.dispatchEvent(new Event('product-context-update'))}}if(n>=3)$('#step3Path').textContent=path(selected);window.scrollTo({top:0,behavior:'smooth'})}
let toastTimer;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
input.addEventListener('input',renderResults);input.addEventListener('focus',renderResults);input.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'){results.classList.remove('open');input.setAttribute('aria-expanded','false');}if(results.classList.contains('open')&&(e.key==='Enter'||e.key==='ArrowDown')){e.preventDefault();const first=results.querySelector('.result-item');if(first){if(e.key==='Enter')first.click();else first.focus();}}});$('#clearSearch').onclick=()=>{input.value='';renderResults();input.focus()};document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap')){results.classList.remove('open');input.setAttribute('aria-expanded','false');}});

let sellingPoints=[];
function updateTitlePreview(){const condition=document.querySelector('input[name="condition"]:checked')?.value||'';const tags=[...document.querySelectorAll('#productTags input:checked')].map(x=>x.value);const all=[condition,...tags].filter(Boolean);$('#previewTags').innerHTML=all.map(x=>`<span class="preview-tag">${x}</span>`).join('');$('#previewTitle').textContent=$('#productTitle').value.trim()||'商品标题';document.querySelectorAll('#conditionChoices .choice-chip,#productTags .choice-chip').forEach(chip=>chip.classList.toggle('selected',chip.querySelector('input').checked))}
function updateCharCounts(){$('#titleCount').textContent=`${$('#productTitle').value.length}/100`;$('#sellingCount').textContent=`${sellingPoints.join('').length+$('#productSellingPoint').value.trim().length}/50字`}
function renderSellingPoints(){const tags=$('#sellingTags'),preview=$('#previewSelling');tags.replaceChildren();preview.replaceChildren();sellingPoints.forEach((value,index)=>{const chip=document.createElement('span');chip.className='selling-chip';const label=document.createElement('span');label.textContent=value;const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','删除卖点：'+value);remove.onclick=()=>{sellingPoints.splice(index,1);renderSellingPoints();$('#productSellingPoint').focus()};chip.append(label,remove);tags.append(chip);const badge=document.createElement('span');badge.textContent=value;preview.append(badge)});preview.hidden=!sellingPoints.length;$('#productSellingPoint').maxLength=Math.max(0,50-sellingPoints.join('').length);$('#sellingError').hidden=true;updateCharCounts()}
function addSellingPoint(refocus=true){const field=$('#productSellingPoint'),value=field.value.trim();if(!value)return true;const error=$('#sellingError');if(sellingPoints.includes(value)||sellingPoints.join('').length+value.length>50){error.textContent=sellingPoints.includes(value)?'该卖点已添加':'卖点总字数不能超过50字';error.hidden=false;if(refocus)field.focus();return false}sellingPoints.push(value);field.value='';renderSellingPoints();if(refocus)field.focus();return true}
$('#addSellingPoint').onclick=()=>addSellingPoint();
const sellingSeparators=/[\p{P}\p{S}]+/u;
function splitSellingInput(field){if(!sellingSeparators.test(field.value))return;const parts=field.value.split(sellingSeparators),tail=parts.pop();field.value='';for(const part of parts.filter(part=>part.trim())){field.value=part;if(!addSellingPoint(false))return}field.value=tail;updateCharCounts();}
$('#productSellingPoint').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();addSellingPoint()}};$('#productSellingPoint').addEventListener('compositionend',e=>splitSellingInput(e.target));$('#productSellingPoint').addEventListener('blur',()=>addSellingPoint(false));$('#productSellingPoint').addEventListener('input',e=>{if(!e.isComposing)splitSellingInput(e.target)});
['nextStep3','saveDraft'].forEach(id=>document.getElementById(id).addEventListener('click',e=>{if(!addSellingPoint()){e.preventDefault();e.stopImmediatePropagation()}},true));
renderSellingPoints();
function updatePlatformType(){const quick=document.querySelector('input[name="platformType"]:checked')?.value==='快租';$('#productTypeRow').hidden=!quick;$('#shippingTimeRow').hidden=quick;document.querySelector('input[name="platformType"][value="快租"]').setAttribute('aria-expanded',String(quick));}
$('#brandSelect').onchange=()=>{fillOptions($('#modelSelect'),configuredModels($('#brandSelect').value),'请选择型号');updateContinueAvailability()};$('#modelSelect').onchange=updateContinueAvailability;
document.querySelectorAll('input[name="platformType"]').forEach(el=>el.onchange=updatePlatformType);document.querySelectorAll('#conditionChoices input,#productTags input').forEach(el=>el.onchange=updateTitlePreview);$('#productTitle').oninput=()=>{updateTitlePreview();updateCharCounts()};$('#productSellingPoint').oninput=updateCharCounts;$('#viewRentalInfo').onclick=e=>{e.preventDefault();toast('查看线上租赁说明配置（原型示意）')};updatePlatformType();updateTitlePreview();updateCharCounts();
$('#nextBtn').onclick=()=>{if(!selected.every(Boolean))return;const selection=[...selected,$('#brandSelect').value,$('#modelSelect').value];recent=[selection,...recent.filter(p=>path(p)!==path(selection))].slice(0,5);saveRecentCategories();renderRecent();showStep(2)};$('#resetSelection').onclick=()=>{selected=[null,null,null];updateSelection()};$('#clearRecent').onclick=()=>{recent=[];saveRecentCategories();renderRecent();toast('最近发布记录已清空')};$('#changeCategoryInline').onclick=()=>showStep(1);$('#nextStep3').onclick=()=>{if(validateAttributes())$('#submitBtn').click()};$('#backStep2').onclick=()=>showStep(2);$('#submitBtn').onclick=()=>toast('提交审核（原型演示）');$('#saveDraft').onclick=()=>toast('商品信息已暂存（原型演示）');$('#cancelBtn').onclick=()=>toast('已退出商品发布（原型演示）');
let allExpanded=true;let requiredOnly=false;
function syncSectionControls(){document.querySelectorAll('.attribute-field').forEach(field=>field.hidden=requiredOnly&&field.dataset.required!=='true');const sections=[...document.querySelectorAll('.product-section')];sections.forEach(section=>section.classList.toggle('section-collapsed',!allExpanded));
 sections.forEach(section=>{section.querySelectorAll('.form-row').forEach(row=>{const required=Boolean(row.querySelector('label em'))||row.classList.contains('attribute-row')||row.classList.contains('required-row');row.classList.toggle('optional-hidden',requiredOnly&&!required)});section.querySelectorAll('.required-block').forEach(block=>block.classList.remove('optional-hidden'));const hasRequired=Boolean(section.querySelector('.form-row:not(.optional-hidden),.required-block:not(.optional-hidden)'));section.classList.toggle('required-hidden',requiredOnly&&!hasRequired)});
 document.querySelectorAll('.section-nav-item').forEach(btn=>{const section=document.getElementById(btn.dataset.target);btn.hidden=Boolean(section&&section.classList.contains('required-hidden'))})}
$('#requiredToggle').onchange=e=>{requiredOnly=e.target.checked;syncSectionControls()};
document.querySelectorAll('.section-nav-item').forEach(btn=>btn.onclick=()=>{const target=document.getElementById(btn.dataset.target);if(target.classList.contains('section-collapsed')){allExpanded=true;syncSectionControls()}target.scrollIntoView({behavior:'smooth',block:'start'});document.querySelectorAll('.section-nav-item').forEach(x=>x.classList.toggle('active',x===btn))});syncSectionControls();

const attributeValues=new Map();
const attributeHistoryKey='prototype-product-attribute-history-v1';
const dismissedAttributeHistory=new Set();
function readAttributeHistory(){try{return JSON.parse(localStorage.getItem(attributeHistoryKey)||'{}')}catch{return {}}}
function saveAttributeHistory(){const values=attributeValues.get(path(selected))||{};const fields=categoryAttributes();const data={};fields.forEach(f=>{const v=values[f.key];if(Array.isArray(v)?v.length:v)data[f.key]=v});if(!Object.keys(data).length)return;const history=readAttributeHistory();history[path(selected)]=data;try{localStorage.setItem(attributeHistoryKey,JSON.stringify(history))}catch{}}
function renderAttributeHistory(fields,values){
 const host=$('#attributeHistory'),key=path(selected),history=readAttributeHistory(),record=history[key];host.replaceChildren();host.hidden=true;
 if(!record||dismissedAttributeHistory.has(key))return;
 const entries=fields.filter(f=>f.key!=='brand'&&f.key!=='model'&&(Array.isArray(record[f.key])?record[f.key].length:record[f.key]));if(!entries.length)return;
 host.hidden=false;const header=document.createElement('div');header.className='history-header';const title=document.createElement('strong');title.textContent='找到同类目历史属性，可复用后按当前商品调整';const use=document.createElement('button');use.type='button';use.className='history-use';use.textContent='一键复用';const skip=document.createElement('button');skip.type='button';skip.className='history-skip';skip.textContent='不使用';header.append(title,use,skip);
 const list=document.createElement('div');list.className='history-values';entries.forEach(f=>{const item=document.createElement('div'),name=document.createElement('span'),value=document.createElement('b');name.textContent=f.label;value.textContent=Array.isArray(record[f.key])?record[f.key].join('、'):record[f.key];item.append(name,value);list.append(item)});host.append(header,list);
 use.onclick=async()=>{const hasExisting=entries.some(f=>Array.isArray(values[f.key])?values[f.key].length:values[f.key]);if(hasExisting&&!await window.confirmAction({title:'确认复用商品属性？',content:'复用会覆盖已填写的同名商品属性，是否继续？',confirmText:'确认复用'}))return;entries.forEach(f=>values[f.key]=Array.isArray(record[f.key])?[...record[f.key]]:record[f.key]);dismissedAttributeHistory.add(key);renderAttributes();syncSectionControls();document.dispatchEvent(new Event('product-preview-update'))};skip.onclick=()=>{dismissedAttributeHistory.add(key);host.hidden=true};
}
$('#saveDraft').addEventListener('click',saveAttributeHistory);
$('#submitBtn').addEventListener('click',saveAttributeHistory);

function categoryAttributes(){if(selected[0]==='手机')return [
 {key:'networkStandard',label:'网络制式',required:true,options:['全网通','移动版','联通版','电信版']},
 {key:'storage',label:'机身存储',required:true,multiple:true,options:['64GB','128GB','256GB','512GB','1TB']},
 {key:'memory',label:'运行内存',required:true,multiple:true,options:['4GB','6GB','8GB','12GB','16GB','24GB']},
 {key:'version',label:'版本',options:['国行','港版','海外版']},
 {key:'networkMode',label:'网络模式',options:['双卡双待','单卡','单卡双待']},
 {key:'networkType',label:'网络类型',multiple:true,options:['2G','3G','4G','5G']},
 {key:'unlock',label:'解锁方式',multiple:true,options:['面容识别','屏幕指纹','侧边指纹','密码解锁']},
 {key:'releaseDate',label:'上市日期',input:true},
 {key:'refreshRate',label:'屏幕刷新率',multiple:true,options:['60Hz','90Hz','120Hz','144Hz','其他']},
 {key:'screenSize',label:'屏幕尺寸',input:true},
 {key:'source',label:'机器来源',multiple:true,options:['国行','海外版','其他']}
 ];return selected[0]==='电脑设备'&&!['电脑配件'].includes(selected[1])?[
 {key:'graphics',label:'显卡类型',required:true,multiple:false,options:['独立显卡','集成显卡','核芯显卡']},
 {key:'cpu',label:'CPU',required:false,multiple:true,options:['酷睿i3','酷睿i5','酷睿i7','酷睿i9','AMD系列','至强系列','赛扬系列']},
 {key:'memory',label:'运行内存',required:true,multiple:true,options:['4GB','8GB','16GB','32GB','64GB','128GB']}
 ]:[]}
function renderAttributes(){const host=$('#attributeFields');host.replaceChildren();const key=path(selected);if(!attributeValues.has(key))attributeValues.set(key,{});const values=attributeValues.get(key);
 const fields=[{key:'brand',label:'品牌',required:true,options:configuredBrands()},{key:'model',label:'型号',required:true,options:configuredModels($('#brandSelect').value)},...categoryAttributes()];
 renderAttributeHistory(fields,values);
 fields.forEach(field=>{const wrap=document.createElement('div');wrap.className='attribute-field';wrap.dataset.key=field.key;wrap.dataset.required=String(field.required);const label=document.createElement('label');label.textContent=field.label;if(field.required){const star=document.createElement('em');star.textContent=' *';label.append(star)}if(field.multiple){const hint=document.createElement('small');hint.textContent='多选';label.append(hint)}wrap.append(label);
 const error=document.createElement('div');error.className='attribute-error';error.hidden=true;error.textContent='请选择'+field.label;
 function commit(value){values[field.key]=value;error.hidden=true;wrap.classList.remove('invalid');}
 if(field.input){const input=document.createElement('input');input.type='text';input.id='attribute-'+field.key;input.placeholder=field.key==='screenSize'?'请输入尺寸，如 6.1 英寸':'请输入，如 2024年';input.value=values[field.key]||'';input.oninput=()=>commit(input.value);label.htmlFor=input.id;wrap.append(input)}
 else if(field.multiple){const details=document.createElement('details');details.className='attribute-multi';const summary=document.createElement('summary');summary.setAttribute('aria-label',field.label+'（多选）');const menu=document.createElement('div');menu.className='attribute-menu';const chosen=values[field.key]||[];function refresh(){const checked=[...menu.querySelectorAll('input:checked')].map(x=>x.value);summary.textContent=checked.length?checked.join('、'):'请选择';summary.classList.toggle('placeholder',!checked.length);commit(checked)}field.options.forEach(option=>{const row=document.createElement('label');const box=document.createElement('input');box.type='checkbox';box.value=option;box.checked=chosen.includes(option);box.onchange=refresh;row.append(box,document.createTextNode(option));menu.append(row)});details.append(summary,menu);details.addEventListener('toggle',()=>{if(details.open)host.querySelectorAll('details').forEach(other=>{if(other!==details)other.open=false})});details.onkeydown=e=>{if(e.key==='Escape'){details.open=false;summary.focus()}};wrap.append(details);refresh();}
 else{const select=document.createElement('select');select.id='attribute-'+field.key;select.setAttribute('aria-label',field.label);label.htmlFor=select.id;select.required=field.required;const current=field.key==='brand'?$('#brandSelect').value:field.key==='model'?$('#modelSelect').value:values[field.key];fillOptions(select,field.options,'请选择',current);select.onchange=()=>{commit(select.value);if(field.key==='brand'){$('#brandSelect').value=select.value;fillOptions($('#modelSelect'),configuredModels(select.value),'请选择型号');updateContinueAvailability();renderAttributes();syncSectionControls()}else if(field.key==='model'){$('#modelSelect').value=select.value;updateContinueAvailability()}};wrap.append(select)}wrap.append(error);host.append(wrap)})}
function validateAttributes(){let first=null;$('#attributeFields').querySelectorAll('.attribute-field').forEach(field=>{if(field.dataset.required!=='true')return;const control=field.querySelector('select');const valid=control?Boolean(control.value):Boolean(field.querySelector('input:checked'));field.classList.toggle('invalid',!valid);field.querySelector('.attribute-error').hidden=valid;if(!valid&&!first)first=field});if(first){allExpanded=true;syncSectionControls();first.scrollIntoView({behavior:'smooth',block:'center'});first.querySelector('select,summary').focus({preventScroll:true});return false}return true}
document.addEventListener('click',event=>{document.querySelectorAll('.attribute-multi[open]').forEach(dropdown=>{if(!dropdown.contains(event.target))dropdown.open=false})});
renderRecent();renderColumns();updateSelection();

// Prototype category configuration; production uses the operations configuration.
window.getProductSpecContext=()=>({key:path(selected),configured:selected[0]==='电脑设备'?['颜色','存储','配置','显示器']:selected[0]==='手机'?['颜色','存储']:[]});

// 商品属性使用独立状态保存，包含单选、多选和自由填写内容。
window.captureAttributeTemplate=()=>({values:structuredClone(attributeValues.get(path(selected))||{}),brand:$('#brandSelect').value,model:$('#modelSelect').value});
window.applyAttributeTemplate=data=>{
 if(configuredBrands().includes(data.brand)){$('#brandSelect').value=data.brand;fillOptions($('#modelSelect'),configuredModels(data.brand),'请选择型号',data.model);}
 const values={};for(const f of categoryAttributes()){const v=data.values?.[f.key];values[f.key]=f.input?(typeof v==='string'?v:''):f.multiple?(Array.isArray(v)?v.filter(x=>f.options.includes(x)):[]):f.options.includes(v)?v:'';}
 dismissedAttributeHistory.add(path(selected));attributeValues.set(path(selected),values);renderAttributes();updateContinueAvailability();syncSectionControls();document.dispatchEvent(new Event('product-preview-update'));
};

// 金额输入最多保留两位小数；空值及整数不补零。
document.addEventListener('focusout',event=>{const input=event.target;if(!(input instanceof HTMLInputElement)||input.type!=='number'||input.step!=='0.01'||input.id==='pricingDiscount'||input.value===''||!Number.isFinite(Number(input.value)))return;const value=Number(input.value);const formatted=Math.abs(value*100-Math.round(value*100))>1e-7?String(Number(value.toFixed(2))):input.value.replace(/\.0+$/,'');if(formatted!==input.value){input.value=formatted;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}});

// 正式环境应由服务端注入允许发布的平台，并在提交接口再次校验。
window.setProductPlatformPermissions=allowed=>{const valid=Array.isArray(allowed)?allowed:[];const choices=[...document.querySelectorAll('input[name="platformType"]')];choices.forEach(el=>{el.disabled=!valid.includes(el.value);el.closest('.platform-choice').hidden=el.disabled;});const checked=choices.find(el=>el.checked&&!el.disabled),first=choices.find(el=>!el.disabled);if(!checked){choices.forEach(el=>el.checked=false);if(first)first.checked=true;}updatePlatformType();document.dispatchEvent(new Event('product-preview-update'));};

// 权限注入前原型演示双平台；生产环境以服务端授权结果为准。
document.addEventListener('change',e=>{if(e.target.matches('input[name="platformType"]')&&e.target.disabled){e.target.checked=false;toast('当前账号没有该平台发布权限');}},true);
// 禁止已取消授权或没有平台授权的状态提交。
document.getElementById('nextStep3').addEventListener('click',event=>{const active=document.querySelector('input[name="platformType"]:checked');if(!active||active.disabled){event.preventDefault();event.stopImmediatePropagation();toast('当前账号无该平台商品发布权限');}},true);
