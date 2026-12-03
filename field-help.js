(() => {
  const dialog = document.getElementById('fieldHelpDialog');
  const sample = `<div class="help-example-heading">展示图例 <span>示例</span></div><div class="help-product-example"><div class="help-product-title"><span class="help-condition">95新</span><span>苹果 iPad Air 2 64G</span></div><div class="help-selling-example"><span>顺丰包邮</span><span>3天起租</span></div></div>`;
  const help = {
    pricing: {title:'规格与价格',copy:'先选择租赁模式和租期，再选择颜色、存储、配置、显示器等展示参数并填写选项，系统按参数组合生成规格。未选择展示参数时使用默认规格。库存、押金、购买价和设备价值按规格维护；租金与销售最低价按模式和租期分别设置。租金列表默认填写整期总租金，可在同列切换查看单日租金，预览不修改已填金额。批量填写按各租期输入整期总租金。批量填写的租期金额单独展示，每个租期分别填写，未填的租期保留原价。批量填写可按上方规格参数多选范围，同一参数内任选匹配，不同参数同时匹配；未选择则填写全部规格。批量填写可同时选择模式和租期范围，分别输入各租期的租金和整期销售最低价。空白字段保留原值。库存等基础信息按规格更新。',example:'<div class="help-rule-grid"><div><strong>黑色 · 固定租期</strong><p>1月：总租金与最低价</p></div><div><strong>黑色 · 租完归还</strong><p>12月：总租金与最低价</p></div></div>'},
    rentBasis: {title:'租金计价方式',copy:'列表默认填写整期总租金，点击“查看单日租金”可查看总租金÷租期天数的结果，点击“返回总租金填写”继续编辑，已填金额保持不变。按30天/月折算：月单价÷30×租期天数，或天单价×30×月数。批量填写使用整期总租金。',example:'<div class="help-text-example"><strong>月单价换算示例</strong><p>月单价300元，7天租期的总租金为300÷30×7＝70元；3月租期的总租金为300×3＝900元。</p></div>'},
    salesFloor: {title:'销售最低价',copy:'销售人员创建订单时可设置的最低租金，固定展示并支持选填。留空表示未单独设置最低价。表头输入折扣并点击换算，可按各租期总租金×折扣÷10填写全部当前规格的最低价；覆盖已填金额前确认。修改总租金不自动重算，提交时校验最低价不能高于总租金。',example:''},
    pricingRules: {title:'价格填写规则',copy:'库存填写非负整数；押金和设备价值填写正数。填写大于0的购买价表示支持协商购买，留空表示不支持。整期总租金可直接填写，或按所选计价方式计算，最终金额保留两位小数。月单价×月数，或月单价÷30×天数；天单价×天数，或天单价×30×月数。切换单日租金预览保留已填整期总租金，不影响批量填写。销售最低价填写整期金额，最终提交时校验其不能高于整期总租金，修改及批量填写时不拦截。切换模式时保留已填数据，恢复选项后可继续编辑。',example:'<div class="help-text-example"><strong>截图中的现有规则（待核实）</strong><p>押金对应设备价值；截图另包含“租金到期购买价＋已付租金小于官网价130%”“年租金小于官网价124%”等表述。来源、计算口径及适用范围未确认，原型不据此执行比例校验。</p></div>'},
    phonePricing: {title:'手机品类租期价格管控规则',copy:'原页面提供了此入口，但截图未展示规则正文。需补充正式规则后确认适用类目、租期、价格基准和限制值。',example:'<div class="help-text-example"><strong>待补充</strong><p>当前不模拟具体价格比例或类目限制。</p></div>'},
    accessories: {title:'商品随货清单',copy:'启用后填写随商品寄出的物品和数量，供发货、收货及归还核对。关闭后不展示清单。',example:'<div class="help-text-example"><strong>清单示例</strong><p>主机×1、充电器×1、电源线×1。</p></div>'},
    dispatch: {title:'发货运费',copy:'1、包邮：商家承担寄出运费，用户无需支付寄出运费。\n2、到付：用户收货时向快递公司支付寄出运费。\n3、使用运费模板：按所选模板中对应配送区域的规则计费。\n4、满天数包邮：下单租期达到设置天数时，商家承担寄出运费；未达到时，用户收货时到付。\n5、上门安装：由商家安排上门配送及安装，具体费用按服务约定执行。',example:'<div class="help-text-example"><strong>现有租期规则</strong><p>存在1、3、6、12个月租期时，寄出需选择“下单满多少天包邮”；只有6、12个月租期且寄回包邮时，可选择“包邮”。</p></div>'},
    returnFee: {title:'归还运费',copy:'1、包邮：商家承担归还运费，寄回方式请按商家的归还指引操作。\n2、归还自付：用户承担归还运费，寄件时自行支付。\n3、满天数包邮：实际租满设置天数后归还，商家承担归还运费；未租满设置天数提前归还，用户承担归还运费。\n4、无需归还：无需寄回商品，不产生归还运费。',example:'<div class="help-text-example"><strong>现有租期规则</strong><p>归还设备需选择“下单满多少天包邮”；只有6或12个月租期且寄回包邮时，可选择“包邮”。</p></div>'},
    guarantee: {title:'保障服务',copy:'原页面提示：支持随租随还条件必须勾选；要求保留盒子时，需要勾选“保留盒子”。',example:'<div class="help-example-heading">展示图例 <span>示例</span></div><div class="help-text-example"><strong>包装归还要求</strong><p>保留商品包装盒，归还时与商品一并寄回。</p></div>'},
    gallery: {title:'商品图片',copy:'最多9张，每张不超过3MB。图片需为1:1，尺寸不小于375×375px。非正方形图片可拖动、缩放后手动裁切，确认后加入图片列表。首张作为主图，建议使用正面白底商品图；不应包含水印或无关商品。拖动或使用左右按钮调整顺序。',example:'<div class="help-rule-grid"><div><strong>主图</strong><p>正面、清晰、白色背景</p></div><div><strong>补充图片</strong><p>侧面、背面、细节与配件</p></div></div>'},
    cover: {title:'视频封面',copy:'上传一张1:1封面图片，大小不超过3MB。建议选择清晰的商品展示画面。',example:'<div class="help-text-example"><strong>封面展示</strong><p>展示在视频播放前，点击后查看商品视频。</p></div>'},
    video: {title:'商品视频',copy:'支持浏览器可播放的视频文件，建议时长在30秒内，比例采用1:1、16:9或3:4。',example:'<div class="help-text-example"><strong>视频内容</strong><p>可展示商品外观、细节和功能演示。</p></div>'},
    detail: {title:'商品详情页',copy:'逐张添加商品详情图片，每张不超过3MB、高度不超过3000px，建议宽度为400–800px。图片按顺序纵向展示，可拖拽调整顺序。请勿包含联系方式、商家名称、商家标识或水印。',example:'<div class="help-text-example"><strong>页面展示顺序</strong><p>商品详情页 → 功能细节 → 配件说明</p></div>'},
    title: { title: '商品标题', copy: '建议按“品牌＋型号＋商品特点”填写，最多100字。成色和商品标签会自动展示在标题前，无需在标题中重复填写。', example: sample },
    selling: { title: '商品卖点', copy: '每条卖点显示为标题下方的独立标签。输入符号、回车、失焦或点击“添加”，总计最多50字；可点击标签上的“×”删除。请如实填写，避免夸大、违规或敏感表述。', example: sample },
    tags: { title: '标题标签', copy: '商品新旧必选一项，商品标签可多选。两者展示在商品标题前；标题下方的标签由“商品卖点”填写。', example: sample },
    platform: { title: '平台类型', copy: '按商品要发布的平台选择。快租需选择商品类型，闪租无需选择商品类型。', example: '<div class="help-rule-grid"><div><strong>快租</strong><p>显示商品类型选择</p></div><div><strong>闪租</strong><p>不显示商品类型选择</p></div></div>' },
    type: { title: '商品类型', copy: '仅快租需要填写。根据商品面向的客户类型选择。', example: '<div class="help-rule-grid"><div><strong>企业商品</strong><p>企业客户下单时提交营业执照及法人身份材料。</p></div><div><strong>个人商品</strong><p>个人客户下单时提交身份材料。</p></div></div>' },
    attributes: { title: '商品属性', copy: '属性和可选内容由后台按类目配置，发布时从下拉框选择。星号为必填项，标有“多选”的属性可选择多个值。品牌变化后，需要重新选择型号。', example: '<div class="help-example-heading">电脑类目图例 <span>示例</span></div><div class="help-rule-grid"><div><strong>显卡类型 *</strong><p>独立显卡</p></div><div><strong>运行内存 * · 多选</strong><p>8GB、16GB</p></div></div>' },
    warm: { title: '温馨提示', copy: '启用后，在商品详情的“常见问题—温馨提示”中展示以下内容。', example: '<ol class="mini-warm-list"><li>点击下单按钮后即默认您已阅读和接受上述产品页面信息，且同意授权平台将您的个人信息用于租赁交易的风险评估。</li><li>严正声明：雕马快租平台一直以来禁止18周岁以下用户下单，雕马快租平台租赁服务仅对18周岁以上的用户提供。</li><li>特别建议18–22周岁的用户结合自身实际财务情况理性消费，避免过度消费！</li><li>为保障您的租赁服务体验，若商家出现缺货、无法发货等情况，平台将自动将您的订单分配至符合条件的新优质商家，可能会造成订单所属店铺发生变化，介意者慎拍！感谢您的支持与理解！</li><li>本商品生成订单的过程将通过区块链存证到司法链，会对恶意逾期违约行为追究法律责任，由违约方承担所产生的案件受理费、诉讼保全费、公告费、律师费以及违约金！</li><li>未经出租人同意，承租人私自转卖租赁物设备是违法行为，涉嫌构成诈骗。</li><li>用户人为、主观原因导致的物流拒签、设备损坏、提前归还违约等赔偿款项，由用户承担相应费用。</li><li>上述商品详情包含的所有图片仅供参考，具体商品情况请以实物为准。</li></ol>' },
    rental: { title: '租赁说明', copy: '启用后，在商品详情的“租赁说明”中展示已配置内容。以下为成色标准的展示示例。', example: '<div class="help-example-heading">租赁说明 <span>内容示例</span></div><div class="help-text-example"><strong>成色标准</strong><p>95新：功能正常，外观可能有轻微使用痕迹。</p></div>' }
  };
  function openHelp(key) {
    const content = help[key];
    document.getElementById('helpDialogTitle').textContent = content.title;
    document.getElementById('helpDialogCopy').textContent = content.copy;
    document.getElementById('helpDialogExample').innerHTML = content.example;
    dialog.showModal();
  }
  const panel = document.createElement('div');
  panel.className = 'field-guide-popover';
  panel.id = 'fieldGuidePopover';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-labelledby','guideHeading');
  panel.innerHTML = '<div class="guide-heading"><strong id="guideHeading"></strong><button type="button" class="guide-close" aria-label="关闭说明">×</button></div><p class="guide-copy"></p><button type="button" class="guide-example">查看图例 →</button>';
  document.body.append(panel);
  let activeTrigger = null, dialogTrigger = null;
  function closeGuide(restore = false) {
    const previous = activeTrigger;
    if(previous) previous.setAttribute('aria-expanded','false');
    panel.hidden = true;
    activeTrigger = null;
    if(restore && previous) previous.focus();
  }
  document.querySelectorAll('[data-field-help]').forEach(button => {
    button.setAttribute('aria-controls',panel.id);
    button.setAttribute('aria-expanded','false');
  });
  document.addEventListener('click', event => {
      const button=event.target.closest('[data-field-help]');
      if(!button)return;
      button.setAttribute('aria-controls',panel.id);
      if(activeTrigger === button){ closeGuide(true); return; }
      closeGuide();
      activeTrigger = button;
      button.setAttribute('aria-expanded','true');
      const key = button.dataset.fieldHelp;
      panel.querySelector('#guideHeading').textContent = help[key].title + ' · ' + button.textContent;
      panel.querySelector('.guide-copy').textContent = help[key].copy;
      panel.querySelector('.guide-example').hidden = ['dispatch','returnFee'].includes(key);
      panel.querySelector('.guide-example').onclick = () => {
        dialogTrigger = button;
        closeGuide();
        openHelp(key);
      };
      panel.hidden = false;
      const anchor = button.getBoundingClientRect();
      const bounds = panel.getBoundingClientRect();
      const left = anchor.right + 12 + bounds.width <= window.innerWidth - 12 ? anchor.right + 12 : Math.max(12,window.innerWidth - bounds.width - 12);
      panel.style.left = left + 'px';
      panel.style.top = Math.max(12,Math.min(anchor.top,window.innerHeight - bounds.height - 12)) + 'px';
      panel.focus({preventScroll:true});
  });
  panel.querySelector('.guide-close').onclick = () => closeGuide(true);
  document.addEventListener('click',event => {
    if(activeTrigger && !panel.contains(event.target) && !activeTrigger.contains(event.target)) closeGuide();
  });
  document.addEventListener('keydown',event => {
    if(event.key==='Escape' && activeTrigger){event.preventDefault();closeGuide(true);}
  });
  window.addEventListener('resize',()=>closeGuide());
  window.addEventListener('scroll',event=>{if(activeTrigger && !panel.contains(event.target))closeGuide();},true);
  dialog.addEventListener('close',()=>{if(dialogTrigger){dialogTrigger.focus();dialogTrigger=null;}});
  document.getElementById('closeFieldHelp').onclick = () => dialog.close();
  document.getElementById('dismissFieldHelp').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if(event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  const inlineNotes={
    platform:'选择商品发布的平台类型。',type:'根据商品适用对象选择，可多选。',
    title:'建议按品牌、型号和商品特点填写，最多100字。',
    selling:'卖点将展示在标题下方，输入符号、回车或失焦时添加为标签，最多50字。',attributes:'请根据商品实际情况填写属性。',
    gallery:'图片大小不能超过3M，图片比例需为1:1且尺寸大于或等于375*375，最多支持上传9张，拖动可调整图片顺序\n温馨提示：相同图片不能超过3个且必须白底图，不得出现水印或与出租商品无关的其他商品和物体。要求商品主图为正面商品图。',
    cover:'封面为1:1，大小不超过3MB。',video:'建议30秒内，比例为1:1、16:9或3:4。',
    detail:'每张不超过3MB、高度不超过3000px，建议宽度400–800px；可拖拽调整顺序。'
  };
  document.querySelectorAll('button[data-field-help]').forEach(button=>{
    const text=inlineNotes[button.dataset.fieldHelp];if(!text)return;
    const row=button.closest('.form-row');if(!row)return;row.classList.add('has-inline-guidance');
    const content=button.closest('.field-caption')?.nextElementSibling;if(!content)return;
    const note=document.createElement('div');note.className='inline-field-note';note.textContent=text;if(content.classList.contains('counted-field')){const wrapper=document.createElement('div');content.before(wrapper);wrapper.append(note,content)}else if(content.classList.contains('radio-row')){const wrapper=document.createElement('div');wrapper.className='inline-note-content';content.before(wrapper);wrapper.append(content,note)}else content.prepend(note);button.remove();
  });



})();
