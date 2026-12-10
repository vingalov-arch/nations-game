// Генератор уровней с проверкой единственности решения (Solver) и точный уровень 53 со скриншота

(function() {
  // Детерминированный ГПСЧ (Mulberry32)
  function createRNG(seed) {
    let a = seed >>> 0;
    return function() {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Точная карта 53-го уровня со скриншота (10x10)
  const LEVEL_53_GRID = [
    [0, 4, 2, 2, 2, 2, 5, 5, 5, 5],
    [1, 4, 4, 2, 4, 4, 5, 4, 4, 5],
    [1, 1, 4, 4, 4, 4, 5, 4, 5, 5],
    [1, 3, 3, 4, 4, 4, 4, 4, 6, 5],
    [1, 1, 3, 3, 6, 6, 6, 6, 6, 6],
    [9, 1, 3, 3, 8, 8, 8, 8, 6, 7],
    [9, 1, 1, 3, 3, 3, 8, 6, 6, 7],
    [9, 1, 1, 3, 3, 8, 8, 6, 6, 6],
    [9, 9, 1, 1, 8, 8, 8, 6, 8, 6],
    [1, 1, 1, 1, 8, 8, 8, 8, 8, 8]
  ];

  // Порядок отображения наций в верхней полоске прогресса для 53 уровня
  const LEVEL_53_NATION_ORDER = [0, 4, 3, 5, 2, 7, 8, 1, 9, 6];

  // Единственное верное решение 53-го уровня (колонка для каждой строки 0..9)
  const LEVEL_53_SOLUTION = [0, 3, 8, 5, 7, 9, 2, 4, 1, 6];

  // Быстрый решатель (Backtracking с битовыми масками)
  function solveGrid(grid, maxSolutions = 2) {
    const N = grid.length;
    const solutions = [];

    const regionMaxRow = new Int8Array(N).fill(-1);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const reg = grid[r][c];
        if (r > regionMaxRow[reg]) regionMaxRow[reg] = r;
      }
    }

    const currentPlacement = new Int8Array(N).fill(-1);

    function backtrack(row, usedColsMask, usedRegionsMask, prevCol) {
      if (solutions.length >= maxSolutions) return;

      for (let reg = 0; reg < N; reg++) {
        if (!(usedRegionsMask & (1 << reg)) && regionMaxRow[reg] < row) {
          return;
        }
      }

      if (row === N) {
        solutions.push(Array.from(currentPlacement));
        return;
      }

      for (let col = 0; col < N; col++) {
        if (usedColsMask & (1 << col)) continue;
        if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) continue;

        const reg = grid[row][col];
        if (usedRegionsMask & (1 << reg)) continue;

        currentPlacement[row] = col;
        backtrack(
          row + 1,
          usedColsMask | (1 << col),
          usedRegionsMask | (1 << reg),
          col
        );
        if (solutions.length >= maxSolutions) return;
      }
    }

    backtrack(0, 0, 0, -1);
    return solutions;
  }

  // Генерация случайной валидной расстановки N представителей на поле NxN
  function generateValidPlacement(N, rng) {
    const cols = new Int8Array(N).fill(-1);
    const available = Array.from({ length: N }, (_, i) => i);

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }

    function placeRow(row, usedMask, prevCol) {
      if (row === N) return true;
      const order = shuffle([...available]);
      for (const col of order) {
        if (usedMask & (1 << col)) continue;
        if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) continue;
        cols[row] = col;
        if (placeRow(row + 1, usedMask | (1 << col), col)) return true;
      }
      return false;
    }

    placeRow(0, 0, -1);
    return Array.from(cols);
  }

  // Проверка связности конкретного региона после удаления одной клетки (er, ec)
  function isRegionStillConnectedWithoutCell(grid, regId, er, ec) {
    const N = grid.length;
    let startR = -1, startC = -1;
    let totalCells = 0;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c] === regId && !(r === er && c === ec)) {
          totalCells++;
          if (startR === -1) {
            startR = r;
            startC = c;
          }
        }
      }
    }
    if (totalCells === 0) return false;
    if (totalCells === 1) return true;

    const visited = Array.from({ length: N }, () => new Uint8Array(N));
    const queue = [[startR, startC]];
    visited[startR][startC] = 1;
    let count = 0;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (queue.length > 0) {
      const [cr, cc] = queue.pop();
      count++;
      for (const [dr, dc] of dirs) {
        const nr = cr + dr, nc = cc + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && !visited[nr][nc]) {
          if (grid[nr][nc] === regId && !(nr === er && nc === ec)) {
            visited[nr][nc] = 1;
            queue.push([nr, nc]);
          }
        }
      }
    }
    return count === totalCells;
  }

  // Построение связных регионов вокруг решения так, чтобы решение было единственным
  function buildRegionsWithUniqueSolution(N, solution, rng) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let attempt = 0; attempt < 40; attempt++) {
      const grid = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
      const maxRegionSize = new Int16Array(N).fill(N * N);

      // Задаем каскад размеров для регионов (как в настоящем Queens: 1-2 маленьких региона, несколько средних, 2-3 больших)
      const indices = Array.from({ length: N }, (_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }

      maxRegionSize[indices[0]] = 1 + Math.floor(rng() * 2); // 1 или 2 клетки
      maxRegionSize[indices[1]] = 2 + Math.floor(rng() * 2); // 2 или 3 клетки
      if (N >= 7) maxRegionSize[indices[2]] = 3 + Math.floor(rng() * 3);
      if (N >= 8) maxRegionSize[indices[3]] = 4 + Math.floor(rng() * 3);
      if (N >= 9) maxRegionSize[indices[4]] = 5 + Math.floor(rng() * 4);

      const regionSizes = new Int16Array(N).fill(1);
      const frontier = [];

      for (let r = 0; r < N; r++) {
        const c = solution[r];
        grid[r][c] = r;
        if (maxRegionSize[r] > 1) {
          for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
              frontier.push([nr, nc, r]);
            }
          }
        }
      }

      let unassigned = N * N - N;

      while (unassigned > 0 && frontier.length > 0) {
        const idx = Math.floor(rng() * frontier.length);
        const [r, c, reg] = frontier[idx];
        frontier[idx] = frontier[frontier.length - 1];
        frontier.pop();

        if (grid[r][c] !== -1) continue;
        if (regionSizes[reg] >= maxRegionSize[reg]) continue;

        grid[r][c] = reg;
        regionSizes[reg]++;
        unassigned--;

        if (regionSizes[reg] < maxRegionSize[reg]) {
          for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc] === -1) {
              frontier.push([nr, nc, reg]);
            }
          }
        }
      }

      // Докрашиваем оставшиеся клетки от соседей
      while (unassigned > 0) {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (grid[r][c] !== -1) continue;
            const neighbors = [];
            for (const [dr, dc] of dirs) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc] !== -1) {
                neighbors.push(grid[nr][nc]);
              }
            }
            if (neighbors.length > 0) {
              const reg = neighbors[Math.floor(rng() * neighbors.length)];
              grid[r][c] = reg;
              regionSizes[reg]++;
              unassigned--;
            }
          }
        }
      }

      // Если есть побочные решения — точечно перекрашиваем спорные пограничные клетки
      for (let refine = 0; refine < 25; refine++) {
        const sols = solveGrid(grid, 2);
        if (sols.length === 1) {
          return {
            grid: grid.map(row => Array.from(row)),
            solution: sols[0]
          };
        }
        if (sols.length < 2) break;

        // Находим альтернативное решение (которое отличается от целевого solution)
        const alt = sols[0].every((c, r) => c === solution[r]) ? sols[1] : sols[0];
        const diffRows = [];
        for (let r = 0; r < N; r++) {
          if (alt[r] !== solution[r]) diffRows.push(r);
        }

        // Перемешиваем отличающиеся строки и пытаемся перекрасить клетку (r, alt[r]) в соседний регион
        let modified = false;
        for (let i = diffRows.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          [diffRows[i], diffRows[j]] = [diffRows[j], diffRows[i]];
        }

        for (const r of diffRows) {
          const c = alt[r];
          const oldReg = grid[r][c];
          // Нельзя трогать клетку, если это целевая клетка какого-то региона
          if (solution[oldReg] === c && oldReg === r) continue;

          // Проверяем, есть ли сосед другого цвета
          const diffNeighbors = [];
          for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && grid[nr][nc] !== oldReg) {
              diffNeighbors.push(grid[nr][nc]);
            }
          }
          if (diffNeighbors.length === 0) continue;

          if (isRegionStillConnectedWithoutCell(grid, oldReg, r, c)) {
            grid[r][c] = diffNeighbors[Math.floor(rng() * diffNeighbors.length)];
            modified = true;
            break;
          }
        }
        if (!modified) break;
      }
    }

    // Гарантированный возврат
    return buildRegionsWithUniqueSolution(N, solution, createRNG(Math.floor(rng() * 1e9) + 991));
  }

  function getGridSizeForLevel(level) {
    if (level === 53) return 10;
    if (level <= 4) return 6;
    if (level <= 12) return 7;
    if (level <= 25) return 8;
    if (level <= 42) return 9;
    return 10;
  }

  window.generateLevelData = function(levelNumber, startNearlySolved53 = false) {
    if (levelNumber === 53) {
      return {
        level: 53,
        size: 10,
        grid: LEVEL_53_GRID.map(r => [...r]),
        solution: [...LEVEL_53_SOLUTION],
        nationOrder: [...LEVEL_53_NATION_ORDER],
        preplacedRows: startNearlySolved53 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : []
      };
    }

    const size = getGridSizeForLevel(levelNumber);
    const rng = createRNG(levelNumber * 2654435761 + 1013904223);
    const baseSolution = generateValidPlacement(size, rng);
    const { grid, solution } = buildRegionsWithUniqueSolution(size, baseSolution, rng);

    const nationOrder = Array.from({ length: size }, (_, i) => i);
    return {
      level: levelNumber,
      size,
      grid,
      solution,
      nationOrder,
      preplacedRows: []
    };
  };

  window.solveGrid = solveGrid;
})();
