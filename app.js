/* «Крокодил: Москва» — логика игры. Без сборки и зависимостей. */
(function () {
  'use strict';

  // ── Данные и настройки ────────────────────────────────────────────
  var WORDS = (Array.isArray(window.CROCODILE_WORDS) ? window.CROCODILE_WORDS : [])
    .filter(function (w) { return w && typeof w.word === 'string' && w.word.trim(); });
  var BY_WORD = {};
  WORDS.forEach(function (w) { BY_WORD[w.word] = w; });

  var STORAGE_KEY = 'krokodil-moskva:v1';
  var SOUND_KEY = 'krokodil-moskva:sound';
  var DUR = { min: 30, max: 180, step: 15, def: 60 };
  var ROUNDS = { min: 1, max: 10, def: 3 };
  var DEFAULT_NAMES = ['Команда 1', 'Команда 2'];
  var NAME_MAX = 24;

  function $(id) { return document.getElementById(id); }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  // localStorage может быть недоступен (приватный режим, запрет cookie)
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* без сохранения */ } }
  };

  // ── Состояние ─────────────────────────────────────────────────────
  // phase: setup → ready → round → summary → (ready … ) → final
  function freshState(prev) {
    return {
      v: 1,
      phase: 'setup',
      settings: prev ? prev.settings : { names: DEFAULT_NAMES.slice(), duration: DUR.def, rounds: ROUNDS.def },
      scores: [0, 0],
      turn: 0,                       // номер хода с нуля; команда = turn % 2
      used: prev ? prev.used : [],   // уже показанные слова (колода без повторов)
      log: [],                       // слова текущего хода: {w, ok, last}
      current: null,                 // слово на экране
      wordNo: 0,                     // номер слова в ходе
      remaining: 0,                  // мс до конца хода
      fact: null,                    // открыта карточка «А вы знали?» для этого слова
      paused: false,
      restored: false,
      stats: { guessed: 0, skipped: 0 }
    };
  }

  function sanitize(s) {
    var d = freshState();
    if (!s || typeof s !== 'object' || s.v !== 1) return d;
    var st = s.settings || {};
    var names = Array.isArray(st.names) ? st.names : [];
    d.settings = {
      names: [0, 1].map(function (i) { return cleanName(names[i], i); }),
      duration: clamp(Math.round((+st.duration || DUR.def) / DUR.step) * DUR.step, DUR.min, DUR.max),
      rounds: clamp(Math.round(+st.rounds || ROUNDS.def), ROUNDS.min, ROUNDS.max)
    };
    var ok = ['setup', 'ready', 'round', 'summary', 'final'];
    d.phase = ok.indexOf(s.phase) >= 0 ? s.phase : 'setup';
    d.scores = [0, 1].map(function (i) { return Math.max(0, Math.round(+((s.scores || [])[i]) || 0)); });
    d.turn = clamp(Math.round(+s.turn || 0), 0, d.settings.rounds * 2);
    d.used = (Array.isArray(s.used) ? s.used : []).filter(function (w) { return BY_WORD[w]; });
    d.log = (Array.isArray(s.log) ? s.log : []).filter(function (e) { return e && typeof e.w === 'string'; })
      .map(function (e) { return { w: e.w, ok: !!e.ok, last: !!e.last }; });
    d.current = BY_WORD[s.current] ? s.current : null;
    d.wordNo = Math.max(0, Math.round(+s.wordNo || 0));
    d.remaining = clamp(+s.remaining || 0, 0, d.settings.duration * 1000);
    d.fact = BY_WORD[s.fact] ? s.fact : null;
    d.stats = { guessed: Math.max(0, +((s.stats || {}).guessed) || 0), skipped: Math.max(0, +((s.stats || {}).skipped) || 0) };
    if (d.phase === 'round' && !d.current) d.phase = 'ready';
    if (d.phase === 'ready' && d.turn >= d.settings.rounds * 2) d.phase = 'final';
    return d;
  }

  function cleanName(v, i) {
    var t = (typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
    return t || DEFAULT_NAMES[i];
  }

  function load() {
    var raw = store.get(STORAGE_KEY);
    if (!raw) return freshState();
    try { return sanitize(JSON.parse(raw)); } catch (e) { return freshState(); }
  }

  function save() {
    var copy = {};
    for (var k in state) if (Object.prototype.hasOwnProperty.call(state, k)) copy[k] = state[k];
    copy.paused = false; copy.restored = false;
    store.set(STORAGE_KEY, JSON.stringify(copy));
  }

  var state = load();

  // ── Колода: слова не повторяются, пока не закончатся все ─────────
  function drawWord() {
    var used = {};
    state.used.forEach(function (w) { used[w] = true; });
    var pool = WORDS.filter(function (w) { return !used[w.word]; });
    if (!pool.length) {
      // колода закончилась — начинаем новую, но без только что показанного слова
      state.used = [];
      pool = WORDS.filter(function (w) { return w.word !== state.current; });
      if (!pool.length) pool = WORDS.slice();
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    state.used.push(pick.word);
    state.current = pick.word;
    state.wordNo += 1;
    return pick;
  }

  // ── Звук (Web Audio, без файлов) ──────────────────────────────────
  var sound = (function () {
    var ctx = null;
    var on = store.get(SOUND_KEY) !== 'off';
    function audio() {
      if (!on) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
      if (ctx.state === 'suspended' && ctx.resume) { ctx.resume().catch(function () {}); }
      return ctx;
    }
    function tone(freq, at, dur, type, vol) {
      var c = audio(); if (!c) return;
      var t0 = c.currentTime + at;
      var o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    }
    return {
      isOn: function () { return on; },
      setOn: function (v) { on = v; store.set(SOUND_KEY, v ? 'on' : 'off'); if (v) audio(); },
      unlock: function () { audio(); },
      start: function () { tone(523, 0, 0.11, 'triangle', 0.22); tone(784, 0.1, 0.18, 'triangle', 0.22); },
      guess: function () { tone(659, 0, 0.12, 'triangle', 0.26); tone(988, 0.1, 0.2, 'triangle', 0.26); },
      skip: function () { tone(330, 0, 0.12, 'triangle', 0.2); },
      tick: function () { tone(1046, 0, 0.07, 'square', 0.06); },
      end: function () { tone(784, 0, 0.2, 'square', 0.12); tone(587, 0.22, 0.2, 'square', 0.12); tone(392, 0.44, 0.55, 'square', 0.14); }
    };
  })();

  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* нет вибро */ } }

  // ── Экран не гаснет во время игры (Wake Lock API) ────────────────
  var wake = {
    sentinel: null, wanted: false,
    request: function () {
      this.wanted = true;
      if (!('wakeLock' in navigator) || this.sentinel || document.visibilityState !== 'visible') return;
      var self = this;
      navigator.wakeLock.request('screen').then(function (s) {
        self.sentinel = s;
        s.addEventListener('release', function () { self.sentinel = null; });
      }).catch(function () { /* не поддерживается или запрещено */ });
    },
    release: function () {
      this.wanted = false;
      if (this.sentinel) { this.sentinel.release().catch(function () {}); this.sentinel = null; }
    }
  };

  function lockPortrait() {
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(function () {});
    } catch (e) { /* работает только в полноэкранном режиме */ }
  }

  // ── Таймер: считаем от отметки времени, а не по тикам ────────────
  var endAt = 0, tickId = 0, lastSec = -1;

  function timerRunning() { return tickId !== 0; }
  function startTimer() {
    stopTimer();
    if (state.remaining <= 0) { endTurn(); return; }
    endAt = Date.now() + state.remaining;
    lastSec = Math.ceil(state.remaining / 1000);
    tickId = window.setInterval(tick, 100);
    tick();
  }
  function stopTimer() {
    if (tickId) { window.clearInterval(tickId); tickId = 0; }
    if (endAt) { state.remaining = Math.max(0, endAt - Date.now()); endAt = 0; }
  }
  function tick() {
    var rem = Math.max(0, endAt - Date.now());
    state.remaining = rem;
    renderTimer();
    var sec = Math.ceil(rem / 1000);
    if (sec !== lastSec) {
      lastSec = sec;
      if (sec > 0 && sec <= 5) sound.tick();
      if (sec === 10) announce('Осталось 10 секунд');
      save();
    }
    if (rem <= 0) endTurn();
  }

  // ── Действия ─────────────────────────────────────────────────────
  var lastTap = 0;
  function debounce(ms) { var now = Date.now(); if (now - lastTap < ms) return false; lastTap = now; return true; }
  function team() { return state.turn % 2; }
  function totalTurns() { return state.settings.rounds * 2; }

  function startGame() {
    var names = [cleanName($('team1').value, 0), cleanName($('team2').value, 1)];
    var prev = state;
    state = freshState(prev);
    state.settings.names = names;
    state.phase = 'ready';
    preloadPhotos();
    sound.unlock();
    lockPortrait();
    wake.request();
    save();
    render(true);
  }

  function beginTurn() {
    if (!debounce(400)) return;
    state.phase = 'round';
    state.log = [];
    state.wordNo = 0;
    state.fact = null;
    state.remaining = state.settings.duration * 1000;
    drawWord();
    sound.unlock();
    sound.start();
    wake.request();
    save();
    render(true);
    startTimer();
  }

  function guessed() {
    if (!timerRunning() || state.fact || !debounce(350)) return;
    stopTimer();
    state.scores[team()] += 1;
    state.stats.guessed += 1;
    state.log.push({ w: state.current, ok: true, last: false });
    state.fact = state.current;
    sound.guess();
    vibrate(30);
    save();
    renderRound();
    openFact();
  }

  function nextAfterFact() {
    if (!debounce(300)) return;
    state.fact = null;
    closeSheet('factSheet');
    drawWord();
    save();
    renderRound(true);
    startTimer();
  }

  function skipped() {
    if (!timerRunning() || state.fact || !debounce(350)) return;
    state.log.push({ w: state.current, ok: false, last: false });
    state.stats.skipped += 1;
    drawWord();
    sound.skip();
    save();
    renderRound(true);
  }

  function pause(restored) {
    stopTimer();
    state.paused = true;
    state.restored = !!restored;
    save();
    openPause();
  }

  function resume() {
    if (!debounce(300)) return;
    state.paused = false;
    state.restored = false;
    closeSheet('pauseSheet');
    sound.unlock();
    wake.request();
    startTimer();
  }

  function endTurn() {
    stopTimer();
    state.remaining = 0;
    if (state.current && !state.fact) {
      state.log.push({ w: state.current, ok: false, last: true });
    }
    state.current = null;
    state.fact = null;
    state.phase = 'summary';
    sound.end();
    vibrate([250, 120, 250, 120, 400]);
    save();
    closeSheet('factSheet');
    closeSheet('pauseSheet');
    render(true);
    announce('Время вышло');
  }

  function toggleLog(i) {
    var e = state.log[i];
    if (!e) return;
    e.ok = !e.ok;
    state.scores[team()] = Math.max(0, state.scores[team()] + (e.ok ? 1 : -1));
    state.stats.guessed = Math.max(0, state.stats.guessed + (e.ok ? 1 : -1));
    // слово «не успели» в пропуски не входило, поэтому его не вычитаем
    if (!e.last) state.stats.skipped = Math.max(0, state.stats.skipped + (e.ok ? -1 : 1));
    save();
    renderSummary();
    var btn = document.querySelector('[data-log="' + i + '"]');
    if (btn) btn.focus();
  }

  function nextTurn() {
    if (!debounce(400)) return;
    state.turn += 1;
    state.log = [];
    state.wordNo = 0;
    state.phase = state.turn >= totalTurns() ? 'final' : 'ready';
    if (state.phase === 'final') { wake.release(); sound.start(); }
    save();
    render(true);
  }

  function endGame() {
    if (!window.confirm('Закончить игру? Текущий счёт пропадёт.')) return;
    stopTimer();
    closeSheet('pauseSheet');
    closeSheet('factSheet');
    state = freshState(state);
    wake.release();
    save();
    render(true);
  }

  function playAgain() {
    state = freshState(state);
    wake.release();
    save();
    render(true);
  }

  // ── Отрисовка ────────────────────────────────────────────────────
  var SCREENS = ['setup', 'ready', 'round', 'summary', 'final'];
  var shownPhase = null;

  function render(focus) {
    SCREENS.forEach(function (p) { $('screen-' + p).hidden = p !== state.phase; });
    $('footer').hidden = state.phase === 'round';
    if (state.phase === 'setup') renderSetup();
    if (state.phase === 'ready') renderReady();
    if (state.phase === 'round') renderRound(true);
    if (state.phase === 'summary') renderSummary();
    if (state.phase === 'final') renderFinal();
    if (state.phase !== shownPhase) {
      shownPhase = state.phase;
      window.scrollTo(0, 0);
      if (focus) {
        var h = document.querySelector('#screen-' + state.phase + ' [tabindex="-1"]');
        if (h) h.focus({ preventScroll: true });
      }
    }
  }

  function renderSetup() {
    var s = state.settings;
    if (document.activeElement !== $('team1')) $('team1').value = s.names[0];
    if (document.activeElement !== $('team2')) $('team2').value = s.names[1];
    $('durValue').innerHTML = s.duration + ' <small>сек</small>';
    $('roundsValue').textContent = String(s.rounds);
    $('roundsHint').textContent = 'Каждая команда сыграет ' + s.rounds + ' ' + plural(s.rounds, 'раз', 'раза', 'раз');
    setStepper('duration', s.duration <= DUR.min, s.duration >= DUR.max);
    setStepper('rounds', s.rounds <= ROUNDS.min, s.rounds >= ROUNDS.max);
    var n = WORDS.length;
    $('wordCount').textContent = n + ' ' + plural(n, 'слово', 'слова', 'слов');
    $('wordsError').hidden = n > 0;
    $('startBtn').disabled = n === 0;
  }

  function setStepper(key, atMin, atMax) {
    document.querySelectorAll('[data-step="' + key + '"]').forEach(function (b) {
      b.disabled = b.getAttribute('data-dir') === '-1' ? atMin : atMax;
    });
  }

  function scoreHTML(activeTeam, winner) {
    return [0, 1].map(function (i) {
      var cls = 'score__cell team-' + (i + 1) + (i === activeTeam ? ' is-active' : '') + (i === winner ? ' is-winner final__cell' : '');
      return '<div class="' + cls + '"><span class="score__name"></span><span class="score__num"></span></div>';
    }).join('');
  }
  function fillScore(el, activeTeam) {
    el.innerHTML = scoreHTML(activeTeam);
    var cells = el.children;
    for (var i = 0; i < 2; i++) {
      cells[i].querySelector('.score__name').textContent = state.settings.names[i];
      cells[i].querySelector('.score__num').textContent = String(state.scores[i]);
      cells[i].setAttribute('aria-label', state.settings.names[i] + ': ' + state.scores[i] + ' ' + plural(state.scores[i], 'очко', 'очка', 'очков'));
      cells[i].setAttribute('role', 'group');
    }
  }

  function renderReady() {
    var t = team();
    var scr = $('screen-ready');
    scr.classList.toggle('team-2', t === 1);
    $('readyRound').textContent = 'Круг ' + (Math.floor(state.turn / 2) + 1) + ' из ' + state.settings.rounds;
    $('readyTeam').textContent = state.settings.names[t];
    fillScore($('readyScore'), t);
  }

  function renderRound(newWord) {
    var t = team();
    fillScore($('roundScore'), t);
    var w = BY_WORD[state.current];
    if (w) {
      var el = $('word');
      if (el.textContent !== w.word) {
        el.textContent = w.word;
        if (newWord) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); }
      }
      $('wordCat').textContent = w.category || 'Москва';
      setPhoto(w);
      $('wordNum').textContent = '№ ' + state.wordNo;
      fitWord();
    }
    renderTimer();
    // восстановление после перезагрузки/паузы
    if (state.fact) openFact();
    else if (state.paused) openPause();
  }

  function renderTimer() {
    var rem = state.remaining;
    var sec = Math.ceil(rem / 1000);
    var m = Math.floor(sec / 60), s = sec % 60;
    $('timer').textContent = m + ':' + (s < 10 ? '0' : '') + s;
    var total = state.settings.duration * 1000;
    $('barFill').style.transform = 'scaleX(' + (total ? clamp(rem / total, 0, 1) : 0) + ')';
    var scr = $('screen-round');
    scr.classList.toggle('is-low', sec <= 10);
    scr.classList.toggle('is-critical', sec <= 5 && timerRunning());
  }

  // фото на фоне карточки (если у слова есть поле photo)
  function setPhoto(w) {
    var url = w && w.photo ? encodeURI(w.photo).replace(/["\\()]/g, '\\$&') : '';
    $('wordPhoto').style.backgroundImage = url ? 'url("' + url + '")' : '';
    $('card').classList.toggle('has-photo', !!url);
  }

  // заранее подгружаем фото, чтобы фон появлялся сразу
  var photosPreloaded = false;
  function preloadPhotos() {
    if (photosPreloaded) return;
    photosPreloaded = true;
    WORDS.forEach(function (w) { if (w.photo) { var im = new Image(); im.decoding = 'async'; im.src = w.photo; } });
  }

  function renderCredits() {
    var list = $('creditsList');
    var withPhoto = WORDS.filter(function (w) { return w.photo && w.photoCredit; });
    $('creditsBox').hidden = !withPhoto.length;
    list.innerHTML = '';
    withPhoto.forEach(function (w) {
      var li = document.createElement('li');
      var title = document.createElement(w.photoSource ? 'a' : 'span');
      title.textContent = w.word;
      if (w.photoSource) { title.href = w.photoSource; title.target = '_blank'; title.rel = 'noopener'; }
      li.appendChild(title);
      li.appendChild(document.createTextNode(' — ' + w.photoCredit));
      list.appendChild(li);
    });
  }

  // подбираем размер шрифта, чтобы слово целиком влезло в карточку
  function fitWord() {
    var el = $('word');
    if (!el.offsetParent) return;
    var card = el.parentNode;
    var root = document.documentElement;
    var size = 56;
    el.style.fontSize = size + 'px';
    // уменьшаем, пока слово не влезет по ширине и весь экран хода — по высоте
    function tooBig() {
      return el.scrollWidth > el.clientWidth + 1 ||
        el.scrollHeight > Math.max(80, card.clientHeight - 130) ||
        root.scrollHeight > window.innerHeight + 1;
    }
    while (size > 24 && tooBig()) {
      size -= 2;
      el.style.fontSize = size + 'px';
    }
  }

  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 8.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  var DASH = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';

  function renderSummary() {
    var t = team();
    var pts = state.log.filter(function (e) { return e.ok; }).length;
    $('sumTeam').textContent = state.settings.names[t];
    $('sumPoints').textContent = '+' + pts;
    $('sumUnit').textContent = plural(pts, 'очко', 'очка', 'очков') + ' за ход';
    var list = $('sumList');
    list.innerHTML = '';
    if (!state.log.length) {
      list.innerHTML = '<li class="words__empty">В этом ходе слов не было.</li>';
    }
    state.log.forEach(function (e, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'word-row';
      b.setAttribute('data-log', String(i));
      b.setAttribute('aria-pressed', e.ok ? 'true' : 'false');
      var stateText = e.ok ? 'угадали' : (e.last ? 'не успели' : 'пропуск');
      b.setAttribute('aria-label', e.w + ': ' + stateText + '. Нажмите, чтобы ' + (e.ok ? 'убрать очко' : 'засчитать очко'));
      b.innerHTML = '<span class="word-row__mark">' + (e.ok ? CHECK : DASH) + '</span><span class="word-row__text"></span><span class="word-row__state"></span>';
      b.querySelector('.word-row__text').textContent = e.w;
      b.querySelector('.word-row__state').textContent = stateText;
      li.appendChild(b);
      list.appendChild(li);
    });
    $('sumHint').hidden = !state.log.length;
    fillScore($('sumScore'), -1);
    var last = state.turn + 1 >= totalTurns();
    var btn = $('nextBtn');
    btn.textContent = last ? 'К итогам игры' : 'Передать ход: ' + state.settings.names[1 - t];
    btn.setAttribute('aria-label', last ? 'Перейти к итогам игры' : 'Передать ход команде ' + state.settings.names[1 - t]);
  }

  function renderFinal() {
    var a = state.scores[0], b = state.scores[1];
    var winner = a === b ? -1 : (a > b ? 0 : 1);
    $('finalLabel').textContent = winner < 0 ? 'Итог игры' : 'Победила команда';
    $('finalTeam').textContent = winner < 0 ? 'Ничья!' : state.settings.names[winner];
    var box = $('finalScore');
    box.innerHTML = scoreHTML(-1, winner);
    for (var i = 0; i < 2; i++) {
      var c = box.children[i];
      c.classList.add('final__cell');
      c.querySelector('.score__name').textContent = state.settings.names[i];
      c.querySelector('.score__num').textContent = String(state.scores[i]);
      c.setAttribute('role', 'group');
      c.setAttribute('aria-label', state.settings.names[i] + ': ' + state.scores[i] + ' ' + plural(state.scores[i], 'очко', 'очка', 'очков'));
    }
    var st = $('finalStats');
    st.innerHTML = '<div><dt>Угадано слов</dt><dd></dd></div><div><dt>Пропущено</dt><dd></dd></div>';
    var dds = st.querySelectorAll('dd');
    dds[0].textContent = String(state.stats.guessed);
    dds[1].textContent = String(state.stats.skipped);
  }

  // ── Всплывающие карточки ─────────────────────────────────────────
  function openFact() {
    var w = BY_WORD[state.fact];
    if (!w) return;
    $('factTeam').textContent = state.settings.names[team()] + ' · счёт ' + state.scores[team()];
    $('factTitle').textContent = w.word;
    $('factText').textContent = w.fact || '';
    $('factCredit').textContent = w.photoCredit ? 'Фото: ' + w.photoCredit : '';
    $('factCredit').hidden = !w.photoCredit;
    openSheet('factSheet', 'factTitle');
  }

  function openPause() {
    $('pauseLabel').textContent = state.restored ? 'Игра восстановлена' : 'Таймер остановлен';
    $('pauseText').textContent = state.restored
      ? 'Страница обновилась, но партия сохранена. Слово скрыто — нажмите «Продолжить», когда будете готовы.'
      : 'Слово скрыто, чтобы его не подсмотрели. Осталось ' + Math.ceil(state.remaining / 1000) + ' ' + plural(Math.ceil(state.remaining / 1000), 'секунда', 'секунды', 'секунд') + '.';
    $('screen-round').classList.add('is-paused');
    openSheet('pauseSheet', 'pauseTitle');
  }

  function openSheet(id, focusId) {
    var el = $(id);
    var wasHidden = el.hidden;
    el.hidden = false;
    setInert(true);
    if (wasHidden) window.setTimeout(function () { $(focusId).focus({ preventScroll: true }); }, 30);
  }
  function closeSheet(id) {
    $(id).hidden = true;
    if (id === 'pauseSheet') $('screen-round').classList.remove('is-paused');
    if ($('factSheet').hidden && $('pauseSheet').hidden) setInert(false);
  }
  function setInert(on) {
    var main = document.querySelector('.app');
    if (on) { main.setAttribute('inert', ''); main.setAttribute('aria-hidden', 'true'); }
    else { main.removeAttribute('inert'); main.removeAttribute('aria-hidden'); }
  }

  function announce(text) {
    var a = $('announcer');
    a.textContent = '';
    window.setTimeout(function () { a.textContent = text; }, 50);
  }

  function renderSound() {
    var on = sound.isOn();
    var b = $('soundBtn');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Выключить звук' : 'Включить звук');
  }

  // ── События ──────────────────────────────────────────────────────
  $('setupForm').addEventListener('submit', function (e) { e.preventDefault(); if (WORDS.length) startGame(); });
  ['team1', 'team2'].forEach(function (id, i) {
    $(id).addEventListener('change', function () { state.settings.names[i] = cleanName($(id).value, i); save(); });
    $(id).addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && id === 'team1') { e.preventDefault(); $('team2').focus(); }
    });
  });
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var key = b.getAttribute('data-step'), dir = +b.getAttribute('data-dir');
      if (key === 'duration') state.settings.duration = clamp(state.settings.duration + dir * DUR.step, DUR.min, DUR.max);
      else state.settings.rounds = clamp(state.settings.rounds + dir, ROUNDS.min, ROUNDS.max);
      save();
      renderSetup();
    });
  });
  $('readyBtn').addEventListener('click', beginTurn);
  $('readyExit').addEventListener('click', endGame);
  $('guessBtn').addEventListener('click', guessed);
  $('skipBtn').addEventListener('click', skipped);
  $('pauseBtn').addEventListener('click', function () { if (timerRunning()) pause(false); });
  $('factNext').addEventListener('click', nextAfterFact);
  $('resumeBtn').addEventListener('click', resume);
  $('pauseExit').addEventListener('click', endGame);
  $('sumList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-log]');
    if (b) toggleLog(+b.getAttribute('data-log'));
  });
  $('nextBtn').addEventListener('click', nextTurn);
  $('againBtn').addEventListener('click', playAgain);
  $('soundBtn').addEventListener('click', function () { sound.setOn(!sound.isOn()); renderSound(); });

  // разблокировка звука на iOS — нужен жест пользователя
  document.addEventListener('pointerdown', function () { sound.unlock(); }, { passive: true });

  // свернули вкладку посреди хода — ставим паузу, чтобы не «съесть» время
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (state.phase === 'round' && timerRunning()) pause(false);
      save();
    } else if (wake.wanted) {
      wake.request();
    }
  });
  window.addEventListener('pagehide', function () { if (timerRunning()) pause(false); save(); });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && state.phase === 'round' && !timerRunning() && !state.fact && $('pauseSheet').hidden) pause(false);
  });

  var resizeT = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeT);
    resizeT = window.setTimeout(function () { if (state.phase === 'round') fitWord(); }, 120);
  });

  // ── Старт ────────────────────────────────────────────────────────
  renderSound();
  renderCredits();
  if (state.phase !== 'setup') preloadPhotos();
  if (state.phase === 'round') {
    // страницу обновили посреди хода: время на паузе, слово скрыто
    state.paused = !state.fact;
    state.restored = true;
  }
  render(false);
  if (state.phase !== 'setup' && state.phase !== 'final') wake.request();

  // офлайн-кэш: после первой загрузки сайт откроется и без интернета
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* без офлайна */ });
    });
  }
})();
