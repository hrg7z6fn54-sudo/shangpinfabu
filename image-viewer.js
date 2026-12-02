(()=>{
 const dialog=document.createElement('dialog');dialog.className='product-image-viewer';dialog.setAttribute('aria-label','图片大图');dialog.innerHTML='<div class="product-image-viewer-header"><strong>图片预览</strong><button type="button" aria-label="关闭图片预览">×</button></div><div class="product-image-viewer-body"><img alt="图片大图"></div><div class="product-image-viewer-footer"><button type="button">关闭</button></div>';document.body.append(dialog);
 const image=dialog.querySelector('img');let opener=null;
 window.openProductImage=(src,alt='图片大图')=>{if(!src)return;opener=document.activeElement;image.src=src;image.alt=alt;dialog.showModal();};
 function close(){dialog.close();image.removeAttribute('src');opener?.isConnected&&opener.focus({preventScroll:true});}dialog.querySelectorAll('button').forEach(b=>b.onclick=close);dialog.addEventListener('click',e=>{if(e.target===dialog)close();});dialog.addEventListener('close',()=>{image.removeAttribute('src');});
 function eligible(img){return Boolean(img?.src&&!img.hidden&&img.getClientRects().length&&!img.closest('.product-image-viewer,.sku-upload-button,#imageCropDialog,dialog[id*="crop"],.crop-modal')&&(img.closest('.media-card,.detail-preview,#miniPreview,#fieldHelpDialog,#step3,.later-card')));}
 document.addEventListener('click',e=>{const img=e.target.closest('img');if(!eligible(img))return;e.preventDefault();e.stopPropagation();window.openProductImage(img.currentSrc||img.src,img.alt||'商品图片');},true);
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.tagName==='IMG'&&eligible(e.target)){e.preventDefault();e.stopPropagation();window.openProductImage(e.target.currentSrc||e.target.src,e.target.alt||'商品图片');}},true);
 const mark=()=>document.querySelectorAll('.media-card img,.detail-preview img,#miniPreview img,#fieldHelpDialog img').forEach(img=>{if(!eligible(img))return;img.tabIndex=0;img.setAttribute('role','button');img.title='点击查看大图';});
 new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});mark();
})();
