// Движок логических подсказок для Queens / «Нации» (1-Star Battle)
// Ищет самый простой применимый логический шаг на текущем поле и объясняет его.

(function() {
  const CELL_EMPTY = 0;
  const CELL_CROSS = 1;
  const CELL_NATION = 2;

  // Справочник шагов алгоритма для отображения в боковой панели
  window.ALGORITHM_STEPS = [
    {
      id: 'single',
      num: 1,
      level: 'База',
      title: 'Одиночка и авто-крестики',
      short: 'Если в цвете, строке или столбце осталась 1 свободная клетка — ставим нацию. Вокруг каждой поставленной нации вычёркиваем строку, столбец, цвет и 8 соседей (3×3).'
    },
    {
      id: 'pointing',
      num: 2,
      level: 'Линии',
      title: 'Цвет только в одной линии',
      short: 'Все свободные клетки одного цвета лежат в 1 строке (или 1 столбце) → остальные цвета в этой линии можно вычеркнуть.'
    },
    {
      id: 'claiming',
      num: 3,
      level: 'Линии',
      title: 'Линия только в одном цвете',
      short: 'Все свободные клетки строки (или столбца) одного цвета → этот цвет обязан стоять здесь, остальные его клетки вычёркиваем.'
    },
    {
      id: 'common_neighbor',
      num: 4,
      level: 'Касания 3×3',
      title: 'Общий сосед и квадрат 2×2',
      short: 'Если клетка X касается (включая диагональ) КАЖДОЙ свободной клетки какого-то цвета или линии — X гарантированно пуста.'
    },
    {
      id: 'one_cell_kill',
      num: 5,
      level: 'Касания 3×3',
      title: '«Убийца региона»',
      short: 'Если поставить нацию в клетку A и она заблокирует ВСЕ оставшиеся клетки другого цвета или линии — клетку A вычёркиваем.'
    },
    {
      id: 'k_sets',
      num: 6,
      level: 'Группы K-в-K',
      title: 'K цветов в K линиях (и наоборот)',
      short: 'Если 2 (или 3) цвета целиком лежат в 2 (или 3) строках/столбцах, остальные цвета из этих линий уходят. Верно и обратное: K линий в K цветах.'
    },
    {
      id: 'x_wing',
      num: 7,
      level: 'Группы K-в-K',
      title: 'Сетка строк и столбцов (X-Wing)',
      short: 'Если свободные клетки K строк попадают только в K столбцов, то в остальных строках эти столбцы вычёркиваются.'
    },
    {
      id: 'bifurcation',
      num: 8,
      level: 'Эксперт',
      title: 'Расщепление на 2 варианта',
      short: 'Берём цвет или линию с 2 клетками: если один из вариантов ведёт к противоречию, его вычёркиваем.'
    }
  ];

  function getNationName(regId) {
    const n = window.NATIONS_DATA && window.NATIONS_DATA[regId];
    return n ? n.name : `Цвет #${regId + 1}`;
  }

  function formatCoord(r, c) {
    return `строка ${r + 1}, столбец ${c + 1}`;
  }

  function touches(r1, c1, r2, c2) {
    return Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;
  }

  // Собираем вспомогательные структуры по текущему полю
  function analyzeBoard(grid, cells) {
    const N = grid.length;
    const placedRows = new Set();
    const placedCols = new Set();
    const placedRegions = new Set();

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (cells[r][c] === CELL_NATION) {
          placedRows.add(r);
          placedCols.add(c);
          placedRegions.add(grid[r][c]);
        }
      }
    }

    const emptyByRow = Array.from({ length: N }, () => []);
    const emptyByCol = Array.from({ length: N }, () => []);
    const emptyByRegion = Array.from({ length: N }, () => []);
    const allEmpty = [];

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (cells[r][c] === CELL_EMPTY) {
          const reg = grid[r][c];
          const pt = { r, c, reg };
          emptyByRow[r].push(pt);
          emptyByCol[c].push(pt);
          emptyByRegion[reg].push(pt);
          allEmpty.push(pt);
        }
      }
    }

    return {
      N,
      placedRows,
      placedCols,
      placedRegions,
      emptyByRow,
      emptyByCol,
      emptyByRegion,
      allEmpty
    };
  }

  // Генератор сочетаний размера k из массива arr
  function combinations(arr, k) {
    const res = [];
    function helper(start, current) {
      if (current.length === k) {
        res.push([...current]);
        return;
      }
      for (let i = start; i <= arr.length - (k - current.length); i++) {
        current.push(arr[i]);
        helper(i + 1, current);
        current.pop();
      }
    }
    helper(0, []);
    return res;
  }

  // Проверка, можно ли решить поле при добавлении гипотетического хода (r, c)
  function isMoveConsistentWithSolution(grid, cells, testR, testC) {
    const N = grid.length;
    const testReg = grid[testR][testC];

    // Быстрая проверка: есть ли вообще решения на этом поле при фиксации (testR, testC)?
    const fixedColByRow = new Int8Array(N).fill(-1);
    let usedColsMask = 0;
    let usedRegsMask = 0;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (cells[r][c] === CELL_NATION || (r === testR && c === testC)) {
          if (fixedColByRow[r] !== -1) return false;
          if (usedColsMask & (1 << c)) return false;
          if (usedRegsMask & (1 << grid[r][c])) return false;
          fixedColByRow[r] = c;
          usedColsMask |= (1 << c);
          usedRegsMask |= (1 << grid[r][c]);
        }
      }
    }

    // Проверка касаний среди уже поставленных + тестовой
    for (let r = 0; r < N - 1; r++) {
      if (fixedColByRow[r] !== -1 && fixedColByRow[r + 1] !== -1) {
        if (Math.abs(fixedColByRow[r] - fixedColByRow[r + 1]) <= 1) return false;
      }
    }

    // Ограниченный бэктрекинг с учётом крестиков игрока
    let found = false;
    function dfs(row, colMask, regMask, prevCol) {
      if (found) return;
      if (row === N) {
        found = true;
        return;
      }
      if (fixedColByRow[row] !== -1) {
        const col = fixedColByRow[row];
        if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) return;
        dfs(row + 1, colMask, regMask, col);
        return;
      }
      for (let col = 0; col < N; col++) {
        if (cells[row][col] !== CELL_EMPTY) continue;
        if (colMask & (1 << col)) continue;
        if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) continue;
        const reg = grid[row][col];
        if (regMask & (1 << reg)) continue;
        if (row === testR || col === testC || reg === testReg || touches(row, col, testR, testC)) continue;
        dfs(row + 1, colMask | (1 << col), regMask | (1 << reg), col);
        if (found) return;
      }
    }

    dfs(0, usedColsMask, usedRegsMask, -1);
    return found;
  }

  // Главная функция поиска следующей логической подсказки
  window.findLogicalHint = function(grid, cells, solution) {
    const N = grid.length;

    // 0. Проверяем, нет ли на поле ошибки игрока относительно единственного решения
    if (solution && solution.length === N) {
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (cells[r][c] === CELL_NATION && solution[r] !== c) {
            return {
              ruleId: 'error',
              ruleTitle: 'Найдена ошибка на поле',
              action: 'clear',
              targets: [{ r, c }],
              reasons: [{ r, c }],
              explanation: `Нация «${getNationName(grid[r][c])}» в клетке (${formatCoord(r, c)}) стоит не на своём месте — уберите её, иначе уровень не сойдётся.`
            };
          }
        }
      }
      for (let r = 0; r < N; r++) {
        const sc = solution[r];
        if (cells[r][sc] === CELL_CROSS) {
          return {
            ruleId: 'error',
            ruleTitle: 'Зачёркнута нужная клетка',
            action: 'clear',
            targets: [{ r, c: sc }],
            reasons: [{ r, c: sc }],
            explanation: `Вы случайно поставили крестик в верную клетку (${formatCoord(r, sc)}) для нации «${getNationName(grid[r][sc])}». Снимите этот крестик.`
          };
        }
      }
    }

    const info = analyzeBoard(grid, cells);

    // 1A. Прямое вычёркивание вокруг уже поставленных наций (если авто-крестики были выключены)
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (cells[r][c] !== CELL_NATION) continue;
        const reg = grid[r][c];
        const targets = [];
        for (let rr = 0; rr < N; rr++) {
          for (let cc = 0; cc < N; cc++) {
            if (cells[rr][cc] !== CELL_EMPTY) continue;
            if (rr === r || cc === c || grid[rr][cc] === reg || touches(r, c, rr, cc)) {
              targets.push({ r: rr, c: cc });
            }
          }
        }
        if (targets.length > 0) {
          return {
            ruleId: 'single',
            ruleTitle: 'Прямое вычёркивание',
            action: 'cross',
            targets,
            reasons: [{ r, c }],
            explanation: `Нация «${getNationName(reg)}» уже стоит в клетке (${formatCoord(r, c)}). Можно вычеркнуть ${targets.length} кл. по её строке, столбцу, цвету и вокруг (3×3).`
          };
        }
      }
    }

    // 1B. Одиночка по цвету
    for (let reg = 0; reg < N; reg++) {
      if (info.placedRegions.has(reg)) continue;
      if (info.emptyByRegion[reg].length === 1) {
        const pt = info.emptyByRegion[reg][0];
        return {
          ruleId: 'single',
          ruleTitle: 'Одиночка по цвету',
          action: 'place',
          targets: [{ r: pt.r, c: pt.c }],
          reasons: [{ r: pt.r, c: pt.c }],
          explanation: `У нации «${getNationName(reg)}» осталась всего 1 свободная клетка (${formatCoord(pt.r, pt.c)}) — смело ставьте её туда!`
        };
      }
    }

    // 1C. Одиночка по строке
    for (let r = 0; r < N; r++) {
      if (info.placedRows.has(r)) continue;
      if (info.emptyByRow[r].length === 1) {
        const pt = info.emptyByRow[r][0];
        return {
          ruleId: 'single',
          ruleTitle: 'Одиночка по строке',
          action: 'place',
          targets: [{ r: pt.r, c: pt.c }],
          reasons: [{ r: pt.r, c: pt.c }],
          explanation: `В строке ${r + 1} осталась единственная свободная клетка (${formatCoord(pt.r, pt.c)}) — ставьте нацию «${getNationName(pt.reg)}» туда!`
        };
      }
    }

    // 1D. Одиночка по столбцу
    for (let c = 0; c < N; c++) {
      if (info.placedCols.has(c)) continue;
      if (info.emptyByCol[c].length === 1) {
        const pt = info.emptyByCol[c][0];
        return {
          ruleId: 'single',
          ruleTitle: 'Одиночка по столбцу',
          action: 'place',
          targets: [{ r: pt.r, c: pt.c }],
          reasons: [{ r: pt.r, c: pt.c }],
          explanation: `В столбце ${c + 1} осталась единственная свободная клетка (${formatCoord(pt.r, pt.c)}) — ставьте нацию «${getNationName(pt.reg)}» туда!`
        };
      }
    }

    // 2. Цвет целиком в одной строке или одном столбце (Pointing)
    for (let reg = 0; reg < N; reg++) {
      if (info.placedRegions.has(reg)) continue;
      const pts = info.emptyByRegion[reg];
      if (pts.length < 2) continue;

      const rows = new Set(pts.map(p => p.r));
      if (rows.size === 1) {
        const r = pts[0].r;
        const targets = info.emptyByRow[r].filter(p => p.reg !== reg).map(p => ({ r: p.r, c: p.c }));
        if (targets.length > 0) {
          return {
            ruleId: 'pointing',
            ruleTitle: 'Цвет только в одной строке',
            action: 'cross',
            targets,
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `Все свободные клетки цвета «${getNationName(reg)}» лежат в строке ${r + 1}. Значит, других наций в строке ${r + 1} не будет — вычёркиваем ${targets.length} кл.`
          };
        }
      }

      const cols = new Set(pts.map(p => p.c));
      if (cols.size === 1) {
        const c = pts[0].c;
        const targets = info.emptyByCol[c].filter(p => p.reg !== reg).map(p => ({ r: p.r, c: p.c }));
        if (targets.length > 0) {
          return {
            ruleId: 'pointing',
            ruleTitle: 'Цвет только в одном столбце',
            action: 'cross',
            targets,
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `Все свободные клетки цвета «${getNationName(reg)}» лежат в столбце ${c + 1}. Значит, других наций в столбце ${c + 1} не будет — вычёркиваем ${targets.length} кл.`
          };
        }
      }
    }

    // 3. Строка или столбец целиком в одном цвете (Claiming)
    for (let r = 0; r < N; r++) {
      if (info.placedRows.has(r)) continue;
      const pts = info.emptyByRow[r];
      if (pts.length < 2) continue;
      const regs = new Set(pts.map(p => p.reg));
      if (regs.size === 1) {
        const reg = pts[0].reg;
        const targets = info.emptyByRegion[reg].filter(p => p.r !== r).map(p => ({ r: p.r, c: p.c }));
        if (targets.length > 0) {
          return {
            ruleId: 'claiming',
            ruleTitle: 'Строка только в одном цвете',
            action: 'cross',
            targets,
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `В строке ${r + 1} остались клетки только цвета «${getNationName(reg)}». Значит, эта нация обязана стоять здесь — вычёркиваем её в остальных строках (${targets.length} кл.).`
          };
        }
      }
    }

    for (let c = 0; c < N; c++) {
      if (info.placedCols.has(c)) continue;
      const pts = info.emptyByCol[c];
      if (pts.length < 2) continue;
      const regs = new Set(pts.map(p => p.reg));
      if (regs.size === 1) {
        const reg = pts[0].reg;
        const targets = info.emptyByRegion[reg].filter(p => p.c !== c).map(p => ({ r: p.r, c: p.c }));
        if (targets.length > 0) {
          return {
            ruleId: 'claiming',
            ruleTitle: 'Столбец только в одном цвете',
            action: 'cross',
            targets,
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `В столбце ${c + 1} остались клетки только цвета «${getNationName(reg)}». Значит, эта нация обязана стоять здесь — вычёркиваем её в остальных столбцах (${targets.length} кл.).`
          };
        }
      }
    }

    // 4. Общий сосед всех вариантов (3×3 / квадрат 2×2)
    // Проверяем по цветам
    for (let reg = 0; reg < N; reg++) {
      if (info.placedRegions.has(reg)) continue;
      const pts = info.emptyByRegion[reg];
      if (pts.length < 2 || pts.length > 6) continue;

      const targets = info.allEmpty.filter(cand => {
        if (cand.reg === reg) return false;
        return pts.every(p => touches(cand.r, cand.c, p.r, p.c));
      }).map(p => ({ r: p.r, c: p.c }));

      if (targets.length > 0) {
        return {
          ruleId: 'common_neighbor',
          ruleTitle: 'Общий сосед (касание 3×3)',
          action: 'cross',
          targets,
          reasons: pts.map(p => ({ r: p.r, c: p.c })),
          explanation: `Куда бы ни встала нация «${getNationName(reg)}», она в любом случае коснётся подсвеченных клеток (${targets.length} кл.). Их можно сразу вычеркнуть!`
        };
      }
    }

    // Проверяем общий сосед по строкам и столбцам
    for (let r = 0; r < N; r++) {
      if (info.placedRows.has(r)) continue;
      const pts = info.emptyByRow[r];
      if (pts.length < 2 || pts.length > 3) continue;
      const targets = info.allEmpty.filter(cand => {
        if (cand.r === r) return false;
        return pts.every(p => touches(cand.r, cand.c, p.r, p.c));
      }).map(p => ({ r: p.r, c: p.c }));
      if (targets.length > 0) {
        return {
          ruleId: 'common_neighbor',
          ruleTitle: 'Общий сосед строки (3×3)',
          action: 'cross',
          targets,
          reasons: pts.map(p => ({ r: p.r, c: p.c })),
          explanation: `Все оставшиеся варианты в строке ${r + 1} касаются подсвеченных клеток в соседней строке (${targets.length} кл.) — их можно вычеркнуть.`
        };
      }
    }

    for (let c = 0; c < N; c++) {
      if (info.placedCols.has(c)) continue;
      const pts = info.emptyByCol[c];
      if (pts.length < 2 || pts.length > 3) continue;
      const targets = info.allEmpty.filter(cand => {
        if (cand.c === c) return false;
        return pts.every(p => touches(cand.r, cand.c, p.r, p.c));
      }).map(p => ({ r: p.r, c: p.c }));
      if (targets.length > 0) {
        return {
          ruleId: 'common_neighbor',
          ruleTitle: 'Общий сосед столбца (3×3)',
          action: 'cross',
          targets,
          reasons: pts.map(p => ({ r: p.r, c: p.c })),
          explanation: `Все оставшиеся варианты в столбце ${c + 1} касаются подсвеченных клеток в соседнем столбце (${targets.length} кл.) — их можно вычеркнуть.`
        };
      }
    }

    // 5. «Убийца региона» (One-Cell Kill): постановка в клетку A уничтожает все клетки другого цвета/строки/столбца
    for (const cand of info.allEmpty) {
      // Проверяем, не уничтожает ли cand целиком какой-то другой цвет
      for (let reg = 0; reg < N; reg++) {
        if (reg === cand.reg || info.placedRegions.has(reg)) continue;
        const pts = info.emptyByRegion[reg];
        if (pts.length === 0) continue;
        const allKilled = pts.every(p => p.r === cand.r || p.c === cand.c || touches(cand.r, cand.c, p.r, p.c));
        if (allKilled) {
          return {
            ruleId: 'one_cell_kill',
            ruleTitle: '«Убийца региона»',
            action: 'cross',
            targets: [{ r: cand.r, c: cand.c }],
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `Если поставить нацию в клетку (${formatCoord(cand.r, cand.c)}), она полностью заблокирует все оставшиеся клетки цвета «${getNationName(reg)}». Поэтому (${formatCoord(cand.r, cand.c)}) вычёркиваем!`
          };
        }
      }

      // Проверяем, не уничтожает ли cand целиком какую-то другую строку
      for (let r = 0; r < N; r++) {
        if (r === cand.r || info.placedRows.has(r)) continue;
        const pts = info.emptyByRow[r];
        if (pts.length === 0) continue;
        const allKilled = pts.every(p => p.c === cand.c || p.reg === cand.reg || touches(cand.r, cand.c, p.r, p.c));
        if (allKilled) {
          return {
            ruleId: 'one_cell_kill',
            ruleTitle: '«Убийца строки»',
            action: 'cross',
            targets: [{ r: cand.r, c: cand.c }],
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `Если поставить нацию в (${formatCoord(cand.r, cand.c)}), в строке ${r + 1} не останется ни одной допустимой клетки. Вычёркиваем (${formatCoord(cand.r, cand.c)})!`
          };
        }
      }

      // Проверяем, не уничтожает ли cand целиком какой-то другой столбец
      for (let c = 0; c < N; c++) {
        if (c === cand.c || info.placedCols.has(c)) continue;
        const pts = info.emptyByCol[c];
        if (pts.length === 0) continue;
        const allKilled = pts.every(p => p.r === cand.r || p.reg === cand.reg || touches(cand.r, cand.c, p.r, p.c));
        if (allKilled) {
          return {
            ruleId: 'one_cell_kill',
            ruleTitle: '«Убийца столбца»',
            action: 'cross',
            targets: [{ r: cand.r, c: cand.c }],
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `Если поставить нацию в (${formatCoord(cand.r, cand.c)}), в столбце ${c + 1} не останется ни одной допустимой клетки. Вычёркиваем (${formatCoord(cand.r, cand.c)})!`
          };
        }
      }
    }

    // 6. Группы K-в-K (K = 2, 3, 4): K цветов в K строках/столбцах и K строк/столбцов в K цветах
    const activeRegions = [];
    const activeRows = [];
    const activeCols = [];
    for (let i = 0; i < N; i++) {
      if (!info.placedRegions.has(i) && info.emptyByRegion[i].length > 0) activeRegions.push(i);
      if (!info.placedRows.has(i) && info.emptyByRow[i].length > 0) activeRows.push(i);
      if (!info.placedCols.has(i) && info.emptyByCol[i].length > 0) activeCols.push(i);
    }

    const maxK = Math.min(4, Math.floor(activeRegions.length / 2) + 1);
    for (let k = 2; k <= maxK; k++) {
      // 6A. K цветов целиком лежат в K строках
      if (activeRegions.length > k) {
        const regCombos = combinations(activeRegions, k);
        for (const regs of regCombos) {
          const rowSet = new Set();
          const reasons = [];
          for (const reg of regs) {
            for (const p of info.emptyByRegion[reg]) {
              rowSet.add(p.r);
              reasons.push({ r: p.r, c: p.c });
            }
          }
          if (rowSet.size === k) {
            const regSet = new Set(regs);
            const targets = [];
            for (const r of rowSet) {
              for (const p of info.emptyByRow[r]) {
                if (!regSet.has(p.reg)) targets.push({ r: p.r, c: p.c });
              }
            }
            if (targets.length > 0) {
              const names = regs.map(getNationName).join(', ');
              const rowNums = Array.from(rowSet).sort((a, b) => a - b).map(r => r + 1).join(', ');
              return {
                ruleId: 'k_sets',
                ruleTitle: `${k} цвета в ${k} строках`,
                action: 'cross',
                targets,
                reasons,
                explanation: `Цвета (${names}) целиком умещаются в строках ${rowNums}. Они полностью займут эти ${k} строки — остальные цвета в них вычёркиваем (${targets.length} кл.)!`
              };
            }
          }
        }

        // 6B. K цветов целиком лежат в K столбцах
        for (const regs of regCombos) {
          const colSet = new Set();
          const reasons = [];
          for (const reg of regs) {
            for (const p of info.emptyByRegion[reg]) {
              colSet.add(p.c);
              reasons.push({ r: p.r, c: p.c });
            }
          }
          if (colSet.size === k) {
            const regSet = new Set(regs);
            const targets = [];
            for (const c of colSet) {
              for (const p of info.emptyByCol[c]) {
                if (!regSet.has(p.reg)) targets.push({ r: p.r, c: p.c });
              }
            }
            if (targets.length > 0) {
              const names = regs.map(getNationName).join(', ');
              const colNums = Array.from(colSet).sort((a, b) => a - b).map(c => c + 1).join(', ');
              return {
                ruleId: 'k_sets',
                ruleTitle: `${k} цвета в ${k} столбцах`,
                action: 'cross',
                targets,
                reasons,
                explanation: `Цвета (${names}) целиком умещаются в столбцах ${colNums}. Они полностью займут эти ${k} столбца — остальные цвета в них вычёркиваем (${targets.length} кл.)!`
              };
            }
          }
        }
      }

      // 6C. K строк целиком состоят из K цветов
      if (activeRows.length > k) {
        const rowCombos = combinations(activeRows, k);
        for (const rows of rowCombos) {
          const regSet = new Set();
          const reasons = [];
          for (const r of rows) {
            for (const p of info.emptyByRow[r]) {
              regSet.add(p.reg);
              reasons.push({ r: p.r, c: p.c });
            }
          }
          if (regSet.size === k) {
            const rowSet = new Set(rows);
            const targets = [];
            for (const reg of regSet) {
              for (const p of info.emptyByRegion[reg]) {
                if (!rowSet.has(p.r)) targets.push({ r: p.r, c: p.c });
              }
            }
            if (targets.length > 0) {
              const names = Array.from(regSet).map(getNationName).join(', ');
              const rowNums = rows.map(r => r + 1).join(', ');
              return {
                ruleId: 'k_sets',
                ruleTitle: `${k} строки внутри ${k} цветов`,
                action: 'cross',
                targets,
                reasons,
                explanation: `В строках ${rowNums} остались только цвета (${names}). Значит, эти нации обязаны стоять именно здесь — вычёркиваем их в остальных строках (${targets.length} кл.)!`
              };
            }
          }
        }
      }

      // 6D. K столбцов целиком состоят из K цветов
      if (activeCols.length > k) {
        const colCombos = combinations(activeCols, k);
        for (const cols of colCombos) {
          const regSet = new Set();
          const reasons = [];
          for (const c of cols) {
            for (const p of info.emptyByCol[c]) {
              regSet.add(p.reg);
              reasons.push({ r: p.r, c: p.c });
            }
          }
          if (regSet.size === k) {
            const colSet = new Set(cols);
            const targets = [];
            for (const reg of regSet) {
              for (const p of info.emptyByRegion[reg]) {
                if (!colSet.has(p.c)) targets.push({ r: p.r, c: p.c });
              }
            }
            if (targets.length > 0) {
              const names = Array.from(regSet).map(getNationName).join(', ');
              const colNums = cols.map(c => c + 1).join(', ');
              return {
                ruleId: 'k_sets',
                ruleTitle: `${k} столбца внутри ${k} цветов`,
                action: 'cross',
                targets,
                reasons,
                explanation: `В столбцах ${colNums} остались только цвета (${names}). Значит, эти нации обязаны стоять именно здесь — вычёркиваем их в остальных столбцах (${targets.length} кл.)!`
              };
            }
          }
        }
      }
    }

    // 7. Сетка строк и столбцов (X-Wing / Swordfish для K = 2, 3)
    for (let k = 2; k <= Math.min(3, activeRows.length - 1); k++) {
      const rowCombos = combinations(activeRows, k);
      for (const rows of rowCombos) {
        const colSet = new Set();
        const reasons = [];
        for (const r of rows) {
          for (const p of info.emptyByRow[r]) {
            colSet.add(p.c);
            reasons.push({ r: p.r, c: p.c });
          }
        }
        if (colSet.size === k) {
          const rowSet = new Set(rows);
          const targets = [];
          for (const c of colSet) {
            for (const p of info.emptyByCol[c]) {
              if (!rowSet.has(p.r)) targets.push({ r: p.r, c: p.c });
            }
          }
          if (targets.length > 0) {
            const rowNums = rows.map(r => r + 1).join(', ');
            const colNums = Array.from(colSet).sort((a, b) => a - b).map(c => c + 1).join(', ');
            return {
              ruleId: 'x_wing',
              ruleTitle: `Сетка ${k}×${k} (X-Wing)`,
              action: 'cross',
              targets,
              reasons,
              explanation: `Свободные клетки строк ${rowNums} лежат только в столбцах ${colNums}. Значит, в остальных строках столбцы ${colNums} можно вычеркнуть (${targets.length} кл.).`
            };
          }
        }
      }
    }

    // 8. Расщепление на 2 варианта (Bifurcation) — ищем регион с минимальным числом клеток
    const sortedRegions = [...activeRegions].sort(
      (a, b) => info.emptyByRegion[a].length - info.emptyByRegion[b].length
    );

    for (const reg of sortedRegions) {
      const pts = info.emptyByRegion[reg];
      for (const pt of pts) {
        if (!isMoveConsistentWithSolution(grid, cells, pt.r, pt.c)) {
          return {
            ruleId: 'bifurcation',
            ruleTitle: 'Расщепление на варианты',
            action: 'cross',
            targets: [{ r: pt.r, c: pt.c }],
            reasons: pts.map(p => ({ r: p.r, c: p.c })),
            explanation: `У цвета «${getNationName(reg)}» осталось ${pts.length} варианта. Если поставить нацию в (${formatCoord(pt.r, pt.c)}), дальнейшая цепочка ходов приведёт к противоречию — вычёркиваем эту клетку!`
          };
        }
      }
    }

    // Запасной вариант (если поле уже решено)
    return null;
  };
})();
