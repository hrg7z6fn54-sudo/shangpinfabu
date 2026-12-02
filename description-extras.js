(() => {
 const category=document.getElementById('addonServiceCategory');
 const editor=document.getElementById('addonServiceEditor');
 function sync(){editor.hidden=!category.value;document.dispatchEvent(new Event('product-preview-update'));}
 category.addEventListener('change',sync);
 window.getProductAddonService=()=>category.value?{category:category.value,item:document.getElementById('addonServiceItem').value,price:document.getElementById('addonServicePrice').value,required:document.getElementById('addonServiceRequired').checked}:null;
 sync();
})();
