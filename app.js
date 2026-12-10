// Основная логика игры «Нации» (Nations Queens)

(function() {
  const CELL_EMPTY = 0;
  const CELL_CROSS = 1;
  const CELL_NATION = 2;

  const STORAGE_KEY = 'nations_queens_state_v1';

  // Состояние игры
  const state = {
    level: 53,
    score: 8640,
    lives: 3,
    maxLives: 3,
    size: 10,
    grid: [],           // [r][c] -> ID нации (0..9)
    cells: [],          // [r][c] -> CELL_EMPTY | CELL_CROSS | CELL_NATION
    solution: [],       // [r] -> правильная колонка c
    nationOrder: [],    // порядок иконок наций над полем
    history: [],        // стек для отмены хода (Undo)
    boosters: {
      ambassador: 11,   // Посол (открывает правильную позицию нации)
      hint: 5,          // Лампочка (подсвечивает клетку)
      compass: 1        // Компас (проставляет крестики в неверных клетках)
    },
    settings: {
      autoCross: true,
      sound: true,
      strictCheck: false, // Проверять сразу по решению или только по правилам конфликта
      quickPlace: false   // Если true: 1 клик ставит сразу Нацию, правый клик/свайп — крестик
    },
    activeHint: null,   // Объект логической подсказки из window.findLogicalHint
    isDragging: false,
    dragMoved: false,
    dragMode: null,     // 'place_cross' | 'remove_cross'
    dragSnapshotSaved: false,
    startCell: null
  };

  // Элементы DOM
  const els = {};

  function initDOMReferences() {
    els.levelValue = document.getElementById('level-value');
    els.scoreValue = document.getElementById('score-value');
    els.livesContainer = document.getElementById('lives-container');
    els.nationsProgressTab = document.getElementById('nations-progress-tab');
    els.nationTooltip = document.getElementById('nation-tooltip');
    els.gridBoard = document.getElementById('grid-board');

    els.btnBack = document.getElementById('btn-back');
    els.btnSettings = document.getElementById('btn-settings');

    els.btnBoosterAmbassador = document.getElementById('booster-ambassador');
    els.btnBoosterHint = document.getElementById('booster-hint');
    els.btnBoosterCompass = document.getElementById('booster-compass');

    els.badgeAmbassador = document.getElementById('badge-ambassador');
    els.badgeHint = document.getElementById('badge-hint');
    els.badgeCompass = document.getElementById('badge-compass');

    els.btnUndo = document.getElementById('btn-undo');
    els.btnClear = document.getElementById('btn-clear');
    els.btnQuickMode = document.getElementById('btn-quick-mode');
    els.btnLegend = document.getElementById('btn-legend');

    // Модальные окна
    els.modalSettings = document.getElementById('modal-settings');
    els.modalLevels = document.getElementById('modal-levels');
    els.modalWin = document.getElementById('modal-win');
    els.modalLose = document.getElementById('modal-lose');
    els.modalLegend = document.getElementById('modal-legend');

    els.toggleAutoCross = document.getElementById('toggle-auto-cross');
    els.toggleSound = document.getElementById('toggle-sound');
    els.toggleStrict = document.getElementById('toggle-strict');

    // Боковая панель алгоритма и умной подсказки
    els.activeHintCard = document.getElementById('active-hint-card');
    els.hintRuleBadge = document.getElementById('hint-rule-badge');
    els.hintExplanation = document.getElementById('hint-explanation');
    els.btnFindStep = document.getElementById('btn-find-step');
    els.btnApplyHint = document.getElementById('btn-apply-hint');
    els.btnClearHint = document.getElementById('btn-clear-hint');
    els.hintLegendRow = document.getElementById('hint-legend-row');
    els.algoStepsList = document.getElementById('algo-steps-list');
  }

  // SVG крестика
  function getCrossSVG(color = '#FFFFFF') {
    return `
      <svg viewBox="0 0 36 36" class="cell-cross">
        <path d="M8 8 L28 28 M28 8 L8 28"
              stroke="${color}" stroke-width="6.5" stroke-linecap="round" />
      </svg>
    `;
  }

  // Сохранение / загрузка настроек и прогресса
  function saveToStorage() {
    try {
      const payload = {
        level: state.level,
        score: state.score,
        lives: state.lives,
        cells: state.cells,
        boosters: state.boosters,
        settings: state.settings
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data && typeof data.level === 'number') {
        state.level = data.level;
        state.score = typeof data.score === 'number' ? data.score : 8640;
        if (data.boosters) Object.assign(state.boosters, data.boosters);
        if (data.settings) Object.assign(state.settings, data.settings);
        window.SoundFX.setEnabled(state.settings.sound);
        return data;
      }
    } catch (e) {}
    return false;
  }

  // Загрузка уровня
  function loadLevel(levelNumber, useDemo53State = false, savedCells = null) {
    const levelData = window.generateLevelData(levelNumber, useDemo53State);
    state.level = levelData.level;
    state.size = levelData.size;
    state.grid = levelData.grid;
    state.solution = levelData.solution;
    state.nationOrder = levelData.nationOrder;
    state.lives = state.maxLives;
    state.history = [];
    state.activeHint = null;

    if (savedCells && savedCells.length === state.size && savedCells[0].length === state.size) {
      state.cells = savedCells.map(r => [...r]);
    } else {
      state.cells = Array.from({ length: state.size }, () =>
        Array.from({ length: state.size }, () => CELL_EMPTY)
      );

      // Если загружаем стартовое демо 53-го уровня со скриншота:
      // расставляем 9 из 10 наций и все крестики вокруг них, оставляя пустой только (9, 6)!
      if (useDemo53State && levelData.preplacedRows.length > 0) {
        for (let r = 0; r < state.size; r++) {
          for (let c = 0; c < state.size; c++) {
            state.cells[r][c] = CELL_CROSS;
          }
        }
        for (const r of levelData.preplacedRows) {
          const c = state.solution[r];
          state.cells[r][c] = CELL_NATION;
        }
        // Оставляем последнюю решающую клетку (9, 6) пустой, как на скриншоте!
        const lastRow = 9;
        const lastCol = state.solution[lastRow];
        state.cells[lastRow][lastCol] = CELL_EMPTY;
      }
    }

    renderAll();
    updateTooltipByUnplaced();
    saveToStorage();
  }

  // Сохранение снимка поля в историю (для Undo)
  function pushHistory() {
    const snapshot = state.cells.map(row => [...row]);
    state.history.push(snapshot);
    if (state.history.length > 40) state.history.shift();
  }

  // Проверка конфликтов для клетки (r, c)
  function findConflictsForCell(r, c) {
    const conflicts = [];
    const N = state.size;
    const myRegion = state.grid[r][c];

    for (let nr = 0; nr < N; nr++) {
      for (let nc = 0; nc < N; nc++) {
        if (nr === r && nc === c) continue;
        if (state.cells[nr][nc] !== CELL_NATION) continue;

        const sameRow = nr === r;
        const sameCol = nc === c;
        const sameRegion = state.grid[nr][nc] === myRegion;
        const touching = Math.abs(nr - r) <= 1 && Math.abs(nc - c) <= 1;

        if (sameRow || sameCol || sameRegion || touching) {
          conflicts.push([nr, nc]);
        }
      }
    }
    return conflicts;
  }

  // Автоматическая расстановка крестиков вокруг поставленного представителя нации
  function applyAutoCrosses(r, c) {
    const N = state.size;
    const reg = state.grid[r][c];

    for (let i = 0; i < N; i++) {
      if (state.cells[r][i] === CELL_EMPTY) state.cells[r][i] = CELL_CROSS;
      if (state.cells[i][c] === CELL_EMPTY) state.cells[i][c] = CELL_CROSS;
    }

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
          if (state.cells[nr][nc] === CELL_EMPTY) state.cells[nr][nc] = CELL_CROSS;
        }
      }
    }

    for (let nr = 0; nr < N; nr++) {
      for (let nc = 0; nc < N; nc++) {
        if (state.grid[nr][nc] === reg && state.cells[nr][nc] === CELL_EMPTY) {
          state.cells[nr][nc] = CELL_CROSS;
        }
      }
    }
  }

  // Попытка поставить представителя нации в клетку (r, c)
  function tryPlaceNation(r, c) {
    const conflicts = findConflictsForCell(r, c);
    const isWrongBySolution = state.settings.strictCheck && state.solution[r] !== c;

    if (conflicts.length > 0 || isWrongBySolution) {
      window.SoundFX.error();
      state.lives = Math.max(0, state.lives - 1);
      renderLives();

      // Подсвечиваем ошибочные клетки
      const errorCoords = [[r, c], ...conflicts];
      errorCoords.forEach(([er, ec]) => {
        const cellEl = els.gridBoard.querySelector(`[data-r="${er}"][data-c="${ec}"]`);
        if (cellEl) {
          cellEl.classList.remove('cell-error');
          void cellEl.offsetWidth;
          cellEl.classList.add('cell-error');
        }
      });

      const nation = window.NATIONS_DATA[state.grid[r][c]];
      if (conflicts.length > 0) {
        setTooltipText(nation, 'Конфликт правил! Представители наций мешают друг другу');
      } else {
        setTooltipText(nation, 'Неверная клетка для этой нации!');
      }

      if (state.lives <= 0) {
        setTimeout(() => {
          els.modalLose.classList.remove('hidden');
        }, 450);
      }
      saveToStorage();
      return false;
    }

    state.cells[r][c] = CELL_NATION;
    if (state.settings.autoCross) {
      applyAutoCrosses(r, c);
    }
    window.SoundFX.placeNation();

    const nation = window.NATIONS_DATA[state.grid[r][c]];
    setTooltipText(nation, `${nation.name}: ${nation.title} размещён на территории!`);

    state.activeHint = null;
    renderHintPanel();
    renderBoardCells();
    renderProgressTab();
    saveToStorage();
    checkWinCondition();
    return true;
  }

  // Одиночный клик по клетке
  function handleCellClick(r, c) {
    if (state.activeHint) {
      state.activeHint = null;
      renderHintPanel();
    }
    pushHistory();
    const current = state.cells[r][c];

    if (state.settings.quickPlace) {
      // В режиме быстрой посадки: Пусто -> Нация -> Крестик -> Пусто
      if (current === CELL_EMPTY) {
        if (!tryPlaceNation(r, c)) {
          state.history.pop();
        }
      } else if (current === CELL_NATION) {
        state.cells[r][c] = CELL_CROSS;
        window.SoundFX.cross();
        renderBoardCells();
        renderProgressTab();
      } else {
        state.cells[r][c] = CELL_EMPTY;
        window.SoundFX.clear();
        renderBoardCells();
      }
      saveToStorage();
      return;
    }

    // Стандартный цикл Queens: Пусто -> Крестик (X) -> Нация -> Пусто
    if (current === CELL_EMPTY) {
      state.cells[r][c] = CELL_CROSS;
      window.SoundFX.cross();
      renderBoardCells();
    } else if (current === CELL_CROSS) {
      if (!tryPlaceNation(r, c)) {
        // Если ошибка — оставляем крестик
        state.history.pop();
      }
    } else if (current === CELL_NATION) {
      state.cells[r][c] = CELL_EMPTY;
      window.SoundFX.clear();
      renderBoardCells();
      renderProgressTab();
      updateTooltipByUnplaced();
    }
    saveToStorage();
  }

  // Проверка победы
  function checkWinCondition() {
    const N = state.size;
    let placedCount = 0;
    const usedRows = new Set();
    const usedCols = new Set();
    const usedRegions = new Set();
    const positions = [];

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (state.cells[r][c] === CELL_NATION) {
          placedCount++;
          usedRows.add(r);
          usedCols.add(c);
          usedRegions.add(state.grid[r][c]);
          positions.push([r, c]);
        }
      }
    }

    if (placedCount !== N) return false;
    if (usedRows.size !== N || usedCols.size !== N || usedRegions.size !== N) return false;

    // Проверка отсутствия касаний 3x3
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const [r1, c1] = positions[i];
        const [r2, c2] = positions[j];
        if (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1) return false;
      }
    }

    // Победа!
    const reward = 150 + state.lives * 50;
    state.score += reward;
    els.scoreValue.textContent = state.score;
    window.SoundFX.win();

    document.getElementById('win-level-num').textContent = state.level;
    document.getElementById('win-score-bonus').textContent = `+${reward}`;
    setTimeout(() => {
      els.modalWin.classList.remove('hidden');
    }, 320);

    saveToStorage();
    return true;
  }

  // Отрисовка жизней (3 золотые короны)
  function renderLives() {
    let html = '';
    for (let i = 0; i < state.maxLives; i++) {
      const lostClass = i >= state.lives ? 'lost' : '';
      html += `
        <svg viewBox="0 0 36 30" class="life-icon ${lostClass}">
          <path d="M3 24 L6 8 L13 15 L18 4 L23 15 L30 8 L33 24 Z"
                fill="#FFB300" stroke="#B26A00" stroke-width="2" stroke-linejoin="round"/>
          <rect x="4" y="23" width="28" height="4.5" rx="2" fill="#FFA000" stroke="#B26A00" stroke-width="1.5"/>
          <circle cx="18" cy="18" r="2.2" fill="#E53935"/>
          <circle cx="10" cy="19" r="1.6" fill="#FFF8E1"/>
          <circle cx="26" cy="19" r="1.6" fill="#FFF8E1"/>
        </svg>
      `;
    }
    els.livesContainer.innerHTML = html;
  }

  // Отрисовка верхней вкладки с прогрессом наций
  function renderProgressTab() {
    const N = state.size;
    const placedRegions = new Set();

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (state.cells[r][c] === CELL_NATION) {
          placedRegions.add(state.grid[r][c]);
        }
      }
    }

    let html = '';
    for (const regId of state.nationOrder) {
      const nation = window.NATIONS_DATA[regId];
      const isPlaced = placedRegions.has(regId);
      const iconHtml = isPlaced
        ? nation.renderFace()
        : window.renderNationSilhouette(nation);

      html += `
        <div class="nation-progress-item" data-nation-id="${regId}" title="${nation.name} (${nation.title})">
          ${iconHtml}
          <span class="nation-color-dot" style="background-color: ${nation.color};"></span>
        </div>
      `;
    }

    els.nationsProgressTab.innerHTML = html;

    // Клик по иконке нации в прогрессе показывает подсказку о ней и подсвечивает её регион
    els.nationsProgressTab.querySelectorAll('.nation-progress-item').forEach(item => {
      item.addEventListener('click', () => {
        const regId = Number(item.getAttribute('data-nation-id'));
        const nation = window.NATIONS_DATA[regId];
        const status = placedRegions.has(regId) ? 'Уже на карте ✓' : 'Ожидает размещения';
        setTooltipText(nation, `${nation.name} (${nation.title}) — ${status}`);
      });
    });
  }

  function setTooltipText(nation, text) {
    if (!els.nationTooltip) return;
    els.nationTooltip.innerHTML = `
      <span class="nation-tooltip-swatch" style="background-color: ${nation.color};"></span>
      <span>${text}</span>
    `;
  }

  function updateTooltipByUnplaced() {
    const N = state.size;
    const placedRegions = new Set();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (state.cells[r][c] === CELL_NATION) placedRegions.add(state.grid[r][c]);
      }
    }
    const remaining = state.nationOrder.filter(id => !placedRegions.has(id));
    if (remaining.length === 1) {
      const lastNation = window.NATIONS_DATA[remaining[0]];
      setTooltipText(lastNation, `Осталась 1 нация: ${lastNation.name} (${lastNation.title})`);
    } else if (remaining.length > 1) {
      const nextNation = window.NATIONS_DATA[remaining[0]];
      setTooltipText(nextNation, `Разместите все ${N} наций (осталось: ${remaining.length})`);
    } else {
      const firstNation = window.NATIONS_DATA[state.nationOrder[0]];
      setTooltipText(firstNation, `Все ${N} наций успешно размещены!`);
    }
  }

  // Полная отрисовка сетки поля
  function renderBoardGridStructure() {
    const N = state.size;
    els.gridBoard.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    els.gridBoard.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    let html = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const regId = state.grid[r][c];
        const nation = window.NATIONS_DATA[regId];
        html += `
          <div class="grid-cell"
               data-r="${r}"
               data-c="${c}"
               data-nation="${regId}"
               style="background-color: ${nation.color};">
          </div>
        `;
      }
    }
    els.gridBoard.innerHTML = html;
  }

  // Обновление содержимого клеток (крестики и персонажи наций)
  function renderBoardCells() {
    const N = state.size;
    const cellNodes = els.gridBoard.querySelectorAll('.grid-cell');

    cellNodes.forEach(node => {
      const r = Number(node.getAttribute('data-r'));
      const c = Number(node.getAttribute('data-c'));
      const regId = state.grid[r][c];
      const nation = window.NATIONS_DATA[regId];
      const cellState = state.cells[r][c];

      const hint = state.activeHint;
      let isReason = false;
      let isTarget = false;
      if (hint) {
        isReason = hint.reasons && hint.reasons.some(p => p.r === r && p.c === c);
        isTarget = hint.targets && hint.targets.some(p => p.r === r && p.c === c);
      }

      node.classList.toggle('cell-hint-reason', isReason && !isTarget);
      node.classList.toggle('cell-hint-place', isTarget && hint && hint.action === 'place');
      node.classList.toggle('cell-hint-cross', isTarget && hint && (hint.action === 'cross' || hint.action === 'clear'));

      const prevState = Number(node.getAttribute('data-state') || -1);
      if (prevState === cellState) return;
      node.setAttribute('data-state', cellState);

      if (cellState === CELL_EMPTY) {
        node.innerHTML = '';
      } else if (cellState === CELL_CROSS) {
        node.innerHTML = getCrossSVG(nation.crossColor);
      } else if (cellState === CELL_NATION) {
        node.innerHTML = `<div class="cell-nation-wrap">${nation.renderFace()}</div>`;
      }
    });
  }

  function renderBoosters() {
    els.badgeAmbassador.textContent = state.boosters.ambassador;
    els.badgeHint.textContent = state.boosters.hint;
    els.badgeCompass.textContent = state.boosters.compass;

    els.btnBoosterAmbassador.disabled = state.boosters.ambassador <= 0;
    els.btnBoosterHint.disabled = state.boosters.hint <= 0;
    els.btnBoosterCompass.disabled = state.boosters.compass <= 0;
  }

  function renderAll() {
    els.levelValue.textContent = state.level;
    els.scoreValue.textContent = state.score;
    renderLives();
    renderBoardGridStructure();
    renderBoardCells();
    renderProgressTab();
    renderBoosters();
    renderHintPanel();

    els.btnQuickMode.classList.toggle('active-mode', state.settings.quickPlace);
    els.btnQuickMode.textContent = state.settings.quickPlace
      ? '⚡ Быстрый тап: Вкл'
      : '⚡ Быстрый тап: Выкл';
  }

  // Бустер 1: Посол (автоматически ставит представителя незаполненной нации в правильную клетку)
  function useBoosterAmbassador() {
    if (state.boosters.ambassador <= 0) return;

    const N = state.size;
    const unplacedRows = [];
    for (let r = 0; r < N; r++) {
      const solCol = state.solution[r];
      if (state.cells[r][solCol] !== CELL_NATION) {
        unplacedRows.push(r);
      }
    }
    if (unplacedRows.length === 0) return;

    pushHistory();
    state.boosters.ambassador--;
    renderBoosters();
    window.SoundFX.booster();

    const targetRow = unplacedRows[Math.floor(Math.random() * unplacedRows.length)];
    const targetCol = state.solution[targetRow];

    // Убираем возможные неверно поставленные фигурки в этой строке/колонке/регионе
    const targetReg = state.grid[targetRow][targetCol];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (state.cells[r][c] === CELL_NATION) {
          if (r === targetRow || c === targetCol || state.grid[r][c] === targetReg) {
            state.cells[r][c] = CELL_CROSS;
          }
        }
      }
    }

    tryPlaceNation(targetRow, targetCol);
  }

  // Отрисовка списка шагов алгоритма в боковой панели
  function renderAlgorithmStepsList() {
    if (!els.algoStepsList || !window.ALGORITHM_STEPS) return;
    els.algoStepsList.innerHTML = window.ALGORITHM_STEPS.map(step => `
      <div class="algo-step-item" data-rule-id="${step.id}">
        <div class="algo-step-head">
          <span class="algo-step-num">${step.num}</span>
          <span class="algo-step-title">${step.title}</span>
          <span class="algo-step-tag">${step.level}</span>
        </div>
        <div class="algo-step-desc">${step.short}</div>
      </div>
    `).join('');
  }

  // Обновление карточки текущей подсказки и подсветки активного правила в боковой панели
  function renderHintPanel() {
    if (!els.activeHintCard) return;
    const hint = state.activeHint;

    // Снимаем подсветку со всех шагов алгоритма
    if (els.algoStepsList) {
      els.algoStepsList.querySelectorAll('.algo-step-item').forEach(el => {
        const isActive = hint && el.getAttribute('data-rule-id') === hint.ruleId;
        el.classList.toggle('active-rule', !!isActive);
        if (isActive) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    if (!hint) {
      els.activeHintCard.classList.remove('has-hint', 'is-error');
      els.hintRuleBadge.textContent = 'Готов к анализу';
      els.hintExplanation.innerHTML = 'Нажмите <strong>💡 Лампочку</strong> под полем или кнопку ниже — движок найдёт самый простой логический шаг и подсветит клетки.';
      els.btnApplyHint.classList.add('hidden');
      els.btnClearHint.classList.add('hidden');
      els.hintLegendRow.classList.add('hidden');
      return;
    }

    const isErr = hint.ruleId === 'error';
    els.activeHintCard.classList.toggle('has-hint', !isErr);
    els.activeHintCard.classList.toggle('is-error', isErr);
    els.hintRuleBadge.textContent = isErr ? `⚠️ ${hint.ruleTitle}` : `💡 ${hint.ruleTitle}`;
    els.hintExplanation.textContent = hint.explanation;

    if (hint.action === 'place') {
      els.btnApplyHint.textContent = '✓ Поставить нацию';
    } else if (hint.action === 'cross') {
      els.btnApplyHint.textContent = `✓ Вычеркнуть (${hint.targets.length})`;
    } else {
      els.btnApplyHint.textContent = '✓ Исправить';
    }

    els.btnApplyHint.classList.remove('hidden');
    els.btnClearHint.classList.remove('hidden');
    els.hintLegendRow.classList.remove('hidden');
  }

  // Запрос логической подсказки (из кнопки 💡 или из боковой панели)
  function requestLogicalHint(consumeBooster) {
    if (consumeBooster && state.boosters.hint <= 0) return;

    const hint = window.findLogicalHint(state.grid, state.cells, state.solution);
    if (!hint) {
      updateTooltipByUnplaced();
      return;
    }

    if (consumeBooster) {
      state.boosters.hint--;
      renderBoosters();
    }

    state.activeHint = hint;
    window.SoundFX.booster();

    const firstTarget = hint.targets[0];
    if (firstTarget) {
      const nation = window.NATIONS_DATA[state.grid[firstTarget.r][firstTarget.c]];
      setTooltipText(nation, `💡 ${hint.ruleTitle}: ${hint.explanation}`);
    }

    renderHintPanel();
    renderBoardCells();
    saveToStorage();
  }

  // Применение найденного логического шага одной кнопкой
  function applyActiveHint() {
    const hint = state.activeHint;
    if (!hint || !hint.targets || hint.targets.length === 0) return;

    pushHistory();
    state.activeHint = null;

    if (hint.action === 'place') {
      const { r, c } = hint.targets[0];
      tryPlaceNation(r, c);
      renderHintPanel();
      return;
    }

    if (hint.action === 'cross') {
      for (const t of hint.targets) {
        if (state.cells[t.r][t.c] === CELL_EMPTY) {
          state.cells[t.r][t.c] = CELL_CROSS;
        }
      }
      window.SoundFX.cross();
    } else if (hint.action === 'clear') {
      for (const t of hint.targets) {
        state.cells[t.r][t.c] = CELL_EMPTY;
      }
      window.SoundFX.clear();
    }

    renderHintPanel();
    renderBoardCells();
    renderProgressTab();
    updateTooltipByUnplaced();
    saveToStorage();
  }

  // Бустер 2: Лампочка (логическая подсказка с объяснением правила)
  function useBoosterHint() {
    requestLogicalHint(true);
  }

  // Бустер 3: Компас (проставляет крестики в 8 пустых заведомо неверных клетках)
  function useBoosterCompass() {
    if (state.boosters.compass <= 0) return;

    const N = state.size;
    const wrongEmptyCells = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (state.cells[r][c] === CELL_EMPTY && state.solution[r] !== c) {
          wrongEmptyCells.push([r, c]);
        }
      }
    }
    if (wrongEmptyCells.length === 0) return;

    pushHistory();
    state.boosters.compass--;
    renderBoosters();
    window.SoundFX.booster();

    // Перемешиваем и закрываем до 8 клеток крестиками
    for (let i = wrongEmptyCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrongEmptyCells[i], wrongEmptyCells[j]] = [wrongEmptyCells[j], wrongEmptyCells[i]];
    }

    const count = Math.min(8, wrongEmptyCells.length);
    for (let i = 0; i < count; i++) {
      const [r, c] = wrongEmptyCells[i];
      state.cells[r][c] = CELL_CROSS;
    }

    renderBoardCells();
    saveToStorage();
  }

  // Обработка жестов мыши и тача (поддержка и клика, и свайпа для массовых крестиков)
  function bindBoardEvents() {
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastTapTime = 0;
    let lastTapKey = '';
    const DRAG_THRESHOLD_PX = 12;
    const DOUBLE_TAP_GUARD_MS = 130;

    function getCoordsFromPoint(clientX, clientY) {
      const target = document.elementFromPoint(clientX, clientY);
      if (!target) return null;
      const cell = target.closest('.grid-cell');
      if (!cell) return null;
      return {
        r: Number(cell.getAttribute('data-r')),
        c: Number(cell.getAttribute('data-c'))
      };
    }

    function resetDragState() {
      activePointerId = null;
      state.isDragging = false;
      state.dragMoved = false;
      state.dragSnapshotSaved = false;
      state.startCell = null;
      state.dragMode = null;
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (!e.isPrimary) return;
      // Игнорируем второе одновременное касание (мультитач / касание ладонью)
      if (activePointerId !== null) return;

      const cell = e.target && e.target.closest ? e.target.closest('.grid-cell') : null;
      if (!cell) return;

      if (e.pointerType === 'touch') {
        e.preventDefault();
      }

      const coords = {
        r: Number(cell.getAttribute('data-r')),
        c: Number(cell.getAttribute('data-c'))
      };

      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      state.isDragging = true;
      state.dragMoved = false;
      state.dragSnapshotSaved = false;
      state.startCell = coords;

      const startVal = state.cells[coords.r][coords.c];
      state.dragMode = startVal === CELL_EMPTY ? 'place_cross' : (startVal === CELL_CROSS ? 'remove_cross' : null);
    }

    function onPointerMove(e) {
      if (!state.isDragging || e.pointerId !== activePointerId) return;

      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (!state.dragMoved && dist < DRAG_THRESHOLD_PX) return;

      const coords = getCoordsFromPoint(e.clientX, e.clientY);
      if (!coords) return;

      if (coords.r !== state.startCell.r || coords.c !== state.startCell.c) {
        if (!state.dragMoved) {
          state.dragMoved = true;
          if (state.dragMode) {
            pushHistory();
            state.dragSnapshotSaved = true;
            // Применяем действие и к стартовой клетке свайпа
            applyDragToCell(state.startCell.r, state.startCell.c);
          }
        }
        applyDragToCell(coords.r, coords.c);
      }
    }

    function applyDragToCell(r, c) {
      if (state.dragMode === 'place_cross' && state.cells[r][c] === CELL_EMPTY) {
        state.cells[r][c] = CELL_CROSS;
        window.SoundFX.cross();
        renderBoardCells();
      } else if (state.dragMode === 'remove_cross' && state.cells[r][c] === CELL_CROSS) {
        state.cells[r][c] = CELL_EMPTY;
        window.SoundFX.clear();
        renderBoardCells();
      }
    }

    function onPointerUp(e) {
      if (!state.isDragging || e.pointerId !== activePointerId) return;
      const wasMoved = state.dragMoved;
      const start = state.startCell;
      const endCoords = getCoordsFromPoint(e.clientX, e.clientY);
      resetDragState();

      if (!wasMoved && start) {
        // Срабатываем только если палец отпущен на той же клетке (увели палец в сторону — отмена)
        if (!endCoords || endCoords.r !== start.r || endCoords.c !== start.c) return;

        // Защита от дребезга / фантомного двойного клика на тач-экране
        const now = performance.now();
        const key = `${start.r},${start.c}`;
        if (key === lastTapKey && (now - lastTapTime) < DOUBLE_TAP_GUARD_MS) {
          return;
        }
        lastTapKey = key;
        lastTapTime = now;

        handleCellClick(start.r, start.c);
      } else if (wasMoved) {
        saveToStorage();
      }
    }

    function onPointerCancel(e) {
      if (activePointerId === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      const wasMoved = state.dragMoved;
      resetDragState();
      if (wasMoved) saveToStorage();
    }

    els.gridBoard.addEventListener('pointerdown', onPointerDown, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('blur', resetDragState);
  }

  // Наполнение модалки со справочником всех 10 наций
  function populateLegendModal() {
    const container = document.getElementById('legend-list-container');
    if (!container) return;
    container.innerHTML = window.NATIONS_DATA.map(n => `
      <div class="legend-item">
        <div class="legend-swatch" style="background-color: ${n.color};">
          ${n.renderFace()}
        </div>
        <div class="legend-info">
          <span class="legend-name">${n.name}</span>
          <span class="legend-role">${n.title}</span>
        </div>
      </div>
    `).join('');
  }

  // Наполнение модалки выбора уровня
  function populateLevelsModal() {
    const grid = document.getElementById('levels-grid-container');
    if (!grid) return;
    const featuredLevels = [1, 2, 3, 4, 5, 8, 12, 16, 20, 25, 30, 35, 40, 45, 50, 51, 52, 53, 54, 55];
    grid.innerHTML = featuredLevels.map(lvl => `
      <button class="level-cell-btn ${lvl === state.level ? 'current' : ''}" data-lvl="${lvl}">
        ${lvl}
      </button>
    `).join('');

    grid.querySelectorAll('.level-cell-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lvl = Number(btn.getAttribute('data-lvl'));
        els.modalLevels.classList.add('hidden');
        loadLevel(lvl, false);
      });
    });
  }

  function bindUIEvents() {
    // Открытие списка уровней по клику на стрелку назад или номер уровня
    els.btnBack.addEventListener('click', () => {
      populateLevelsModal();
      els.modalLevels.classList.remove('hidden');
    });
    document.getElementById('level-stat-box').addEventListener('click', () => {
      populateLevelsModal();
      els.modalLevels.classList.remove('hidden');
    });

    // Открытие настроек
    els.btnSettings.addEventListener('click', () => {
      els.toggleAutoCross.checked = state.settings.autoCross;
      els.toggleSound.checked = state.settings.sound;
      els.toggleStrict.checked = state.settings.strictCheck;
      els.modalSettings.classList.remove('hidden');
    });

    els.toggleAutoCross.addEventListener('change', e => {
      state.settings.autoCross = e.target.checked;
      saveToStorage();
    });
    els.toggleSound.addEventListener('change', e => {
      state.settings.sound = e.target.checked;
      window.SoundFX.setEnabled(state.settings.sound);
      saveToStorage();
    });
    els.toggleStrict.addEventListener('change', e => {
      state.settings.strictCheck = e.target.checked;
      saveToStorage();
    });

    // Кнопки бустеров
    els.btnBoosterAmbassador.addEventListener('click', useBoosterAmbassador);
    els.btnBoosterHint.addEventListener('click', useBoosterHint);
    els.btnBoosterCompass.addEventListener('click', useBoosterCompass);

    // Кнопки боковой панели алгоритма и подсказок
    if (els.btnFindStep) {
      els.btnFindStep.addEventListener('click', () => requestLogicalHint(false));
    }
    if (els.btnApplyHint) {
      els.btnApplyHint.addEventListener('click', applyActiveHint);
    }
    if (els.btnClearHint) {
      els.btnClearHint.addEventListener('click', () => {
        state.activeHint = null;
        renderHintPanel();
        renderBoardCells();
      });
    }

    // Быстрые кнопки под полем
    els.btnUndo.addEventListener('click', () => {
      if (state.history.length === 0) return;
      state.activeHint = null;
      state.cells = state.history.pop();
      window.SoundFX.clear();
      renderHintPanel();
      renderBoardCells();
      renderProgressTab();
      updateTooltipByUnplaced();
      saveToStorage();
    });

    els.btnClear.addEventListener('click', () => {
      pushHistory();
      loadLevel(state.level, false);
      window.SoundFX.clear();
    });

    els.btnQuickMode.addEventListener('click', () => {
      state.settings.quickPlace = !state.settings.quickPlace;
      renderAll();
      saveToStorage();
    });

    els.btnLegend.addEventListener('click', () => {
      populateLegendModal();
      els.modalLegend.classList.remove('hidden');
    });

    // Кнопка демо-состояния 53 уровня со скриншота
    document.getElementById('btn-load-demo53').addEventListener('click', () => {
      els.modalLevels.classList.add('hidden');
      loadLevel(53, true);
    });

    // Кнопки в модалке победы
    document.getElementById('btn-next-level').addEventListener('click', () => {
      els.modalWin.classList.add('hidden');
      loadLevel(state.level + 1, false);
    });

    // Кнопки в модалке поражения
    document.getElementById('btn-revive').addEventListener('click', () => {
      state.lives = 3;
      renderLives();
      els.modalLose.classList.add('hidden');
      saveToStorage();
    });
    document.getElementById('btn-retry-level').addEventListener('click', () => {
      els.modalLose.classList.add('hidden');
      loadLevel(state.level, false);
    });

    // Закрытие модалок по кнопкам закрытия и клику по фону
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close-modal');
        document.getElementById(modalId).classList.add('hidden');
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });
  }

  // Инициализация при загрузке страницы
  window.addEventListener('DOMContentLoaded', () => {
    initDOMReferences();
    renderAlgorithmStepsList();
    bindBoardEvents();
    bindUIEvents();

    const saved = loadFromStorage();
    if (saved && saved.cells) {
      loadLevel(saved.level, false, saved.cells);
    } else {
      // По умолчанию открываем точную сцену 53-го уровня со скриншота (9 наций стоят, 1 пустая клетка ждёт хода!)
      loadLevel(53, true);
    }
  });
})();
