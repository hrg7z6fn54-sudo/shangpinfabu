// Shared confirmation dialog. Resolves only after the dialog has closed.
(() => {
  let active = false;
  window.confirmAction = ({title, content, confirmText = '确认', opener = document.activeElement}) => {
    if (active) return Promise.resolve(false);
    active = true;
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'action-confirm-dialog';
      dialog.setAttribute('aria-labelledby', 'actionConfirmTitle');
      dialog.setAttribute('aria-describedby', 'actionConfirmContent');
      dialog.innerHTML = '<header><h3 id="actionConfirmTitle"></h3><button type="button" class="action-confirm-close" aria-label="关闭">×</button></header><p id="actionConfirmContent"></p><footer><button type="button" class="btn secondary" data-cancel>取消</button><button type="button" class="btn primary" data-confirm></button></footer>';
      dialog.querySelector('h3').textContent = title;
      dialog.querySelector('p').textContent = content;
      const cancel = dialog.querySelector('[data-cancel]');
      const confirm = dialog.querySelector('[data-confirm]');
      confirm.textContent = confirmText;
      let accepted = false;
      cancel.onclick = dialog.querySelector('.action-confirm-close').onclick = () => dialog.close();
      confirm.onclick = () => { confirm.disabled = true; accepted = true; dialog.close(); };
      dialog.addEventListener('close', () => {
        dialog.remove();
        active = false;
        if (opener?.isConnected) opener.focus({preventScroll: true});
        resolve(accepted);
      }, {once: true});
      document.body.append(dialog);
      dialog.showModal();
      cancel.focus();
    });
  };
})();
