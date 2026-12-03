(() => {
  const media = {gallery:[],cover:[],video:[],detail:[]};
  window.getProductMedia = () => Object.fromEntries(Object.entries(media).map(([key,items])=>[key,items.map(item=>({...item}))]));
  window.captureMediaTemplate=()=>{if(busy.size)throw Error('图片或视频正在处理中，请完成后再保存模板');return window.getProductMedia()};
  window.applyMediaTemplate=data=>{for(const key of ['gallery','cover','video','detail']){media[key]=(data[key]||[]).map(item=>({...item}));render(key);error(key)}};
  const limits = {gallery:9,cover:1,video:1,detail:Infinity};
  const busy = new Set();
  const $ = id => document.getElementById(id);
  const error = (key,text='') => {$(key+'Error').textContent=text;$(key+'Error').hidden=!text;};
  function remove(key,index){URL.revokeObjectURL(media[key][index].url);media[key].splice(index,1);render(key);error(key);}
  function move(key,from,to){if(to<0||to>=media[key].length||from===to)return;media[key].splice(to,0,media[key].splice(from,1)[0]);render(key);}
  function button(text,label,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=action;return b;}
  function render(key){queueMicrotask(()=>document.dispatchEvent(new CustomEvent('product-media-changed',{detail:{key}})));
  queueMicrotask(()=>document.dispatchEvent(new Event('product-preview-update')));const list=$(key+'List');list.replaceChildren();media[key].forEach((item,index)=>{const card=document.createElement('div');card.className='media-card'+(key==='video'?' video-card':'');
    const element=document.createElement(key==='video'?'video':'img');element.src=item.url;if(key==='video'){element.controls=true;element.preload='metadata';if(media.cover[0])element.poster=media.cover[0].url;}else{element.alt=item.name;}
    card.append(element);
    if(key!=='video'){const zoom=button('查看大图','查看'+item.name+'大图',()=>window.openProductImage(item.url,item.name));zoom.className='media-zoom';card.append(zoom);}

    if(key==='gallery'&&index===0){const badge=document.createElement('span');badge.className='media-primary';badge.textContent='主图';card.append(badge);}
    const actions=document.createElement('div');actions.className='media-card-actions';if(key==='gallery'){
      const replace=button('更换','更换'+item.name,()=>replacement.click()),replacement=document.createElement('input');replacement.type='file';replacement.accept='image/jpeg,image/png,image/webp';replacement.hidden=true;
      replacement.onchange=async()=>{const file=replacement.files[0];replacement.value='';if(!file||busy.has(key))return;busy.add(key);replace.disabled=true;error(key);try{const result=await readFile(file,key);if(result){const current=media[key].indexOf(item);if(current!==-1){URL.revokeObjectURL(item.url);media[key][current]=result;render(key);}else URL.revokeObjectURL(result.url);}}catch(err){error(key,err.message);}finally{busy.delete(key);replace.disabled=false;}};
      actions.append(replace,replacement);
      card.draggable=true;card.tabIndex=0;card.setAttribute('aria-label',`第${index+1}张：${item.name}，可拖拽排序，也可按 Alt 加左右方向键移动`);
      card.ondragstart=e=>{if(e.target.closest('button')){e.preventDefault();return;}e.dataTransfer.setData('text/plain',JSON.stringify({key,index}));e.dataTransfer.effectAllowed='move';card.classList.add('is-dragging');};
      card.ondragend=()=>{card.classList.remove('is-dragging');list.querySelectorAll('.drag-target').forEach(el=>el.classList.remove('drag-target'));};
      card.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='move';card.classList.add('drag-target');};card.ondragleave=()=>card.classList.remove('drag-target');
      card.ondrop=e=>{e.preventDefault();card.classList.remove('drag-target');try{const from=JSON.parse(e.dataTransfer.getData('text/plain'));if(from.key===key)move(key,from.index,index);}catch{}};
      card.onkeydown=e=>{if(e.target!==card)return;if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const target=index+(e.key==='ArrowLeft'?-1:1);if(target>=0&&target<media.gallery.length){move(key,index,target);$(key+'List').children[target]?.focus();}}};
    }
    if(key==='detail'){
      const replacement=document.createElement('input'),replace=button('更换','更换'+item.name,()=>replacement.click());replacement.type='file';replacement.accept='image/jpeg,image/png,image/webp';replacement.hidden=true;replacement.onchange=async()=>{const file=replacement.files[0];replacement.value='';if(!file||busy.has(key))return;busy.add(key);replace.disabled=true;error(key);try{const result=await readFile(file,key);const current=media[key].indexOf(item);if(result&&current!==-1){URL.revokeObjectURL(item.url);media[key][current]=result;render(key)}else if(result)URL.revokeObjectURL(result.url)}catch(err){error(key,err.message)}finally{busy.delete(key);replace.disabled=false}};actions.append(replace,replacement);
      const badge=document.createElement('span');badge.className='detail-order';badge.textContent=index+1;card.append(badge);
      card.classList.add('detail-sort-card');card.draggable=true;card.tabIndex=0;card.setAttribute('aria-label',`第${index+1}张：${item.name}，可拖拽排序，也可按 Alt 加左右方向键移动`);
      card.ondragstart=e=>{if(e.target.closest('button')){e.preventDefault();return;}e.dataTransfer.setData('text/plain',JSON.stringify({key,index}));e.dataTransfer.effectAllowed='move';card.classList.add('is-dragging');};
      card.ondragend=()=>{card.classList.remove('is-dragging');list.querySelectorAll('.drag-target').forEach(el=>el.classList.remove('drag-target'));};
      card.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='move';card.classList.add('drag-target');};
      card.ondragleave=()=>card.classList.remove('drag-target');
      card.ondrop=e=>{e.preventDefault();card.classList.remove('drag-target');try{const from=JSON.parse(e.dataTransfer.getData('text/plain'));if(from.key===key)move(key,from.index,index);}catch{}};
      card.onkeydown=e=>{if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const target=index+(e.key==='ArrowLeft'?-1:1);if(target>=0&&target<media.detail.length){move(key,index,target);$(key+'List').children[target]?.focus();}}};
    }
    actions.append(button('删除','删除'+item.name,()=>remove(key,index)));card.append(actions);list.append(card);
  });
  const picker=document.querySelector(`[data-pick="${key}"]`);picker.hidden=media[key].length>=limits[key];
  if(key==='cover'){const video=$('videoList').querySelector('video');if(video)video.poster=media.cover[0]?.url||'';}
  if(key==='detail'){const preview=$('detailPreview');preview.replaceChildren();if(!media.detail.length){const empty=document.createElement('div');empty.className='media-empty';empty.textContent='添加图片后预览商品详情页';preview.append(empty);}media.detail.forEach(item=>{const img=document.createElement('img');img.src=item.url;img.alt=item.name;preview.append(img);});}
  }
  async function readFile(file,key){const url=URL.createObjectURL(file);try{
    if(key==='video'){if(!file.type.startsWith('video/'))throw Error('请选择视频文件');await new Promise((resolve,reject)=>{const video=document.createElement('video');video.preload='metadata';video.onloadedmetadata=()=>{video.removeAttribute('src');video.load();resolve();};video.onerror=()=>reject(Error('浏览器无法播放此视频，请更换文件'));video.src=url;});}
    else{if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('请选择 JPG、PNG 或 WebP 图片');if(file.size>3*1024*1024)throw Error('图片大小不能超过3MB');const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('图片无法读取'));img.src=url;});const w=image.naturalWidth,h=image.naturalHeight;
      if(key==='gallery'&&(Math.min(w,h)<375||w!==h)){const cropped=await window.cropProductImage(file,image,{upscale:Math.min(w,h)<375});URL.revokeObjectURL(url);return cropped;}
      if(key==='cover'&&w!==h)throw Error('图片比例需为1:1');if(key==='detail'&&h>3000)throw Error('介绍图片高度不能超过3000px');}
    return {name:file.name,url};
  }catch(e){URL.revokeObjectURL(url);throw e;}}
  Object.keys(media).forEach(key=>{const picker=document.querySelector(`[data-pick="${key}"]`);picker.onclick=()=>$(key+'Files').click();$(key+'Files').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length||busy.has(key))return;busy.add(key);picker.disabled=true;error(key);const errors=[];for(const file of files){if(media[key].length>=limits[key]){errors.push(`最多可上传${limits[key]}个文件`);break;}try{const item=await readFile(file,key);if(item){media[key].push(item);render(key);}}catch(err){errors.push(file.name+'：'+err.message);}}render(key);error(key,errors.join('；'));picker.disabled=false;busy.delete(key);};});
  $('nextStep3').addEventListener('click',e=>{if(busy.size){e.preventDefault();e.stopImmediatePropagation();return;}const missing=['gallery','detail'].filter(key=>!media[key].length);missing.forEach(key=>error(key,key==='gallery'?'请上传商品图片':'请添加商品详情页图片'));if(missing.length){e.preventDefault();e.stopImmediatePropagation();document.getElementById('descriptionSection').classList.remove('section-collapsed');document.querySelector(`[data-media="${missing[0]}"]`).scrollIntoView({behavior:'smooth',block:'center'});document.querySelector(`[data-pick="${missing[0]}"]`).focus({preventScroll:true});}},true);
})();
