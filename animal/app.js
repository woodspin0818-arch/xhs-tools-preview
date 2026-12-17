/* eslint-disable no-var */
(function () {
  'use strict';

  var STORAGE_KEY = 'felt_animal_archive_v2';
  var PREVIEW_WINDOW_PREFIX = 'FELT_ARCHIVE_V2:';
  var STORAGE_MIN_VER = 9460;
  var ALBUM_MIN_VER = 9420;
  var COMMENT_MIN_VER = 9490;
  var WINDOW_MIN_VER = 9490;
  var HAPTIC_MIN_VER = 9500;
  var GYRO_MIN_VER = 9500;
  var SHARE_MIN_VER = 9530;

  var DATA = window.ANIMAL_DATA;
  var POSTER = window.ANIMAL_POSTER;

  var state = {
    view: 'quiz',
    stepIndex: 0,
    answers: {},
    completedQuizAnswers: null,
    pausedQuiz: null,
    locked: false,
    unlockedIds: [],
    savedTraitsByAnimal: {},
    storageReady: false,
    hasAlbumApi: false,
    hasCommentApi: false,
    hasShareApi: false,
    snapshotSourceAnimalId: null,
    viewingSnapshotIntro: false,
    traitsFromQuiz: false,
    lastSavedAnimalId: null,
    currentResult: null,
    isNewUnlock: false,
    spotlightAnimalId: null,
    postersCache: null,
    postersAnimalId: null,
    activePosterIdx: 0,
    savedScrollY: 0,
    gyroActive: false,
    gyroHandler: null,
    toastTimer: null,
    typeTimer: null,
    typeFullText: '',
    pendingAdvanceFn: null,
    pendingAdvanceTimer: null
  };

  function detectFlexGap() {
    if (!document.body) return;
    var flex = document.createElement('div');
    flex.style.position = 'absolute';
    flex.style.visibility = 'hidden';
    flex.style.display = 'flex';
    flex.style.flexDirection = 'column';
    flex.style.rowGap = '1px';
    flex.appendChild(document.createElement('div'));
    flex.appendChild(document.createElement('div'));
    document.body.appendChild(flex);
    var supported = flex.scrollHeight === 1;
    if (flex.parentNode) flex.parentNode.removeChild(flex);
    if (supported) {
      document.documentElement.classList.add('supports-flex-gap');
    }
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function isDesktopPointer() {
    var noTouch = typeof navigator !== 'undefined' && navigator.maxTouchPoints === 0;
    return !!(noTouch && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }

  function isValidRect(rect) {
    return !!(
      rect &&
      typeof rect.width === 'number' &&
      typeof rect.height === 'number' &&
      rect.width > 0 &&
      rect.height > 0
    );
  }

  function computeRightOffsetForCapsule(winW, capLeft) {
    var shellEl = document.getElementById('app-shell');
    var shellRect = shellEl ? shellEl.getBoundingClientRect() : null;
    var shellRight = shellRect && shellRect.right > 0 ? shellRect.right : winW;
    return Math.max(0, Math.ceil((shellRight - 16) - (capLeft - 10)));
  }

  function applyWindowInfoSnapshot(info) {
    if (!info) return false;
    var docEl = document.documentElement;
    var winW = (typeof info.windowWidth === 'number' && info.windowWidth > 0)
      ? info.windowWidth
      : (window.innerWidth || 390);
    var safeTop = (info.safeArea && typeof info.safeArea.top === 'number')
      ? Math.max(0, info.safeArea.top)
      : 0;

    if (info.safeArea && typeof info.windowHeight === 'number' && typeof info.safeArea.bottom === 'number') {
      var bottomInset = Math.max(0, Math.round(info.windowHeight - info.safeArea.bottom));
      docEl.style.setProperty('--safe-area-inset-bottom', bottomInset + 'px');
    }

    var menuButtons = info.menuButtons || {};
    var cap = isValidRect(menuButtons.capsule)
      ? menuButtons.capsule
      : (isValidRect(info.capsule) ? info.capsule : null);

    if (cap) {
      var capTop = typeof cap.top === 'number' ? cap.top : Math.max(44, safeTop + 4);
      var capLeft = typeof cap.left === 'number' ? cap.left : (winW - cap.width - 12);
      var alignedTop = Math.max(Math.max(0, safeTop - 2), Math.round(capTop + cap.height / 2 - 20));
      var rightOffset = computeRightOffsetForCapsule(winW, capLeft);
      docEl.style.setProperty('--top-inset', alignedTop + 'px');
      docEl.style.setProperty('--right-capsule-offset', rightOffset + 'px');
      return true;
    }

    var legacyRects = [menuButtons.back, menuButtons.me, menuButtons.share].filter(isValidRect);
    if (legacyRects.length > 0) {
      var contentTop = legacyRects.reduce(function (acc, r) {
        var bottom = typeof r.bottom === 'number' ? r.bottom : (r.top + r.height);
        return Math.max(acc, bottom);
      }, safeTop);
      docEl.style.setProperty('--top-inset', Math.round(contentTop + 6) + 'px');
      docEl.style.setProperty('--right-capsule-offset', '0px');
      return true;
    }

    if (safeTop > 0) {
      docEl.style.setProperty('--top-inset', Math.round(safeTop) + 'px');
      if (getMiniTool()) {
        docEl.style.setProperty('--right-capsule-offset', computeRightOffsetForCapsule(winW, winW - 96) + 'px');
      }
    }
    return false;
  }

  async function refreshWindowInfo() {
    var mt = getMiniTool();
    if (!mt || typeof mt.getWindowInfo !== 'function') return false;
    var ver = await getClientVersion();
    if (ver > 0 && ver < WINDOW_MIN_VER) return false;
    try {
      var info = await mt.getWindowInfo();
      return applyWindowInfoSnapshot(info);
    } catch (_err) {
      return false;
    }
  }

  function getMiniTool() {
    return window.xhs && window.xhs.miniTool ? window.xhs.miniTool : null;
  }

  function readBuildVersionFrom(launchOptions) {
    var env = launchOptions && launchOptions.miniToolEnv;
    return Number(env && env.buildVersion) || 0;
  }

  async function getClientVersion() {
    var xhs = window.xhs;
    var syncVer = readBuildVersionFrom(xhs && xhs.launchOptions);
    if (syncVer) return Math.floor(syncVer / 1000);
    var mt = getMiniTool();
    if (!mt || typeof mt.getLaunchOptions !== 'function') return 0;
    try {
      var opts = await mt.getLaunchOptions();
      return Math.floor(readBuildVersionFrom(opts) / 1000);
    } catch (_err) {
      return 0;
    }
  }

  async function detectContainerCapabilities() {
    var mt = getMiniTool();
    var ver = await getClientVersion();
    state.hasAlbumApi = !!(mt && ver >= ALBUM_MIN_VER && typeof mt.saveImageToPhotosAlbum === 'function');
    state.hasCommentApi = !!(mt && ver >= COMMENT_MIN_VER && typeof mt.interactionOpenApi === 'function');
    state.hasShareApi = !!(mt && ver >= SHARE_MIN_VER && typeof mt.share === 'function');

    var xhs = window.xhs;
    var syncWinInfo = xhs && xhs.launchOptions && xhs.launchOptions.miniToolEnv && xhs.launchOptions.miniToolEnv.windowInfo;
    var appliedButtons = false;
    if (syncWinInfo) {
      appliedButtons = applyWindowInfoSnapshot(syncWinInfo);
    }

    var asyncButtons = await refreshWindowInfo();
    if (asyncButtons) {
      appliedButtons = true;
    }

    if (mt && !appliedButtons) {
      var fallbackW = window.innerWidth || 390;
      if (!syncWinInfo || !syncWinInfo.safeArea) {
        document.documentElement.style.setProperty('--top-inset', '44px');
      }
      document.documentElement.style.setProperty(
        '--right-capsule-offset',
        computeRightOffsetForCapsule(fallbackW, fallbackW - 96) + 'px'
      );
      setTimeout(function () { refreshWindowInfo(); }, 180);
      setTimeout(function () { refreshWindowInfo(); }, 500);
    } else if (!mt && !appliedButtons) {
      // In Xiaohongshu Creator Platform web simulator iframe, reserve top & right capsule space
      var inIframe = false;
      try {
        inIframe = window.self !== window.top;
      } catch (_err) {
        inIframe = true;
      }
      if (inIframe) {
        var simW = window.innerWidth || 390;
        document.documentElement.style.setProperty('--top-inset', '44px');
        document.documentElement.style.setProperty(
          '--right-capsule-offset',
          computeRightOffsetForCapsule(simW, simW - 96) + 'px'
        );
      }
    }

    if (!state.windowResizeBound) {
      state.windowResizeBound = true;
      window.addEventListener('resize', function () {
        var latestSync = window.xhs && window.xhs.launchOptions && window.xhs.launchOptions.miniToolEnv && window.xhs.launchOptions.miniToolEnv.windowInfo;
        if (latestSync) applyWindowInfoSnapshot(latestSync);
        refreshWindowInfo();
      });
    }
  }

  async function triggerShortHaptic(style) {
    var mt = getMiniTool();
    if (!mt || typeof mt.vibrateShort !== 'function') return;
    var ver = await getClientVersion();
    if (ver < HAPTIC_MIN_VER) return;
    try {
      await mt.vibrateShort({ type: style || 'light' });
    } catch (_err) {}
  }

  async function triggerLongHaptic() {
    var mt = getMiniTool();
    if (!mt || typeof mt.vibrateLong !== 'function') return;
    var ver = await getClientVersion();
    if (ver < HAPTIC_MIN_VER) return;
    try {
      await mt.vibrateLong();
    } catch (_err) {}
  }

  /* ---------- Container & Preview Tab Persistence ---------- */
  function readPreviewWindowState() {
    if (getMiniTool()) return null;
    try {
      var raw = window.name || '';
      if (raw.indexOf(PREVIEW_WINDOW_PREFIX) !== 0) return null;
      return JSON.parse(raw.slice(PREVIEW_WINDOW_PREFIX.length));
    } catch (_err) {
      return null;
    }
  }

  function writePreviewWindowState() {
    if (getMiniTool()) return;
    try {
      var snap = {
        unlockedIds: state.unlockedIds,
        savedTraitsByAnimal: state.savedTraitsByAnimal,
        lastAnimalId: state.lastSavedAnimalId,
        view: state.view === 'result' ? 'result' : 'quiz',
        stepIndex: state.stepIndex,
        answers: state.answers,
        completedQuizAnswers: state.completedQuizAnswers,
        pausedQuiz: state.pausedQuiz,
        currentAnimalId: state.currentResult && state.currentResult.animal ? state.currentResult.animal.id : null,
        currentTraits: state.currentResult ? state.currentResult.traits : null,
        isNewUnlock: state.isNewUnlock
      };
      window.name = PREVIEW_WINDOW_PREFIX + JSON.stringify(snap);
    } catch (_err) {}
  }

  async function loadArchiveFromContainer() {
    var mt = getMiniTool();
    var ver = await getClientVersion();
    if (!mt || ver < STORAGE_MIN_VER || typeof mt.getStorage !== 'function') {
      state.storageReady = false;
      return null;
    }
    try {
      var res = await mt.getStorage({ key: STORAGE_KEY });
      state.storageReady = true;
      if (!res || !res.data) return null;
      return JSON.parse(res.data);
    } catch (_err) {
      state.storageReady = false;
      return null;
    }
  }

  async function saveArchiveToContainer() {
    var mt = getMiniTool();
    var ver = await getClientVersion();
    if (!mt || ver < STORAGE_MIN_VER || typeof mt.setStorage !== 'function') {
      state.storageReady = false;
      return false;
    }
    var payload = {
      unlockedIds: state.unlockedIds,
      savedTraitsByAnimal: state.savedTraitsByAnimal,
      lastAnimalId: state.lastSavedAnimalId
    };
    try {
      var res = await mt.setStorage({
        key: STORAGE_KEY,
        data: JSON.stringify(payload)
      });
      var ok = !!(res && res.errMsg === 'setStorage:ok');
      state.storageReady = ok;
      return ok;
    } catch (_err) {
      state.storageReady = false;
      return false;
    }
  }

  /* ---------- Gyroscope & Pointer Tilt ---------- */
  async function startResultGyro() {
    if (state.gyroActive || prefersReducedMotion()) return;
    var mt = getMiniTool();
    if (!mt || typeof mt.startGyroscope !== 'function' || typeof mt.onGyroscopeChange !== 'function') return;
    var ver = await getClientVersion();
    if (ver < GYRO_MIN_VER) return;
    try {
      var tiltX = 0;
      var tiltY = 0;
      state.gyroHandler = function (res) {
        if (!res || state.view !== 'result') return;
        tiltX = Math.max(-1, Math.min(1, tiltX * 0.85 + (Number(res.y) || 0) * 0.18));
        tiltY = Math.max(-1, Math.min(1, tiltY * 0.85 + (Number(res.x) || 0) * 0.18));
        applyPortraitTilt(tiltX, tiltY);
      };
      mt.onGyroscopeChange(state.gyroHandler);
      await mt.startGyroscope({ interval: 'ui' });
      state.gyroActive = true;
    } catch (_err) {
      state.gyroActive = false;
    }
  }

  async function stopResultGyro() {
    if (!state.gyroActive) return;
    state.gyroActive = false;
    var mt = getMiniTool();
    if (!mt) return;
    try {
      if (typeof mt.offGyroscopeChange === 'function' && state.gyroHandler) {
        mt.offGyroscopeChange(state.gyroHandler);
      }
      if (typeof mt.stopGyroscope === 'function') {
        await mt.stopGyroscope();
      }
    } catch (_err) {}
    state.gyroHandler = null;
  }

  function applyPortraitTilt(nx, ny) {
    var stage = byId('portrait-stage');
    if (!stage) return;
    var sx = Math.round(50 + nx * 30);
    var sy = Math.round(35 + ny * 25);
    stage.style.setProperty('--sheen-x', sx + '%');
    stage.style.setProperty('--sheen-y', sy + '%');
    stage.style.transform = 'perspective(580px) rotateY(' + (nx * 3.5).toFixed(2) + 'deg) rotateX(' + (-ny * 3).toFixed(2) + 'deg)';
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function rememberScrollBeforeModal() {
    state.savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  function restoreScrollAfterModal() {
    var y = state.savedScrollY || 0;
    window.scrollTo(0, y);
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.scrollTo(0, y);
      });
    }
  }

  function showToast(msg) {
    var banner = byId('toast-banner');
    if (!banner) return;
    banner.textContent = msg;
    banner.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      banner.hidden = true;
    }, 2400);
  }

  function findAnimalById(id) {
    for (var i = 0; i < DATA.ANIMALS.length; i++) {
      if (DATA.ANIMALS[i].id === id) return DATA.ANIMALS[i];
    }
    return null;
  }

  function findAnimalByName(name) {
    for (var i = 0; i < DATA.ANIMALS.length; i++) {
      if (DATA.ANIMALS[i].name === name) return DATA.ANIMALS[i];
    }
    return null;
  }

  function findChoiceForQuestion(q, code) {
    if (!q || !code) return null;
    for (var i = 0; i < q.choices.length; i++) {
      if (q.choices[i].code === code) return q.choices[i];
    }
    return null;
  }

  function getSelectedNoteForStep(stepIdx) {
    var q = DATA.QUESTIONS[stepIdx];
    if (!q) return '';
    var picked = findChoiceForQuestion(q, state.answers[q.id]);
    return picked ? picked.note : '';
  }

  function cloneAnswers(src) {
    var out = {};
    if (!src) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      out[keys[i]] = src[keys[i]];
    }
    return out;
  }

  function cloneTraits(src) {
    if (!src) return null;
    return {
      clingy: src.clingy,
      boundary: src.boundary,
      spicy: src.spicy,
      nocturnal: src.nocturnal
    };
  }

  function updateCodexCounter() {
    var label = byId('codex-count-label');
    if (label) {
      label.textContent = '图鉴 ' + state.unlockedIds.length + '/' + DATA.ANIMALS.length;
    }
    var resCodexBtn = byId('btn-result-codex');
    if (resCodexBtn) {
      resCodexBtn.textContent = '动物系图鉴 ' + state.unlockedIds.length + '/' + DATA.ANIMALS.length;
    }
  }

  function countAnswered() {
    var n = 0;
    for (var i = 0; i < DATA.QUESTIONS.length; i++) {
      if (state.answers[DATA.QUESTIONS[i].id]) n += 1;
    }
    return n;
  }

  /* ---------- Resident Bottom Typewriter + Harmonized Flip Cadence ---------- */
  function clearPendingAdvance() {
    if (state.pendingAdvanceTimer) {
      clearTimeout(state.pendingAdvanceTimer);
      state.pendingAdvanceTimer = null;
    }
    state.pendingAdvanceFn = null;
    var skipEl = byId('observer-skip-hint');
    if (skipEl) skipEl.hidden = true;
  }

  function stopTypewriter(flushFull) {
    if (state.typeTimer) {
      clearTimeout(state.typeTimer);
      state.typeTimer = null;
    }
    var typedEl = byId('observer-typed');
    var caretEl = byId('observer-caret');
    var avatarBox = byId('observer-avatar-box');
    if (flushFull && state.typeFullText && typedEl) {
      typedEl.textContent = state.typeFullText;
    }
    if (caretEl) caretEl.classList.remove('is-typing');
    if (avatarBox) avatarBox.classList.remove('is-speaking');
  }

  function flushPendingAdvanceNow() {
    if (!state.pendingAdvanceFn) return false;
    var fn = state.pendingAdvanceFn;
    stopTypewriter(true);
    clearPendingAdvance();
    fn();
    return true;
  }

  function streamObserverNote(text, instant, onDone) {
    var target = text || '';
    state.typeFullText = target;
    var typedEl = byId('observer-typed');
    var caretEl = byId('observer-caret');
    var avatarBox = byId('observer-avatar-box');
    if (!typedEl) {
      if (onDone) onDone();
      return;
    }

    if (state.typeTimer) {
      clearTimeout(state.typeTimer);
      state.typeTimer = null;
    }

    if (instant || prefersReducedMotion()) {
      typedEl.textContent = target;
      if (caretEl) caretEl.classList.remove('is-typing');
      if (avatarBox) avatarBox.classList.remove('is-speaking');
      if (onDone) onDone();
      return;
    }

    var chars = Array.from(target);
    var idx = 0;
    typedEl.textContent = '';
    if (caretEl) caretEl.classList.add('is-typing');
    if (avatarBox) avatarBox.classList.add('is-speaking');

    function tick() {
      idx += 1;
      typedEl.textContent = chars.slice(0, idx).join('');
      if (idx >= chars.length) {
        stopTypewriter(true);
        if (onDone) onDone();
        return;
      }
      var lastCh = chars[idx - 1];
      var delay = lastCh === '，' || lastCh === '、' ? 65 : 19;
      state.typeTimer = setTimeout(tick, delay);
    }

    state.typeTimer = setTimeout(tick, 18);
  }

  /* ---------- Center-Converging 5-Card Watercolor Stage ---------- */
  function renderPeekAndTendency() {
    var answered = countAnswered();
    var stripEl = byId('peek-strip');
    var pillEl = byId('peek-status-pill');
    var subEl = byId('quiz-intro-sub');
    var obsAvatar = byId('observer-avatar-img');
    var obsTitle = byId('observer-title');

    // Auto-collapse intro marketing subtitle after Q1 so Q2-Q7 breathe cleanly!
    if (subEl) {
      subEl.hidden = state.stepIndex > 0 || answered > 0;
    }

    var displaySlots = [];
    var roleClasses = [];

    if (answered === 0) {
      for (var s = 0; s < DATA.SHOWCASE_IDS.length; s++) {
        var found = findAnimalById(DATA.SHOWCASE_IDS[s]);
        if (found) {
          displaySlots.push(found);
          roleClasses.push('');
        }
      }
      if (pillEl) pillEl.textContent = '附顺毛说明书';
      var defaultFox = findAnimalById('redfox');
      if (defaultFox && obsAvatar && obsAvatar.getAttribute('src') !== defaultFox.image) {
        obsAvatar.setAttribute('src', defaultFox.image);
      }
      if (obsTitle) obsTitle.textContent = '观察室手记 · 赤狐系记录员';
    } else {
      var rankedInfo = DATA.rankCandidates(state.answers);
      var r = rankedInfo.ranked;
      // Spatial center-convergence order: [rank 3, rank 1 (2nd), rank 0 (#1 CENTER!), rank 2 (3rd), rank 4]
      displaySlots = [
        r[3].animal,
        r[1].animal,
        r[0].animal,
        r[2].animal,
        r[4].animal
      ];
      roleClasses = [
        ' is-flank',
        ' is-top2',
        ' is-top1',
        ' is-top2',
        ' is-flank'
      ];

      if (pillEl) {
        pillEl.textContent = answered >= 5 ? '轮廓已清晰' : '正在靠近你';
      }
      var leadAnimal = r[0].animal;
      if (obsAvatar && obsAvatar.getAttribute('src') !== leadAnimal.image) {
        obsAvatar.setAttribute('src', leadAnimal.image);
      }
      if (obsTitle) {
        obsTitle.textContent = '观察室手记 · ' + leadAnimal.name + '靠近中';
      }
    }

    if (stripEl) {
      var existingCards = stripEl.querySelectorAll('.peek-mini-card');
      if (existingCards.length === displaySlots.length) {
        for (var u = 0; u < displaySlots.length; u++) {
          var slotItem = displaySlots[u];
          var cardNode = existingCards[u];
          cardNode.className = 'peek-mini-card' + roleClasses[u];
          var imgNode = cardNode.querySelector('.peek-art-img');
          var nameNode = cardNode.querySelector('.peek-name');
          if (imgNode && imgNode.getAttribute('src') !== slotItem.image) {
            imgNode.setAttribute('src', slotItem.image);
            imgNode.setAttribute('alt', slotItem.name);
          }
          if (nameNode && nameNode.textContent !== slotItem.name) {
            nameNode.textContent = slotItem.name;
          }
        }
      } else {
        var cardsHtml = '';
        for (var i = 0; i < displaySlots.length; i++) {
          var item = displaySlots[i];
          var cls = 'peek-mini-card' + roleClasses[i];
          cardsHtml +=
            '<div class="' + cls + '">' +
              '<div class="peek-art-wrap">' +
                '<img class="peek-art-img" src="' + item.image + '" alt="' + item.name + '" />' +
              '</div>' +
              '<span class="peek-name">' + item.name + '</span>' +
            '</div>';
        }
        stripEl.innerHTML = cardsHtml;
      }
    }
  }

  function updateProgressBar(stepIdx) {
    var total = DATA.QUESTIONS.length;
    var pct = Math.round(((stepIdx + 1) / total) * 100);
    var fill = byId('progress-rail-fill');
    if (fill) {
      fill.style.width = pct + '%';
    }
  }

  function renderQuizStep(options) {
    var opts = options || {};
    var q = DATA.QUESTIONS[state.stepIndex];
    if (!q) return;

    byId('quiz-view').hidden = false;
    byId('unbox-view').hidden = true;
    byId('result-view').hidden = true;

    var resumeStrip = byId('resume-strip');
    if (state.stepIndex === 0 && countAnswered() === 0 && state.lastSavedAnimalId) {
      var prevAnimal = findAnimalById(state.lastSavedAnimalId);
      if (prevAnimal) {
        byId('resume-animal-name').textContent = '上次测出：' + prevAnimal.name;
        resumeStrip.hidden = false;
      } else {
        resumeStrip.hidden = true;
      }
    } else {
      resumeStrip.hidden = true;
    }

    renderPeekAndTendency();
    updateProgressBar(state.stepIndex);

    byId('step-num-label').textContent = q.num + ' / 07';
    if (byId('scene-topic-label')) {
      byId('scene-topic-label').textContent = q.topic || '';
    }
    byId('question-scene').textContent = q.scene;

    var list = byId('choices-list');
    var currentPick = state.answers[q.id] || '';
    var html = '';
    for (var i = 0; i < q.choices.length; i++) {
      var c = q.choices[i];
      var pickedClass = currentPick === c.code ? ' is-picked' : '';
      html +=
        '<button type="button" class="choice-slip' + pickedClass + '" data-choice="' + c.code + '">' +
          '<span class="choice-code">' + c.code + '</span>' +
          '<span class="choice-body">' +
            '<span class="choice-title">' + (c.title || '') + '</span>' +
            '<span class="choice-text">' + c.text + '</span>' +
          '</span>' +
          '<span class="choice-check" aria-hidden="true">✓</span>' +
        '</button>';
    }
    list.innerHTML = html;

    if (!opts.preserveNote) {
      var existingNote = getSelectedNoteForStep(state.stepIndex);
      if (opts.noteText) {
        streamObserverNote(opts.noteText, !!opts.instantNote);
      } else if (existingNote) {
        streamObserverNote(existingNote, true);
      } else if (state.stepIndex === 0 && countAnswered() === 0) {
        streamObserverNote('选一个最贴近你平时下意识反应的选项，我边看边给你记下性格线索。', true);
      }
    }

    var prevBtn = byId('btn-prev-step');
    var nextBtn = byId('btn-next-step');
    if (state.stepIndex === 0) prevBtn.classList.add('is-invisible');
    else prevBtn.classList.remove('is-invisible');
    if (!currentPick) {
      nextBtn.classList.add('is-invisible');
    } else {
      nextBtn.textContent = state.stepIndex + 1 >= DATA.QUESTIONS.length ? '看结果 ›' : '下一题 ›';
      nextBtn.classList.remove('is-invisible');
    }
  }

  function transitionToStep(nextIdx, options) {
    var opts = options || {};
    if (prefersReducedMotion()) {
      state.stepIndex = nextIdx;
      renderQuizStep(opts);
      state.locked = false;
      writePreviewWindowState();
      return;
    }
    var qStage = byId('question-stage');
    qStage.classList.add('is-turning-out');
    setTimeout(function () {
      state.stepIndex = nextIdx;
      renderQuizStep(opts);
      writePreviewWindowState();
      qStage.classList.remove('is-turning-out');
      qStage.classList.add('is-turning-in');
      setTimeout(function () {
        qStage.classList.remove('is-turning-in');
        state.locked = false;
      }, 130);
    }, 130);
  }

  async function handleChoiceTap(code) {
    if (state.view !== 'quiz') return;

    // Repeat tap on the SAME picked option skips ahead; tapping a DIFFERENT option switches choice immediately!
    if (state.pendingAdvanceFn) {
      var curQ = DATA.QUESTIONS[state.stepIndex];
      var prevPicked = curQ ? state.answers[curQ.id] : '';
      if (code === prevPicked) {
        flushPendingAdvanceNow();
        return;
      }
      clearPendingAdvance();
      stopTypewriter(false);
      state.locked = false;
    }
    if (state.locked) return;

    var q = DATA.QUESTIONS[state.stepIndex];
    if (!q) return;

    var chosen = findChoiceForQuestion(q, code);
    if (!chosen) return;

    state.locked = true;
    state.answers[q.id] = code;
    writePreviewWindowState();

    var buttons = byId('choices-list').querySelectorAll('.choice-slip');
    for (var b = 0; b < buttons.length; b++) {
      var btn = buttons[b];
      if (btn.getAttribute('data-choice') === code) {
        btn.classList.add('is-picked');
      } else {
        btn.classList.remove('is-picked');
      }
    }

    triggerShortHaptic('light');
    renderPeekAndTendency();

    var isFinalQuestion = state.stepIndex + 1 >= DATA.QUESTIONS.length;
    var advanceAction = function () {
      clearPendingAdvance();
      if (!isFinalQuestion) {
        // Keep the finished observation visible in the resident bottom bar as the next question enters!
        transitionToStep(state.stepIndex + 1, { preserveNote: true });
      } else {
        finishQuizAndReveal();
      }
    };

    if (prefersReducedMotion()) {
      streamObserverNote(chosen.note, true);
      advanceAction();
      return;
    }

    state.pendingAdvanceFn = advanceAction;
    var skipEl = byId('observer-skip-hint');
    if (skipEl) {
      skipEl.textContent = isFinalQuestion ? '轻点揭晓结果 ›' : '轻点切下一题 ›';
      skipEl.hidden = false;
    }

    // Complete typewriter sentence FIRST, hold a calm 340ms beat, THEN flip question card!
    streamObserverNote(chosen.note, false, function () {
      if (!state.pendingAdvanceFn) return;
      state.pendingAdvanceTimer = setTimeout(function () {
        if (state.pendingAdvanceFn) {
          var fn = state.pendingAdvanceFn;
          clearPendingAdvance();
          fn();
        }
      }, 340);
    });
  }

  async function finishQuizAndReveal() {
    clearPendingAdvance();
    stopTypewriter(true);
    state.completedQuizAnswers = cloneAnswers(state.answers);

    var resolved = DATA.resolveAnimal(state.answers);
    state.currentResult = resolved;
    state.viewingSnapshotIntro = false;
    state.traitsFromQuiz = true;
    state.pausedQuiz = null;
    state.postersCache = null;
    state.postersAnimalId = null;

    var animalId = resolved.animal.id;
    var isNew = state.unlockedIds.indexOf(animalId) === -1;
    if (isNew) {
      state.unlockedIds.push(animalId);
    }
    state.savedTraitsByAnimal[animalId] = cloneTraits(resolved.traits);
    state.isNewUnlock = isNew;
    state.lastSavedAnimalId = animalId;
    updateCodexCounter();

    if (byId('unbox-preview-img')) {
      byId('unbox-preview-img').setAttribute('src', resolved.animal.image);
    }

    if (prefersReducedMotion()) {
      state.view = 'result';
      state.locked = false;
      renderResultView(true, false);
      writePreviewWindowState();
      await saveArchiveToContainer();
      return;
    }

    await saveArchiveToContainer();

    state.view = 'unbox';
    byId('quiz-view').hidden = true;
    byId('unbox-view').hidden = false;
    byId('result-view').hidden = true;
    triggerLongHaptic();

    setTimeout(function () {
      state.view = 'result';
      state.locked = false;
      renderResultView(true, true);
      writePreviewWindowState();
    }, 620);
  }

  function renderSnapshotAndPairBanners(animal) {
    var snapBanner = byId('snapshot-friend-banner');
    var pairBanner = byId('pair-chemistry-banner');
    if (snapBanner) snapBanner.hidden = true;
    if (pairBanner) {
      pairBanner.hidden = true;
      pairBanner.classList.remove('is-rival');
    }

    var friendAnimal = state.snapshotSourceAnimalId ? findAnimalById(state.snapshotSourceAnimalId) : null;
    if (!friendAnimal) return;

    if (state.viewingSnapshotIntro) {
      if (snapBanner) {
        byId('snapshot-friend-meta').textContent = '正在蹲合拍的「' + friendAnimal.bestMatch + '」';
        byId('snapshot-friend-desc').textContent =
          '来自评论区小伙伴【' + friendAnimal.name + '】的顺毛说明书，快测测你和 TA 是天生合拍还是欢喜冤家？';
        snapBanner.hidden = false;
      }
      return;
    }

    if (state.completedQuizAnswers && pairBanner) {
      var badgeEl = byId('pair-chemistry-badge');
      var textEl = byId('pair-chemistry-text');
      if (animal.name === friendAnimal.bestMatch) {
        badgeEl.textContent = '天生合拍彩蛋 · 蹲到正主啦';
        textEl.textContent =
          '你测出【' + animal.name + '】，恰好就是评论区小伙伴【' + friendAnimal.name + '】苦苦蹲守的合拍搭子（' + friendAnimal.bestMatchNote + '）！';
      } else if (animal.name === friendAnimal.rivalMatch) {
        pairBanner.classList.add('is-rival');
        badgeEl.textContent = '欢喜冤家彩蛋 · 宿命碰头';
        textEl.textContent =
          '你测出【' + animal.name + '】，竟然撞上评论区小伙伴【' + friendAnimal.name + '】的欢喜冤家（' + friendAnimal.rivalNote + '）！';
      } else if (animal.id === friendAnimal.id) {
        badgeEl.textContent = '同款动物系彩蛋 · 默契同类';
        textEl.textContent =
          '巧了！你和评论区小伙伴同属【' + animal.name + '】，不用多解释也能秒懂彼此的分寸感。';
      } else {
        badgeEl.textContent = '跨系偶遇彩蛋 · 性格对照';
        textEl.textContent =
          '你是【' + animal.name + '】，评论区小伙伴是【' + friendAnimal.name + '】，快带卡回评论区认个门吧！';
      }
      pairBanner.hidden = false;
    }
  }

  function renderResultView(scrollToTop, animateSeal) {
    if (!state.currentResult) return;
    clearPendingAdvance();
    stopTypewriter(true);
    var animal = state.currentResult.animal;
    var traits = state.currentResult.traits;

    byId('quiz-view').hidden = true;
    byId('unbox-view').hidden = true;
    byId('result-view').hidden = false;

    var returnBar = byId('midquiz-return-bar');
    var restartBtn = byId('btn-restart');
    var editLastBtn = byId('btn-edit-last');

    if (state.pausedQuiz) {
      var qNum = DATA.QUESTIONS[state.pausedQuiz.stepIndex]
        ? DATA.QUESTIONS[state.pausedQuiz.stepIndex].num
        : '01';
      byId('btn-return-quiz').textContent = '‹ 回到第 ' + qNum + ' / 07 题继续作答';
      restartBtn.textContent = '‹ 回到第 ' + qNum + ' 题';
      returnBar.hidden = false;
      if (editLastBtn) editLastBtn.hidden = true;
    } else {
      restartBtn.textContent = '重新测一次';
      returnBar.hidden = true;
      if (editLastBtn) {
        editLastBtn.hidden = !state.completedQuizAnswers;
      }
    }

    if (byId('result-code')) byId('result-code').textContent = animal.code || '动物系档案';
    if (byId('result-family')) byId('result-family').textContent = animal.familyLabel || '性格档案';
    byId('result-new-badge').hidden = !state.isNewUnlock;
    byId('result-animal-name').textContent = animal.name;
    byId('result-animal-tag').textContent = animal.tag;

    var pImg = byId('result-portrait-img');
    pImg.setAttribute('src', animal.image);
    pImg.setAttribute('alt', animal.name + '水彩手绘插画');

    var sealEl = byId('result-ink-seal');
    if (sealEl) {
      sealEl.classList.remove('is-stamping');
      if (animateSeal && !prefersReducedMotion()) {
        void sealEl.offsetWidth;
        sealEl.classList.add('is-stamping');
      }
    }

    renderSnapshotAndPairBanners(animal);

    var bipolarSub = byId('bipolar-sub');
    if (bipolarSub) {
      bipolarSub.textContent = state.traitsFromQuiz ? '由刚才 7 道日常反应绘出' : '典型性格倾向参考';
    }

    var pills = animal.pills || [];
    var pillHtml = '';
    for (var k = 0; k < pills.length; k++) {
      var cls = k === 0 ? 'temperament-pill is-accent' : 'temperament-pill';
      pillHtml += '<span class="' + cls + '">' + pills[k] + '</span>';
    }
    byId('result-pills-row').innerHTML = pillHtml;

    // Open Paper Bipolar Temperament Scale
    var maxDist = -1;
    var peakKey = 'clingy';
    for (var p = 0; p < DATA.TRAIT_META.length; p++) {
      var pv = Number(traits[DATA.TRAIT_META[p].key]) || 50;
      if (pv > maxDist) {
        maxDist = pv;
        peakKey = DATA.TRAIT_META[p].key;
      }
    }

    var traitHtml = '';
    for (var i = 0; i < DATA.TRAIT_META.length; i++) {
      var m = DATA.TRAIT_META[i];
      var val = Math.max(12, Math.min(92, Number(traits[m.key]) || 50));
      var isPeak = m.key === peakKey;
      var phrase = DATA.traitToPhrase(m.key, val);
      traitHtml +=
        '<div class="bipolar-row">' +
          '<span class="bipolar-pole">' + m.lowPole + '</span>' +
          '<div class="bipolar-scale-track">' +
            '<span class="bipolar-mid-tick"></span>' +
            '<span class="bipolar-marker' + (isPeak ? ' is-peak' : '') + '" style="left:' + val + '%;"></span>' +
          '</div>' +
          '<span class="bipolar-pole is-right">' + m.highPole + '</span>' +
          '<span class="bipolar-tag' + (isPeak ? ' is-peak' : '') + '">' + phrase + '</span>' +
        '</div>';
    }
    byId('result-traits-block').innerHTML = traitHtml;

    byId('result-summary').textContent = animal.summary;
    byId('result-habit').textContent = animal.habit;
    byId('result-care-guide').textContent = animal.careGuide;
    if (byId('result-donts')) {
      byId('result-donts').textContent = animal.donts || '';
    }

    var bestBtn = byId('result-best-match');
    var bestObj = findAnimalByName(animal.bestMatch);
    byId('result-best-name').textContent = animal.bestMatch;
    if (bestObj && byId('result-best-img')) {
      byId('result-best-img').setAttribute('src', bestObj.image);
    }
    bestBtn.setAttribute('data-companion', animal.bestMatch);
    bestBtn.setAttribute('data-relation', '天生合拍');
    byId('result-best-note').textContent = animal.bestMatchNote;

    var rivalBtn = byId('result-rival-match');
    var rivalObj = findAnimalByName(animal.rivalMatch);
    byId('result-rival-name').textContent = animal.rivalMatch;
    if (rivalObj && byId('result-rival-img')) {
      byId('result-rival-img').setAttribute('src', rivalObj.image);
    }
    rivalBtn.setAttribute('data-companion', animal.rivalMatch);
    rivalBtn.setAttribute('data-relation', '欢喜冤家');
    byId('result-rival-note').textContent = animal.rivalNote;

    var primaryBtn = byId('btn-post-note');
    if (getMiniTool() && typeof getMiniTool().postNote === 'function') {
      primaryBtn.textContent = '一键带双图发小红书笔记';
    } else if (state.hasAlbumApi) {
      primaryBtn.textContent = '生成并存双图到系统相册';
    } else {
      primaryBtn.textContent = '生成双图分享卡（说明书 + 蹲搭子）';
    }

    var commentBtn = byId('btn-comment-match');
    if (commentBtn) {
      commentBtn.textContent = state.hasCommentApi
        ? '带图去评论区蹲「' + animal.bestMatch + '」'
        : '查看「蹲' + animal.bestMatch + '」配对卡';
    }
    updateCodexCounter();

    if (scrollToTop) {
      window.scrollTo(0, 0);
    }
    startResultGyro();
  }

  /* ---------- Poster Rendering & XHS Actions ---------- */
  async function ensurePosters() {
    if (!state.currentResult) return null;
    var curId = state.currentResult.animal.id;
    if (state.postersCache && state.postersAnimalId === curId) {
      return state.postersCache;
    }
    var btn = byId('btn-post-note');
    var origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在绘制两张分享卡…';
    try {
      var cards = await POSTER.renderDualPosters(state.currentResult);
      state.postersCache = cards;
      state.postersAnimalId = curId;
      return cards;
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  async function dataUrlToTempPath(dataUrl) {
    var mt = getMiniTool();
    if (mt && typeof mt.writeTempFile === 'function') {
      try {
        var res = await mt.writeTempFile({ data: dataUrl });
        if (res && res.filePath) return res.filePath;
      } catch (_err) {}
    }
    return null;
  }

  function openPosterSheet(cards, initialIdx) {
    rememberScrollBeforeModal();
    state.activePosterIdx = initialIdx || 0;
    updatePosterSheetTab(cards);
    byId('poster-sheet').hidden = false;
  }

  function closePosterSheet() {
    byId('poster-sheet').hidden = true;
    restoreScrollAfterModal();
  }

  function updatePosterSheetTab(cards) {
    var list = cards || state.postersCache;
    if (!list) return;
    var idx = state.activePosterIdx;
    var singleFrame = byId('poster-single-frame');
    var dualFrame = byId('poster-dual-frame');

    if (idx === 2) {
      singleFrame.hidden = true;
      dualFrame.hidden = false;
      byId('poster-dual-img-0').setAttribute('src', list[0]);
      byId('poster-dual-img-1').setAttribute('src', list[1]);
    } else {
      dualFrame.hidden = true;
      singleFrame.hidden = false;
      byId('poster-preview-img').setAttribute('src', list[idx] || list[0]);
    }

    var tabs = document.querySelectorAll('[data-poster-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var tIdx = Number(tabs[i].getAttribute('data-poster-tab'));
      if (tIdx === idx) {
        tabs[i].classList.add('is-active');
      } else {
        tabs[i].classList.remove('is-active');
      }
    }

    var footRow = byId('poster-foot-actions');
    var actBtn = byId('btn-poster-action');
    var hintEl = byId('poster-save-hint');
    var subRow = byId('poster-sub-actions');
    var subCommentBtn = byId('btn-poster-comment');
    var subAlbumBtn = byId('btn-poster-album');
    var subShareBtn = byId('btn-poster-share');
    var mt = getMiniTool();

    if (mt && typeof mt.postNote === 'function') {
      hintEl.textContent = '已生成两张 3:4 原画分享卡，可发笔记或晒评论区蹲搭子';
      actBtn.textContent = '一键带双图发小红书笔记';
      footRow.hidden = false;
    } else if (state.hasAlbumApi) {
      hintEl.textContent = '已生成两张 3:4 分享图，可一键存入手机相册';
      actBtn.textContent = '保存两张图到系统相册';
      footRow.hidden = false;
    } else if (isDesktopPointer()) {
      hintEl.textContent = '电脑端右键上方图片选「图片另存为」即可存原图 · 小红书内支持发笔记与晒评论区';
      footRow.hidden = true;
    } else {
      hintEl.textContent = '手机端长按上方图片即可存相册 · 小红书内支持发笔记与晒评论区';
      footRow.hidden = true;
    }

    if (subCommentBtn) {
      subCommentBtn.hidden = false;
      subCommentBtn.textContent = state.hasCommentApi
        ? '带图 2 晒评论区蹲搭子'
        : (idx === 1 ? '已切至图 2 搭子卡' : '切到图 2 蹲合拍搭子');
    }
    if (subAlbumBtn) {
      subAlbumBtn.hidden = !(state.hasAlbumApi && mt && typeof mt.postNote === 'function');
    }
    if (subShareBtn) {
      subShareBtn.hidden = !state.hasShareApi;
    }
    if (subRow) {
      subRow.hidden = !!(subCommentBtn && subCommentBtn.hidden && (!subAlbumBtn || subAlbumBtn.hidden) && (!subShareBtn || subShareBtn.hidden));
    }
  }

  async function handleSaveAlbumAction() {
    if (!state.currentResult) return;
    var cards = await ensurePosters();
    if (!cards) return;
    var mt = getMiniTool();
    if (state.hasAlbumApi && mt) {
      try {
        var f1 = (await dataUrlToTempPath(cards[0])) || cards[0];
        var f2 = (await dataUrlToTempPath(cards[1])) || cards[1];
        await mt.saveImageToPhotosAlbum({ filePath: f1 });
        await mt.saveImageToPhotosAlbum({ filePath: f2 });
        showToast('两张分享卡已存进系统相册');
        return;
      } catch (_err) {
        showToast('未获得相册权限，长按上方预览图也可保存');
      }
    }
    openPosterSheet(cards, 0);
  }

  async function handleCommentMatch() {
    if (!state.currentResult) return;
    var cards = await ensurePosters();
    if (!cards) return;
    var animal = state.currentResult.animal;
    var mt = getMiniTool();

    if (state.hasCommentApi && mt) {
      try {
        var tempPath = await dataUrlToTempPath(cards[1]);
        var payload = {
          action: 'post_comment',
          content: '我测出【' + animal.name + '】，评论区有合拍的【' + animal.bestMatch + '】吗？',
          miniToolSnapshotInfo: JSON.stringify({ animalId: animal.id })
        };
        if (tempPath) {
          payload.media_bean = [{ media_type: 'image', cover_image_url: tempPath }];
        }
        await mt.interactionOpenApi({
          payload: payload,
          saveToAlbum: false
        });
        return;
      } catch (_err) {
        showToast('未能拉起评论框，已为你切到搭子配对卡');
      }
    }

    openPosterSheet(cards, 1);
    showToast('已切至图 2「蹲' + animal.bestMatch + '」配对卡');
  }

  async function handleShareFriend() {
    if (!state.currentResult) return;
    var cards = await ensurePosters();
    if (!cards) return;
    var mt = getMiniTool();
    if (state.hasShareApi && mt) {
      try {
        var targetCard = state.activePosterIdx === 1 ? cards[1] : cards[0];
        var tempPath = (await dataUrlToTempPath(targetCard)) || targetCard;
        await mt.share({
          type: 'image',
          imageUrl: tempPath,
          image_resource: tempPath
        });
        return;
      } catch (_err) {
        showToast('分享已取消');
      }
    }
  }

  async function handlePrimaryShare() {
    if (!state.currentResult) return;
    var cards = await ensurePosters();
    if (!cards) return;

    var animal = state.currentResult.animal;
    var mt = getMiniTool();
    if (mt && typeof mt.postNote === 'function') {
      try {
        var p1 = (await dataUrlToTempPath(cards[0])) || cards[0];
        var p2 = (await dataUrlToTempPath(cards[1])) || cards[1];
        await mt.postNote({
          title: ('测出来是' + animal.name + '！附顺毛指南').slice(0, 20),
          content:
            '刚测出我是【' + animal.name + '】：' + animal.tag + '。\n' +
            '怎么哄我：' + animal.careGuide + '\n' +
            '顺便蹲一只合拍的【' + animal.bestMatch + '】，评论区有同款吗？\n' +
            '#动物系测试 #性格测试 #相处说明书',
          pageType: 'photo_publish',
          mediaInfo: {
            image_resources: [{ url: p1 }, { url: p2 }]
          }
        });
        return;
      } catch (_err) {
        showToast('没能拉起发布页，先为你展开双图预览');
      }
    } else if (state.hasAlbumApi && mt) {
      await handleSaveAlbumAction();
      return;
    }

    openPosterSheet(cards, 0);
  }

  /* ---------- Codex Drawer (Related companions stay freely previewable!) ---------- */
  function getCurrentRelationMap() {
    var map = {};
    if (!state.currentResult || !state.currentResult.animal) return map;
    var cur = state.currentResult.animal;
    var best = findAnimalByName(cur.bestMatch);
    var rival = findAnimalByName(cur.rivalMatch);
    if (best) map[best.id] = '天生合拍';
    if (rival) map[rival.id] = '欢喜冤家';
    return map;
  }

  function renderCodexSpotlight(targetAnimal, relationLabel) {
    var spot = byId('companion-spotlight');
    var openFullBtn = byId('btn-spot-open-full');
    if (!targetAnimal) {
      spot.hidden = true;
      state.spotlightAnimalId = null;
      return;
    }
    state.spotlightAnimalId = targetAnimal.id;
    byId('companion-spot-img').setAttribute('src', targetAnimal.image);
    byId('companion-spot-title').textContent =
      (relationLabel ? relationLabel + ' · ' : '') + targetAnimal.name;
    byId('companion-spot-tag').textContent = targetAnimal.tag;
    byId('companion-spot-desc').textContent =
      (relationLabel === '已解锁档案' ? targetAnimal.summary : (targetAnimal.matchIntro || targetAnimal.summary)) +
      ' 哄法：「' + targetAnimal.careGuide + '」';

    var isUnlocked = state.unlockedIds.indexOf(targetAnimal.id) !== -1;
    var alreadyShowingThis =
      state.view === 'result' &&
      state.currentResult &&
      state.currentResult.animal.id === targetAnimal.id;

    if (isUnlocked && alreadyShowingThis) {
      openFullBtn.hidden = false;
      openFullBtn.textContent = '返回这份完整相处说明书 ›';
    } else if (isUnlocked) {
      openFullBtn.hidden = false;
      openFullBtn.textContent =
        state.view === 'quiz'
          ? '打开完整说明书与分享卡（保留答题进度）›'
          : '切换到这份完整相处说明书 ›';
    } else {
      openFullBtn.hidden = true;
    }
    spot.hidden = false;
  }

  function renderCodexGrid(highlightId) {
    var relMap = getCurrentRelationMap();
    var ordered = DATA.ANIMALS.slice().sort(function (a, b) {
      var aRank = state.unlockedIds.indexOf(a.id) !== -1 ? 2 : (relMap[a.id] ? 1 : 0);
      var bRank = state.unlockedIds.indexOf(b.id) !== -1 ? 2 : (relMap[b.id] ? 1 : 0);
      if (aRank !== bRank) return bRank - aRank;
      return 0;
    });

    var html = '';
    for (var i = 0; i < ordered.length; i++) {
      var a = ordered[i];
      var unlocked = state.unlockedIds.indexOf(a.id) !== -1;
      var relRole = relMap[a.id] || '';
      var isHighlighted = highlightId && a.id === highlightId;

      var cardCls = 'codex-card';
      var statusText = '待偶遇';
      if (unlocked) {
        statusText = '已解锁 · 看档案';
      } else if (relRole) {
        cardCls += ' is-related';
        statusText = relRole + ' · 可预览';
      } else {
        cardCls += ' is-locked';
      }
      if (isHighlighted) cardCls += ' is-highlighted';

      html +=
        '<div class="codex-cell">' +
          '<button type="button" class="' + cardCls + '" data-codex-id="' + a.id + '">' +
            '<img class="codex-thumb" src="' + a.image + '" alt="' + a.name + '" />' +
            '<div class="codex-name">' + a.name + '</div>' +
            '<div class="codex-status">' + statusText + '</div>' +
          '</button>' +
        '</div>';
    }
    byId('codex-grid').innerHTML = html;
  }

  function openCodexSheet(companionName, relationLabel) {
    rememberScrollBeforeModal();
    var targetCompanion = companionName ? findAnimalByName(companionName) : null;
    renderCodexSpotlight(targetCompanion, relationLabel);
    renderCodexGrid(targetCompanion ? targetCompanion.id : null);

    byId('codex-hint').textContent =
      '已解锁 ' + state.unlockedIds.length + ' / ' + DATA.ANIMALS.length + ' 种 · 点已解锁或关联卡可看顺毛指南';

    byId('codex-sheet').hidden = false;
    byId('codex-sheet-body').scrollTop = 0;
  }

  function closeCodexSheet() {
    byId('codex-sheet').hidden = true;
    restoreScrollAfterModal();
  }

  function jumpToAnimalResult(animalId, preserveQuizIfActive, fromSnapshotIntro) {
    var target = findAnimalById(animalId);
    if (!target) return;

    if (preserveQuizIfActive && state.view === 'quiz' && (state.stepIndex > 0 || countAnswered() > 0)) {
      state.pausedQuiz = {
        stepIndex: state.stepIndex,
        answers: cloneAnswers(state.answers)
      };
    }

    var matchAnimal = findAnimalByName(target.bestMatch) || DATA.ANIMALS[0];
    var personalTraits = !fromSnapshotIntro ? state.savedTraitsByAnimal[animalId] : null;
    state.viewingSnapshotIntro = !!fromSnapshotIntro;
    state.traitsFromQuiz = !!personalTraits;
    state.currentResult = {
      animal: target,
      matchAnimal: matchAnimal,
      traits: personalTraits ? cloneTraits(personalTraits) : cloneTraits(target.ideal)
    };
    state.postersCache = null;
    state.postersAnimalId = null;
    state.isNewUnlock = false;
    state.view = 'result';
    byId('codex-sheet').hidden = true;
    renderResultView(true, false);
    writePreviewWindowState();
  }

  function returnToPausedQuiz() {
    if (!state.pausedQuiz) return;
    stopResultGyro();
    state.view = 'quiz';
    state.stepIndex = state.pausedQuiz.stepIndex || 0;
    state.answers = cloneAnswers(state.pausedQuiz.answers);
    state.pausedQuiz = null;
    state.locked = false;
    renderQuizStep({ instantNote: true });
    writePreviewWindowState();
    window.scrollTo(0, 0);
  }

  function editLastQuestionFromResult() {
    if (!state.completedQuizAnswers) return;
    stopResultGyro();
    state.view = 'quiz';
    state.stepIndex = DATA.QUESTIONS.length - 1;
    state.answers = cloneAnswers(state.completedQuizAnswers);
    state.pausedQuiz = null;
    state.locked = false;
    renderQuizStep({ instantNote: true });
    writePreviewWindowState();
    window.scrollTo(0, 0);
  }

  function resetQuiz() {
    stopResultGyro();
    clearPendingAdvance();
    stopTypewriter(false);
    state.view = 'quiz';
    state.stepIndex = 0;
    state.answers = {};
    state.completedQuizAnswers = null;
    state.pausedQuiz = null;
    state.viewingSnapshotIntro = false;
    state.locked = false;
    byId('codex-sheet').hidden = true;
    renderQuizStep({ instantNote: true });
    writePreviewWindowState();
    window.scrollTo(0, 0);
  }

  function bindEvents() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && document.activeElement) {
        setTimeout(function () {
          if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
            document.activeElement.classList.add('kb-focus');
          }
        }, 0);
      }
    });
    document.addEventListener('pointerdown', function (e) {
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (btn) btn.classList.remove('kb-focus');
    });

    byId('choices-list').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-choice]') : null;
      if (!btn) return;
      handleChoiceTap(btn.getAttribute('data-choice'));
    });

    byId('observer-bar').addEventListener('click', function () {
      if (state.pendingAdvanceFn) {
        flushPendingAdvanceNow();
      }
    });

    byId('btn-prev-step').addEventListener('click', function () {
      if (state.pendingAdvanceFn) {
        clearPendingAdvance();
        stopTypewriter(true);
        state.locked = false;
      }
      if (state.locked || state.stepIndex <= 0) return;
      state.locked = true;
      // Restores the previous question's actual recorded observation!
      transitionToStep(state.stepIndex - 1, { instantNote: true });
    });

    byId('btn-next-step').addEventListener('click', function () {
      if (state.pendingAdvanceFn) {
        flushPendingAdvanceNow();
        return;
      }
      if (state.locked) return;
      var q = DATA.QUESTIONS[state.stepIndex];
      if (!q || !state.answers[q.id]) return;
      state.locked = true;
      if (state.stepIndex + 1 < DATA.QUESTIONS.length) {
        transitionToStep(state.stepIndex + 1, { instantNote: true });
      } else {
        finishQuizAndReveal();
      }
    });

    byId('btn-resume-result').addEventListener('click', function () {
      if (state.lastSavedAnimalId) {
        jumpToAnimalResult(state.lastSavedAnimalId, false);
      }
    });

    byId('btn-return-quiz').addEventListener('click', returnToPausedQuiz);
    byId('btn-edit-last').addEventListener('click', editLastQuestionFromResult);

    byId('btn-codex').addEventListener('click', function () {
      openCodexSheet(null, null);
    });

    byId('btn-result-codex').addEventListener('click', function () {
      openCodexSheet(null, null);
    });

    byId('btn-close-codex').addEventListener('click', closeCodexSheet);

    byId('btn-spot-open-full').addEventListener('click', function () {
      if (!state.spotlightAnimalId) return;
      var alreadyShowingThis =
        state.view === 'result' &&
        state.currentResult &&
        state.currentResult.animal.id === state.spotlightAnimalId;
      if (alreadyShowingThis) {
        closeCodexSheet();
        return;
      }
      jumpToAnimalResult(state.spotlightAnimalId, true);
    });

    byId('codex-sheet').addEventListener('click', function (e) {
      if (e.target === byId('codex-sheet')) {
        closeCodexSheet();
        return;
      }
      var card = e.target.closest ? e.target.closest('[data-codex-id]') : null;
      if (!card) return;
      var id = card.getAttribute('data-codex-id');
      var found = findAnimalById(id);
      var relMap = getCurrentRelationMap();
      var isUnlocked = state.unlockedIds.indexOf(id) !== -1;

      if (isUnlocked) {
        renderCodexSpotlight(found, '已解锁档案');
        renderCodexGrid(id);
        byId('codex-sheet-body').scrollTop = 0;
      } else if (relMap[id]) {
        renderCodexSpotlight(found, relMap[id]);
        renderCodexGrid(id);
        byId('codex-sheet-body').scrollTop = 0;
      } else {
        showToast('还没测出【' + (found ? found.name : '该动物系') + '】，换几种反应再测就能解锁');
      }
    });

    byId('result-best-match').addEventListener('click', function (e) {
      var btn = e.currentTarget;
      openCodexSheet(btn.getAttribute('data-companion'), btn.getAttribute('data-relation'));
    });

    byId('result-rival-match').addEventListener('click', function (e) {
      var btn = e.currentTarget;
      openCodexSheet(btn.getAttribute('data-companion'), btn.getAttribute('data-relation'));
    });

    byId('btn-post-note').addEventListener('click', handlePrimaryShare);
    byId('btn-comment-match').addEventListener('click', handleCommentMatch);
    byId('btn-start-from-snapshot').addEventListener('click', resetQuiz);
    byId('btn-restart').addEventListener('click', function () {
      if (state.pausedQuiz) {
        returnToPausedQuiz();
        return;
      }
      resetQuiz();
    });

    byId('btn-close-poster').addEventListener('click', closePosterSheet);

    byId('btn-poster-action').addEventListener('click', async function () {
      await handlePrimaryShare();
    });

    byId('btn-poster-comment').addEventListener('click', async function () {
      if (state.hasCommentApi && getMiniTool()) {
        await handleCommentMatch();
      } else {
        state.activePosterIdx = 1;
        updatePosterSheetTab();
      }
    });

    byId('btn-poster-album').addEventListener('click', async function () {
      await handleSaveAlbumAction();
    });

    byId('btn-poster-share').addEventListener('click', async function () {
      await handleShareFriend();
    });

    byId('poster-sheet').addEventListener('click', function (e) {
      if (e.target === byId('poster-sheet')) {
        closePosterSheet();
        return;
      }
      var tab = e.target.closest ? e.target.closest('[data-poster-tab]') : null;
      if (tab) {
        var nextTab = Number(tab.getAttribute('data-poster-tab')) || 0;
        if (nextTab !== state.activePosterIdx) {
          state.activePosterIdx = nextTab;
          updatePosterSheetTab();
        }
      }
    });

    var pStage = byId('portrait-stage');
    var handleStageCoord = function (clientX, clientY) {
      if (prefersReducedMotion()) return;
      var rect = pStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      var ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      applyPortraitTilt(nx, ny);
    };
    pStage.addEventListener('pointermove', function (e) {
      handleStageCoord(e.clientX, e.clientY);
    });
    pStage.addEventListener('pointerleave', function () {
      applyPortraitTilt(0, 0);
    });
    pStage.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) {
        handleStageCoord(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    pStage.addEventListener('touchend', function () {
      applyPortraitTilt(0, 0);
    }, { passive: true });
    pStage.addEventListener('touchcancel', function () {
      applyPortraitTilt(0, 0);
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopResultGyro();
      } else if (state.view === 'result') {
        startResultGyro();
      }
    });
  }

  async function init() {
    detectFlexGap();
    bindEvents();
    await detectContainerCapabilities();

    var saved = await loadArchiveFromContainer();
    var previewSaved = !saved ? readPreviewWindowState() : null;
    var source = saved || previewSaved;
    if (source) {
      if (Array.isArray(source.unlockedIds)) {
        state.unlockedIds = source.unlockedIds;
      }
      if (source.savedTraitsByAnimal && typeof source.savedTraitsByAnimal === 'object') {
        state.savedTraitsByAnimal = source.savedTraitsByAnimal;
      }
      if (source.lastAnimalId && findAnimalById(source.lastAnimalId)) {
        state.lastSavedAnimalId = source.lastAnimalId;
      }
    }
    updateCodexCounter();

    var xhs = window.xhs;
    var snapRaw = xhs && xhs.launchOptions && xhs.launchOptions.miniToolSnapshotInfo;
    if (typeof snapRaw === 'string' && snapRaw.length > 0 && snapRaw.length <= 2048) {
      try {
        var snap = JSON.parse(snapRaw);
        if (snap && snap.animalId && findAnimalById(snap.animalId)) {
          state.snapshotSourceAnimalId = snap.animalId;
          jumpToAnimalResult(snap.animalId, false, true);
          return;
        }
      } catch (_err) {}
    }

    if (previewSaved) {
      if (previewSaved.completedQuizAnswers && typeof previewSaved.completedQuizAnswers === 'object') {
        state.completedQuizAnswers = previewSaved.completedQuizAnswers;
      }
      if (previewSaved.pausedQuiz && typeof previewSaved.pausedQuiz === 'object') {
        state.pausedQuiz = previewSaved.pausedQuiz;
      }
      if (previewSaved.view === 'result' && previewSaved.currentAnimalId) {
        var curAnimal = findAnimalById(previewSaved.currentAnimalId);
        if (curAnimal) {
          var comp = findAnimalByName(curAnimal.bestMatch) || DATA.ANIMALS[0];
          state.currentResult = {
            animal: curAnimal,
            matchAnimal: comp,
            traits: previewSaved.currentTraits || state.savedTraitsByAnimal[curAnimal.id] || cloneTraits(curAnimal.ideal)
          };
          state.traitsFromQuiz = !!(previewSaved.currentTraits || state.savedTraitsByAnimal[curAnimal.id]);
          state.isNewUnlock = !!previewSaved.isNewUnlock;
          state.view = 'result';
          renderResultView(true, false);
          return;
        }
      }
      if (typeof previewSaved.stepIndex === 'number' && previewSaved.stepIndex >= 0 && previewSaved.stepIndex < DATA.QUESTIONS.length) {
        state.stepIndex = previewSaved.stepIndex;
      }
      if (previewSaved.answers && typeof previewSaved.answers === 'object') {
        state.answers = previewSaved.answers;
      }
    }

    renderQuizStep({ instantNote: true });
  }

  init();
})();
