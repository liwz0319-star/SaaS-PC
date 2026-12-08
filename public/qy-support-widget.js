/* ==========================================================================
   青云求职 · 全局悬浮在线客服按钮 & 1对1专属答疑弹窗
   Supports 6 consultation/feedback categories, mobile phone & WeChat input,
   description, up to 4 client-compressed photo/screenshot attachments,
   one-click WeChat ID copy, and persistent submission via
   POST /api/support/consultations. Safe DOM text bindings throughout.
   ========================================================================== */
(function () {
  if (typeof window === 'undefined' || window.__qySupportWidgetInit) return;
  window.__qySupportWidgetInit = true;

  // Do not clutter the dedicated Admin News Console
  if (window.location.pathname.indexOf('/admin/') === 0) return;

  var TOPICS = [
    '笔试冲刺多对1陪跑',
    '面试全真模考精批',
    'AI择岗与岗位避坑',
    '学习卡/合伙人招募',
    '错题反馈与勘误',
    '功能提议与售后',
  ];

  var MAX_IMAGES = 4;
  var ALLOWED_MIMES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  var SUPPORT_WECHAT = 'xpwl516';

  var state = {
    open: false,
    topic: TOPICS[0],
    phone: '',
    wechat: '',
    description: '',
    images: [], // [{ id, name, dataUrl }]
    submitting: false,
    error: '',
    submittedTicket: null,
  };

  var refs = {
    fab: null,
    backdrop: null,
    body: null,
    fileInput: null,
  };

  function iconSupportSvg() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M4 13V12C4 7.58 7.58 4 12 4C16.42 4 20 7.58 20 12V13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="3" y="12.5" width="4" height="6.5" rx="2" fill="currentColor"/>' +
      '<rect x="17" y="12.5" width="4" height="6.5" rx="2" fill="currentColor"/>' +
      '<path d="M20 17.5C20 19.43 18.43 21 16.5 21H13.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function iconHeaderBubbleSvg() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M12 3.5C7.03 3.5 3 7.12 3 11.6C3 13.75 3.93 15.7 5.45 17.14L4.4 20.5L8.22 19.16C9.38 19.51 10.66 19.7 12 19.7C16.97 19.7 21 16.08 21 11.6C21 7.12 16.97 3.5 12 3.5Z" fill="currentColor"/>' +
      '<path d="M12 8.2V12.2" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>' +
      '<circle cx="12" cy="15.1" r="1.15" fill="#FFFFFF"/>' +
      '</svg>'
    );
  }

  function iconCloseSvg() {
    return (
      '<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function iconAddPhotoSvg() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" stroke-width="1.75"/>' +
      '<circle cx="9" cy="9.5" r="1.4" fill="currentColor"/>' +
      '<path d="M4.5 16.5L9.2 12.2L12.6 15.2L15.4 12.7L19.5 16.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M18 2.5V7.5M15.5 5H20.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function iconCheckSvg() {
    return (
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M5.5 12.5L10 17L18.5 8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || ALLOWED_MIMES.indexOf(file.type) === -1) {
        reject(new Error('仅支持 PNG / JPG / WEBP / GIF 格式图片'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('单张图片请勿超过 10MB'));
        return;
      }

      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('读取图片失败，请重试'));
      };
      reader.onload = function () {
        var rawDataUrl = String(reader.result || '');
        if (!rawDataUrl.startsWith('data:image/')) {
          reject(new Error('图片格式无效'));
          return;
        }
        // Resize large images on canvas so up to 4 attachments stay lightweight
        var img = new Image();
        img.onload = function () {
          try {
            var maxDim = 1100;
            var w = img.naturalWidth || img.width;
            var h = img.naturalHeight || img.height;
            var scale = Math.min(1, maxDim / Math.max(w || 1, h || 1));
            var tw = Math.max(1, Math.round(w * scale));
            var th = Math.max(1, Math.round(h * scale));
            var canvas = document.createElement('canvas');
            canvas.width = tw;
            canvas.height = th;
            var ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(rawDataUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, tw, th);
            var out = canvas.toDataURL('image/jpeg', 0.8);
            resolve(out.length < rawDataUrl.length ? out : rawDataUrl);
          } catch (e) {
            resolve(rawDataUrl);
          }
        };
        img.onerror = function () {
          reject(new Error('图片解析失败，请更换图片'));
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function copyWeChat(tipEl) {
    var done = function () {
      if (!tipEl) return;
      tipEl.textContent = '已复制';
      setTimeout(function () {
        tipEl.textContent = '';
      }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SUPPORT_WECHAT).then(done).catch(done);
    } else {
      try {
        var ta = document.createElement('textarea');
        ta.value = SUPPORT_WECHAT;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {}
      done();
    }
  }

  function renderBody() {
    if (!refs.body) return;
    refs.body.innerHTML = '';

    if (state.submittedTicket) {
      var ticket = state.submittedTicket;
      var wrap = document.createElement('div');
      wrap.className = 'qy-cs-success';

      var ic = document.createElement('div');
      ic.className = 'qy-cs-success-icon';
      ic.innerHTML = iconCheckSvg();

      var title = document.createElement('h3');
      title.className = 'qy-cs-success-title';
      title.textContent = '咨询已提交，客服将尽快回访';

      var desc = document.createElement('p');
      desc.className = 'qy-cs-success-desc';
      desc.textContent = '我们已收到您的 1 对 1 专属答疑申请，教研与客服老师将在 30 分钟内通过手机或微信联系您。';

      var summary = document.createElement('div');
      summary.className = 'qy-cs-success-summary';

      var rows = [
        '工单编号：' + ticket.id,
        '咨询事项：' + ticket.topic,
        '联系手机：' + ticket.phone,
      ];
      if (ticket.wechat) rows.push('微信号：' + ticket.wechat);
      if (ticket.imageCount > 0) rows.push('附带截图：' + ticket.imageCount + ' 张');
      for (var r = 0; r < rows.length; r++) {
        var line = document.createElement('div');
        line.textContent = rows[r];
        summary.appendChild(line);
      }

      var actions = document.createElement('div');
      actions.className = 'qy-cs-success-actions';

      var againBtn = document.createElement('button');
      againBtn.type = 'button';
      againBtn.className = 'qy-cs-btn-secondary';
      againBtn.textContent = '继续咨询';
      againBtn.addEventListener('click', function () {
        state.submittedTicket = null;
        state.description = '';
        state.images = [];
        state.error = '';
        renderBody();
      });

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'qy-cs-btn-primary-sm';
      closeBtn.textContent = '完成关闭';
      closeBtn.addEventListener('click', closeModal);

      actions.appendChild(againBtn);
      actions.appendChild(closeBtn);

      wrap.appendChild(ic);
      wrap.appendChild(title);
      wrap.appendChild(desc);
      wrap.appendChild(summary);
      wrap.appendChild(actions);
      refs.body.appendChild(wrap);
      return;
    }

    // 1. Top Guarantee Banner Card
    var banner = document.createElement('div');
    banner.className = 'qy-cs-banner';

    var badge = document.createElement('div');
    badge.className = 'qy-cs-team-badge';
    badge.textContent = '客服团';

    var bannerCopy = document.createElement('div');
    bannerCopy.className = 'qy-cs-banner-copy';

    var bannerTitle = document.createElement('h3');
    bannerTitle.className = 'qy-cs-banner-title';
    bannerTitle.textContent = '多对1全程实战督学与客服保障';

    var bannerDesc = document.createElement('p');
    bannerDesc.className = 'qy-cs-banner-desc';
    bannerDesc.textContent = '涵盖备考咨询、错题反馈、功能提议及订单售后，支持附带截图照片直达教研与技术团队。';

    bannerCopy.appendChild(bannerTitle);
    bannerCopy.appendChild(bannerDesc);
    banner.appendChild(badge);
    banner.appendChild(bannerCopy);
    refs.body.appendChild(banner);

    // 2. Form
    var form = document.createElement('form');
    form.className = 'qy-cs-form';
    form.noValidate = true;

    // 2.1 Topics Selector (2x3)
    var topicField = document.createElement('div');
    topicField.className = 'qy-cs-field';

    var topicLabel = document.createElement('label');
    topicLabel.className = 'qy-cs-label';
    topicLabel.textContent = '请选择咨询或反馈事项:';

    var topicsGrid = document.createElement('div');
    topicsGrid.className = 'qy-cs-topics';
    topicsGrid.setAttribute('role', 'radiogroup');
    topicsGrid.setAttribute('aria-label', '请选择咨询或反馈事项');

    var topicBtns = [];
    for (var i = 0; i < TOPICS.length; i++) {
      (function (labelText) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qy-cs-topic-btn' + (state.topic === labelText ? ' is-active' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', state.topic === labelText ? 'true' : 'false');
        btn.textContent = labelText;
        btn.addEventListener('click', function () {
          state.topic = labelText;
          for (var j = 0; j < topicBtns.length; j++) {
            var isAct = topicBtns[j].textContent === state.topic;
            topicBtns[j].classList.toggle('is-active', isAct);
            topicBtns[j].setAttribute('aria-checked', isAct ? 'true' : 'false');
          }
        });
        topicBtns.push(btn);
        topicsGrid.appendChild(btn);
      })(TOPICS[i]);
    }

    topicField.appendChild(topicLabel);
    topicField.appendChild(topicsGrid);
    form.appendChild(topicField);

    // 2.2 Contact Phone
    var phoneField = document.createElement('div');
    phoneField.className = 'qy-cs-field';

    var phoneLabel = document.createElement('label');
    phoneLabel.className = 'qy-cs-label';
    phoneLabel.htmlFor = 'qy-cs-phone-input';
    phoneLabel.textContent = '联系手机号';

    var phoneInput = document.createElement('input');
    phoneInput.id = 'qy-cs-phone-input';
    phoneInput.className = 'qy-cs-input';
    phoneInput.type = 'tel';
    phoneInput.maxLength = 15;
    phoneInput.placeholder = '请输入用于接收回复的手机号';
    phoneInput.value = state.phone;
    phoneInput.addEventListener('input', function () {
      state.phone = phoneInput.value;
      if (state.error) {
        state.error = '';
        updateErrorEl();
      }
    });

    phoneField.appendChild(phoneLabel);
    phoneField.appendChild(phoneInput);
    form.appendChild(phoneField);

    // 2.3 WeChat ID (Optional)
    var wxField = document.createElement('div');
    wxField.className = 'qy-cs-field';

    var wxLabel = document.createElement('label');
    wxLabel.className = 'qy-cs-label';
    wxLabel.htmlFor = 'qy-cs-wechat-input';
    wxLabel.textContent = '微信号 (选填，优先添加专属微信答疑群)';

    var wxInput = document.createElement('input');
    wxInput.id = 'qy-cs-wechat-input';
    wxInput.className = 'qy-cs-input';
    wxInput.type = 'text';
    wxInput.maxLength = 64;
    wxInput.placeholder = '例如：xpwl516 或您的个人微信';
    wxInput.value = state.wechat;
    wxInput.addEventListener('input', function () {
      state.wechat = wxInput.value;
    });

    wxField.appendChild(wxLabel);
    wxField.appendChild(wxInput);
    form.appendChild(wxField);

    // 2.4 Description / Suggestion (Optional)
    var descField = document.createElement('div');
    descField.className = 'qy-cs-field';

    var descLabel = document.createElement('label');
    descLabel.className = 'qy-cs-label';
    descLabel.htmlFor = 'qy-cs-desc-input';
    descLabel.textContent = '问题描述或优化提议 (选填)';

    var descInput = document.createElement('textarea');
    descInput.id = 'qy-cs-desc-input';
    descInput.className = 'qy-cs-textarea';
    descInput.maxLength = 1500;
    descInput.placeholder = '请描述您的咨询问题、错题详情或产品建议...';
    descInput.value = state.description;
    descInput.addEventListener('input', function () {
      state.description = descInput.value;
    });

    descField.appendChild(descLabel);
    descField.appendChild(descInput);
    form.appendChild(descField);

    // 2.5 Upload Photos / Screenshots (0/4)
    var uploadField = document.createElement('div');
    uploadField.className = 'qy-cs-field';

    var uploadLabelRow = document.createElement('div');
    uploadLabelRow.className = 'qy-cs-label-row';

    var uploadLabel = document.createElement('span');
    uploadLabel.className = 'qy-cs-label';
    uploadLabel.textContent = '上传照片 / 截图 (选填)';

    var counterEl = document.createElement('span');
    counterEl.className = 'qy-cs-counter';

    uploadLabelRow.appendChild(uploadLabel);
    uploadLabelRow.appendChild(counterEl);

    var uploadGrid = document.createElement('div');
    uploadGrid.className = 'qy-cs-upload-grid';

    var uploadHint = document.createElement('p');
    uploadHint.className = 'qy-cs-upload-hint';
    uploadHint.textContent = '可上传错题截图、功能建议草图、订单凭证等，最多4张';

    var errorEl = document.createElement('p');
    errorEl.className = 'qy-cs-error';
    errorEl.style.display = 'none';

    function updateErrorEl() {
      if (state.error) {
        errorEl.textContent = state.error;
        errorEl.style.display = 'block';
      } else {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
      }
    }

    function renderUploadGrid() {
      counterEl.textContent = state.images.length + '/' + MAX_IMAGES;
      uploadGrid.innerHTML = '';

      for (var k = 0; k < state.images.length; k++) {
        (function (imgItem) {
          var box = document.createElement('div');
          box.className = 'qy-cs-thumb';

          var img = document.createElement('img');
          img.src = imgItem.dataUrl;
          img.alt = imgItem.name || '已上传截图';

          var delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'qy-cs-thumb-del';
          delBtn.setAttribute('aria-label', '删除图片');
          delBtn.textContent = '×';
          delBtn.addEventListener('click', function () {
            state.images = state.images.filter(function (x) {
              return x.id !== imgItem.id;
            });
            renderUploadGrid();
          });

          box.appendChild(img);
          box.appendChild(delBtn);
          uploadGrid.appendChild(box);
        })(state.images[k]);
      }

      if (state.images.length < MAX_IMAGES) {
        var addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'qy-cs-upload-add';
        addBtn.innerHTML = iconAddPhotoSvg() + '<span>添加照片</span>';
        addBtn.addEventListener('click', function () {
          if (refs.fileInput) {
            refs.fileInput.value = '';
            refs.fileInput.click();
          }
        });
        uploadGrid.appendChild(addBtn);
      }
    }

    if (!refs.fileInput) {
      var fi = document.createElement('input');
      fi.type = 'file';
      fi.accept = 'image/png,image/jpeg,image/webp,image/gif';
      fi.multiple = true;
      fi.style.display = 'none';
      document.body.appendChild(fi);
      refs.fileInput = fi;
    }

    refs.fileInput.onchange = function () {
      var files = refs.fileInput.files;
      if (!files || !files.length) return;
      var slotsLeft = MAX_IMAGES - state.images.length;
      if (slotsLeft <= 0) return;
      var toProcess = [];
      for (var fIdx = 0; fIdx < Math.min(files.length, slotsLeft); fIdx++) {
        toProcess.push(files[fIdx]);
      }
      state.error = '';
      updateErrorEl();

      Promise.all(
        toProcess.map(function (file) {
          return compressImageFile(file).then(function (dataUrl) {
            return {
              id: 'img-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
              name: file.name || '截图',
              dataUrl: dataUrl,
            };
          });
        })
      )
        .then(function (results) {
          for (var rIdx = 0; rIdx < results.length; rIdx++) {
            if (state.images.length < MAX_IMAGES) {
              state.images.push(results[rIdx]);
            }
          }
          renderUploadGrid();
        })
        .catch(function (err) {
          state.error = (err && err.message) || '图片处理失败，请重试';
          updateErrorEl();
        });
    };

    renderUploadGrid();

    uploadField.appendChild(uploadLabelRow);
    uploadField.appendChild(uploadGrid);
    uploadField.appendChild(uploadHint);
    form.appendChild(uploadField);
    form.appendChild(errorEl);

    // 2.6 Submit Button
    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'qy-cs-submit';
    submitBtn.textContent = state.submitting
      ? '正在提交...'
      : '提交咨询 · 客服30分钟内极速回访';
    submitBtn.disabled = state.submitting;
    form.appendChild(submitBtn);

    // 2.7 Direct WeChat Footer
    var foot = document.createElement('div');
    foot.className = 'qy-cs-wechat-foot';

    var footText = document.createElement('span');
    footText.textContent = '您也可以直接添加微信客服专属号：';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'qy-cs-wechat-copy';
    copyBtn.title = '点击复制微信号';
    copyBtn.textContent = SUPPORT_WECHAT;

    var copiedTip = document.createElement('span');
    copiedTip.className = 'qy-cs-copied-tip';

    copyBtn.addEventListener('click', function () {
      copyWeChat(copiedTip);
    });

    foot.appendChild(footText);
    foot.appendChild(copyBtn);
    foot.appendChild(copiedTip);
    form.appendChild(foot);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.submitting) return;

      var phoneClean = String(state.phone || '').replace(/[\s-]/g, '');
      if (!/^1[3-9]\d{9}$/.test(phoneClean)) {
        state.error = '请输入正确的 11 位联系手机号，方便客服 30 分钟内回访。';
        updateErrorEl();
        phoneInput.focus();
        return;
      }

      state.submitting = true;
      state.error = '';
      updateErrorEl();
      submitBtn.disabled = true;
      submitBtn.textContent = '正在提交...';

      fetch('/api/support/consultations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: state.topic,
          phone: phoneClean,
          wechat: String(state.wechat || '').trim(),
          description: String(state.description || '').trim(),
          images: state.images.map(function (it) {
            return it.dataUrl;
          }),
          pageUrl: window.location.pathname,
        }),
      })
        .then(function (r) {
          return r.json().then(function (data) {
            return { ok: r.ok, data: data };
          });
        })
        .then(function (res) {
          if (!res.ok || !res.data || !res.data.ok) {
            state.error =
              (res.data && res.data.error && (res.data.error.message || res.data.error)) ||
              '提交失败，请稍后重试。';
            updateErrorEl();
            return;
          }
          state.submittedTicket = res.data.data;
          renderBody();
        })
        .catch(function () {
          state.error = '网络请求异常，请稍后重试。';
          updateErrorEl();
        })
        .finally(function () {
          state.submitting = false;
          if (!state.submittedTicket) {
            submitBtn.disabled = false;
            submitBtn.textContent = '提交咨询 · 客服30分钟内极速回访';
          }
        });
    });

    updateErrorEl();
    refs.body.appendChild(form);
  }

  function ensureModal() {
    if (refs.backdrop) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'qy-cs-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'qy-cs-modal-title');

    var modal = document.createElement('div');
    modal.className = 'qy-cs-modal';

    var head = document.createElement('div');
    head.className = 'qy-cs-head';

    var headLeft = document.createElement('div');
    headLeft.className = 'qy-cs-head-left';

    var headIcon = document.createElement('div');
    headIcon.className = 'qy-cs-head-icon';
    headIcon.innerHTML = iconHeaderBubbleSvg();

    var headText = document.createElement('div');
    headText.className = 'qy-cs-head-text';

    var h2 = document.createElement('h2');
    h2.id = 'qy-cs-modal-title';
    h2.className = 'qy-cs-title';
    h2.textContent = '在线客服 · 1对1专属答疑';

    var sub = document.createElement('p');
    sub.className = 'qy-cs-subtitle';
    sub.textContent = '支持课程咨询、错题勘误、功能提议与售后处理';

    headText.appendChild(h2);
    headText.appendChild(sub);
    headLeft.appendChild(headIcon);
    headLeft.appendChild(headText);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qy-cs-close';
    closeBtn.setAttribute('aria-label', '关闭在线客服弹窗');
    closeBtn.innerHTML = iconCloseSvg();
    closeBtn.addEventListener('click', closeModal);

    head.appendChild(headLeft);
    head.appendChild(closeBtn);

    var body = document.createElement('div');
    body.className = 'qy-cs-body';

    modal.appendChild(head);
    modal.appendChild(body);
    backdrop.appendChild(modal);

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    document.body.appendChild(backdrop);
    refs.backdrop = backdrop;
    refs.body = body;
  }

  function openModal(presetTopic) {
    if (presetTopic && TOPICS.indexOf(presetTopic) !== -1) {
      state.topic = presetTopic;
    }
    state.error = '';
    ensureModal();
    renderBody();
    state.open = true;
    requestAnimationFrame(function () {
      if (refs.backdrop) refs.backdrop.classList.add('is-open');
    });
  }

  function closeModal() {
    state.open = false;
    if (refs.backdrop) refs.backdrop.classList.remove('is-open');
  }

  function mountFab() {
    if (document.getElementById('qy-cs-floating-btn') || !document.body) return;
    var btn = document.createElement('button');
    btn.id = 'qy-cs-floating-btn';
    btn.type = 'button';
    btn.className = 'qy-cs-fab';
    btn.setAttribute('aria-label', '打开在线客服');
    btn.innerHTML =
      '<span class="qy-cs-fab-icon">' +
      iconSupportSvg() +
      '</span><span>在线客服</span>';
    btn.addEventListener('click', function () {
      openModal();
    });
    document.body.appendChild(btn);
    refs.fab = btn;
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) {
      closeModal();
    }
  });

  // Expose helper so other pages/buttons can open the support modal programmatically
  window.qyOpenSupportModal = openModal;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFab, { once: true });
  } else {
    mountFab();
  }
})();
