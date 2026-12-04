(() => {
 const open = document.getElementById('openPrdPanel'), panel = document.getElementById('prdPanel'), close = document.getElementById('closePrdPanel');
 function setOpen(value) { panel.hidden = !value; document.body.classList.toggle('prd-split-open', value); open.setAttribute('aria-expanded', String(value)); open.textContent = value ? '关闭需求文档' : '查看需求文档'; if (!value) open.focus({preventScroll:true}); }
 open.addEventListener('click', () => setOpen(panel.hidden));
 close.addEventListener('click', () => setOpen(false));
})();
