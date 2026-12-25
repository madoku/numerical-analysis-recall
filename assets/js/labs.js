(() => {
  const roots = Array.from(document.querySelectorAll('[data-lab]'));
  if (!roots.length) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sound = name => {
    if (typeof window.__naPlaySound === 'function') window.__naPlaySound(name);
  };

  const diffCells = [
    { id: 'x0', row: 0, col: 0, value: '0', show: 0 },
    { id: 'f0', row: 0, col: 1, value: '1', show: 0 },
    { id: 'x1', row: 1, col: 0, value: '1', show: 0 },
    { id: 'f1', row: 1, col: 1, value: '3', show: 0 },
    { id: 'd11', row: 1, col: 2, value: '2', show: 1 },
    { id: 'x2', row: 2, col: 0, value: '2', show: 0 },
    { id: 'f2', row: 2, col: 1, value: '9', show: 0 },
    { id: 'd21', row: 2, col: 2, value: '6', show: 2 },
    { id: 'd22', row: 2, col: 3, value: '2', show: 4 },
    { id: 'x3', row: 3, col: 0, value: '3', show: 0 },
    { id: 'f3', row: 3, col: 1, value: '25', show: 0 },
    { id: 'd31', row: 3, col: 2, value: '16', show: 3 },
    { id: 'd32', row: 3, col: 3, value: '5', show: 5 },
    { id: 'd33', row: 3, col: 4, value: '1', show: 6 }
  ];

  const lsqRows = [
    { name: 'xᵢ', values: ['1', '2', '3', '4', '5', '6', '7'], total: '28', derived: false },
    { name: 'yᵢ', values: ['0.5', '2.5', '2.0', '4.0', '3.5', '6.0', '5.5'], total: '24', derived: false },
    { name: 'xᵢ²', values: ['1', '4', '9', '16', '25', '36', '49'], total: '140', derived: true },
    { name: 'xᵢ yᵢ', values: ['0.5', '5.0', '6.0', '16.0', '17.5', '36.0', '38.5'], total: '119.5', derived: true }
  ];
  const lsqCells = [];
  lsqRows.forEach((row, r) => {
    lsqCells.push({ id: `r${r}c0`, row: r, col: 0, value: row.name, show: 0 });
    row.values.forEach((value, j) => {
      lsqCells.push({ id: `r${r}c${j + 1}`, row: r, col: j + 1, value, show: row.derived ? j + 1 : 0 });
    });
    lsqCells.push({ id: `r${r}c8`, row: r, col: 8, value: row.total, show: 8 });
  });

  const labs = {
    'lu-compact': {
      kind: 'matrix',
      title: 'Doolittle：从 A 逐格填出紧凑 LU 矩阵',
      sourceLabel: '系数矩阵 A（固定不动）',
      resultLabel: '待填的紧凑 LU 矩阵',
      source: [['2', '2', '3'], ['4', '7', '7'], ['−2', '4', '5']],
      resultInitial: [['', '', ''], ['', '', ''], ['', '', '']],
      steps: [
        {
          title: '左边看 A，右边填紧凑矩阵',
          html: '左边 A 是原题，始终不变；右边空白格才是我要填的紧凑矩阵。先填 U 的第 1 行，再填 L 的第 1 列，逐行往下。橙色 = 这一步参与计算的数，蓝色 = 这一步要填出的结果。',
          operands: [], targets: []
        },
        {
          title: '① U 的第 1 行：照抄 A 的第 1 行',
          html: '从左边 A 的第 1 行照抄：u₁₁=a₁₁=2，u₁₂=a₁₂=2，u₁₃=a₁₃=3。',
          operands: ['src00', 'src01', 'src02'], targets: ['dst00', 'dst01', 'dst02'],
          reveals: [{ id: 'dst00', value: '2' }, { id: 'dst01', value: '2' }, { id: 'dst02', value: '3' }]
        },
        {
          title: '② L 的第 1 列：A 的第 1 列除以 u₁₁',
          html: 'l₂₁=a₂₁/u₁₁=4/2=2；l₃₁=a₃₁/u₁₁=−2/2=−1。橙色同时标出左边用到的 A 元素和右边已算出的 u₁₁，蓝色是这一步填入的 L。',
          operands: ['src10', 'src20', 'dst00'], targets: ['dst10', 'dst20'],
          reveals: [{ id: 'dst10', value: '2' }, { id: 'dst20', value: '−1' }]
        },
        {
          title: '③ U 的第 2 行：A 的元素 − l₂₁ × 上面已算的数',
          html: 'u₂₂=a₂₂−l₂₁u₁₂=7−2×2=3；u₂₃=a₂₃−l₂₁u₁₃=7−2×3=1。',
          operands: ['src11', 'src12', 'dst10', 'dst01', 'dst02'], targets: ['dst11', 'dst12'],
          reveals: [{ id: 'dst11', value: '3' }, { id: 'dst12', value: '1' }]
        },
        {
          title: '④ L 的第 2 列：先减，再除以 u₂₂',
          html: 'l₃₂=[a₃₂−l₃₁u₁₂]/u₂₂=[4−(−1)×2]/3=2。',
          operands: ['src21', 'dst20', 'dst01', 'dst11'], targets: ['dst21'],
          reveals: [{ id: 'dst21', value: '2' }]
        },
        {
          title: '⑤ 右下角 u₃₃：最后一项',
          html: 'u₃₃=a₃₃−l₃₁u₁₃−l₃₂u₂₃=5−(−1)×3−2×1=6。',
          operands: ['src22', 'dst20', 'dst02', 'dst21', 'dst12'], targets: ['dst22'],
          reveals: [{ id: 'dst22', value: '6' }]
        },
        {
          title: '完成：右边才是 LU 的紧凑结果',
          html: '右边上三角与对角线是 U，下面三个数 2、−1、2 是 L 的严格下三角元素（L 的对角线补 1）。左边 A 始终保持原样。',
          operands: [],
          targets: ['dst00', 'dst01', 'dst02', 'dst10', 'dst11', 'dst12', 'dst20', 'dst21', 'dst22']
        }
      ]
    },
    'cholesky-lower': {
      kind: 'matrix',
      title: 'Cholesky：从对称的 A 逐列填出下三角 L',
      sourceLabel: '系数矩阵 A（固定不动）',
      resultLabel: '待填的下三角 L（右上为 0）',
      source: [['4', '−2', '6'], ['−2', '17', '5'], ['6', '5', '22']],
      resultInitial: [['', '0', '0'], ['', '', '0'], ['', '', '']],
      steps: [
        {
          title: '左边是完整的 A，右边只填 L 的下三角',
          html: 'A 是实对称矩阵，左边保持不动。右边上三角固定是 0；只从第一列开始往下算 L，每列先算对角线，再算下面。',
          operands: [], targets: []
        },
        {
          title: '① 左上角 l₁₁：给 a₁₁ 开方',
          html: 'l₁₁=√a₁₁=√4=2。左边 a₁₁ 是参与计算的数，右边 l₁₁ 是当前要填的结果。',
          operands: ['src00'], targets: ['dst00'], reveals: [{ id: 'dst00', value: '2' }]
        },
        {
          title: '② 第一列向下：a₂₁ 除以已算出的 l₁₁',
          html: 'l₂₁=a₂₁/l₁₁=−2/2=−1。橙色是左边的 a₂₁ 和右边已算出的 l₁₁。',
          operands: ['src10', 'dst00'], targets: ['dst10'], reveals: [{ id: 'dst10', value: '−1' }]
        },
        {
          title: '③ 第一列继续向下',
          html: 'l₃₁=a₃₁/l₁₁=6/2=3。',
          operands: ['src20', 'dst00'], targets: ['dst20'], reveals: [{ id: 'dst20', value: '3' }]
        },
        {
          title: '④ 第二列对角元：a₂₂ 减去左边平方和，再开方',
          html: 'l₂₂=√(a₂₂−l₂₁²)=√(17−(−1)²)=√16=4。',
          operands: ['src11', 'dst10'], targets: ['dst11'], reveals: [{ id: 'dst11', value: '4' }]
        },
        {
          title: '⑤ 第二列下方：先减两个数的积，再除',
          html: 'l₃₂=[a₃₂−l₃₁l₂₁]/l₂₂=[5−3×(−1)]/4=2。',
          operands: ['src21', 'dst20', 'dst10', 'dst11'], targets: ['dst21'], reveals: [{ id: 'dst21', value: '2' }]
        },
        {
          title: '⑥ 右下角 l₃₃：减掉两个平方',
          html: 'l₃₃=√(a₃₃−l₃₁²−l₃₂²)=√(22−3²−2²)=√9=3。',
          operands: ['src22', 'dst20', 'dst21'], targets: ['dst22'], reveals: [{ id: 'dst22', value: '3' }]
        },
        {
          title: '完成：右边 L 的下三角已经填满',
          html: 'L 下三角为 2、−1、3、4、2、3，右上角固定为 0；A 仍完整地留在左边。关系是 A=LLᵀ。',
          operands: [], targets: ['dst00', 'dst10', 'dst20', 'dst11', 'dst21', 'dst22']
        }
      ]
    },
    'diff-table': {
      kind: 'table',
      title: '差商表：从左到右逐格填',
      columns: ['xᵢ', 'f(xᵢ)', '一阶差商', '二阶差商', '三阶差商', '多项式因子'],
      rows: 4,
      cells: diffCells.concat([
        { id: 'g0', row: 0, col: 5, value: '1', show: 7 },
        { id: 'g1', row: 1, col: 5, value: 'x', show: 8 },
        { id: 'g2', row: 2, col: 5, value: 'x(x−1)', show: 9 },
        { id: 'g3', row: 3, col: 5, value: 'x(x−1)(x−2)', show: 10 }
      ]),
      steps: [
        {
          title: '已知节点和函数值',
          html: '先算左边五列差商，最右边的“多项式因子”留到最后逐行生成。每格口诀：分子“左边 − 左上”，分母“本行节点 − 向上对应阶数的节点”。',
          operands: [], targets: []
        },
        {
          title: '一阶差商：先算相邻两行',
          html: 'f[x₀,x₁] = (f₁ − f₀) / (x₁ − x₀) = (3 − 1) / (1 − 0) = 2。',
          operands: ['f0', 'f1', 'x0', 'x1'], targets: ['d11']
        },
        {
          title: '继续往下一行',
          html: 'f[x₁,x₂] = (9 − 3) / (2 − 1) = 6。',
          operands: ['f1', 'f2', 'x1', 'x2'], targets: ['d21']
        },
        {
          title: '一阶差商最后一行',
          html: 'f[x₂,x₃] = (25 − 9) / (3 − 2) = 16。',
          operands: ['f2', 'f3', 'x2', 'x3'], targets: ['d31']
        },
        {
          title: '二阶：用刚才算出的两个一阶差商',
          html: 'f[x₀,x₁,x₂] = (6 − 2) / (2 − 0) = 2。分子是“左边 6 − 左上 2”，分母向上跨两行。',
          operands: ['d11', 'd21', 'x0', 'x2'], targets: ['d22']
        },
        {
          title: '往下算另一个二阶差商',
          html: 'f[x₁,x₂,x₃] = (16 − 6) / (3 − 1) = 5。',
          operands: ['d21', 'd31', 'x1', 'x3'], targets: ['d32']
        },
        {
          title: '三阶：最右下角',
          html: 'f[x₀,x₁,x₂,x₃] = (5 − 2) / (3 − 0) = 1。',
          operands: ['d22', 'd32', 'x0', 'x3'], targets: ['d33']
        },
        {
          title: '补因子列①：第 1 行的因子是 1',
          html: '第 1 项都是常数，因子约定为 ω₀(x)=1。它不是题目给的，是因子列的起点。',
          operands: [], targets: ['g0']
        },
        {
          title: '补因子列②：上一行因子 × (x − x₀)',
          html: 'ω₁(x) = ω₀(x)·(x − x₀) = 1·(x − 0) = x。橙色是参与计算的上一个因子和 x₀，右边蓝色是新因子。',
          operands: ['g0', 'x0'], targets: ['g1']
        },
        {
          title: '补因子列③：再乘一个新括号',
          html: 'ω₂(x) = ω₁(x)·(x − x₁) = x·(x − 1) = x(x−1)。保留上一行整个因子，只在末尾添一个括号。',
          operands: ['g1', 'x1'], targets: ['g2']
        },
        {
          title: '补因子列④：最后一行',
          html: 'ω₃(x) = ω₂(x)·(x − x₂) = x(x−1)·(x − 2) = x(x−1)(x−2)。',
          operands: ['g2', 'x2'], targets: ['g3']
        },
        {
          title: '对角线系数，配同一行的因子',
          html: '差商系数沿对角线读：1、2、2、1；右边同一行是因子 1、x、x(x−1)、x(x−1)(x−2)。下一张表会把“系数 × 因子”逐项写成 Newton 多项式。',
          operands: [], targets: ['f0', 'g0', 'd11', 'g1', 'd22', 'g2', 'd33', 'g3']
        }
      ]
    },
    'diff-poly': {
      kind: 'table',
      title: '对角线系数：逐项拼出 Newton 多项式',
      columns: ['xᵢ', 'f(xᵢ)', '一阶差商', '二阶差商', '三阶差商', '多项式因子'],
      rows: 4,
      cells: diffCells.map(c => ({ ...c, show: 0 })).concat([
        { id: 'g0', row: 0, col: 5, value: '1', show: 1 },
        { id: 'g1', row: 1, col: 5, value: 'x', show: 2 },
        { id: 'g2', row: 2, col: 5, value: 'x(x−1)', show: 3 },
        { id: 'g3', row: 3, col: 5, value: 'x(x−1)(x−2)', show: 4 }
      ]),
      steps: [
        {
          title: '差商已算好；因子列现在逐行生成',
          html: 'Newton 插值只用对角线上的差商作系数。右边因子从 1 开始，每往下一行，把上一行因子再乘一个新括号；生成后再与同一行的系数相乘。',
          operands: [], targets: []
        },
        {
          title: '第 1 项：常数项',
          html: '系数 c₀ = f[x₀] = 1，因子是 1 → 1。',
          operands: [], targets: ['f0', 'g0']
        },
        {
          title: '第 2 项：一次项',
          html: '系数 c₁ = f[x₀,x₁] = 2；因子 = 上一行因子·(x − x₀) = 1·(x−0) = x → 2x。',
          operands: ['g0', 'x0'], targets: ['d11', 'g1']
        },
        {
          title: '第 3 项：保留旧因子，再添一个',
          html: '系数 c₂ = f[x₀,x₁,x₂] = 2；因子 = x·(x − x₁) = x(x−1) → 2x(x−1)。',
          operands: ['g1', 'x1'], targets: ['d22', 'g2']
        },
        {
          title: '第 4 项：三阶差商',
          html: '系数 c₃ = f[x₀,x₁,x₂,x₃] = 1；因子 = x(x−1)·(x − x₂) = x(x−1)(x−2)。',
          operands: ['g2', 'x2'], targets: ['d33', 'g3']
        },
        {
          title: '同一行相乘，全部相加',
          html: 'N₃(x) = 1 + 2x + 2x(x−1) + x(x−1)(x−2)。',
          operands: [], targets: ['f0', 'g0', 'd11', 'g1', 'd22', 'g2', 'd33', 'g3']
        }
      ]
    },
    'romberg': {
      kind: 'table',
      title: 'Romberg 表：逐行算，沿新行向右外推',
      columns: ['n', 'T', 'S', 'C', 'R'],
      rows: 4,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '1', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '0.9207355', show: 0 },
        { id: 'r1c0', row: 1, col: 0, value: '2', show: 1 },
        { id: 'r1c1', row: 1, col: 1, value: '0.9397933', show: 1 },
        { id: 'r1c2', row: 1, col: 2, value: '0.9461459', show: 2 },
        { id: 'r2c0', row: 2, col: 0, value: '4', show: 3 },
        { id: 'r2c1', row: 2, col: 1, value: '0.9445135', show: 3 },
        { id: 'r2c2', row: 2, col: 2, value: '0.9460869', show: 4 },
        { id: 'r2c3', row: 2, col: 3, value: '0.9460830', show: 5 },
        { id: 'r3c0', row: 3, col: 0, value: '8', show: 6 },
        { id: 'r3c1', row: 3, col: 1, value: '0.9456909', show: 6 },
        { id: 'r3c2', row: 3, col: 2, value: '0.9460833', show: 7 },
        { id: 'r3c3', row: 3, col: 3, value: '0.9460831', show: 8 },
        { id: 'r3c4', row: 3, col: 4, value: '0.9460831', show: 9 }
      ],
      steps: [
        {
          title: '先只有 T₁：还不能外推，继续分半',
          html: '先算一个区间的梯形值 T₁≈0.9207355。Romberg 表按行填：先得到一行的 T 值，再在本行从左向右外推；这一行填完，才去算下一行的 T 值。',
          operands: [], targets: []
        },
        {
          title: '① 步长减半：得到新一行 T₂',
          html: '把区间二等分，算得 T₂≈0.9397933。现在相邻两行有了 T₁、T₂，才可以在第 2 行外推 S₂。',
          operands: [], targets: ['r1c1']
        },
        {
          title: '② 第 2 行向右外推：S₂',
          html: '用“本行新值 T₂、上一行旧值 T₁”：S₂=(4T₂−T₁)/3=(4×0.9397933−0.9207355)/3≈0.9461459。',
          operands: ['r1c1', 'r0c1'], targets: ['r1c2']
        },
        {
          title: '③ 再分半：得到新一行 T₄',
          html: '第 2 行已经填完，继续把步长减半，算得 T₄≈0.9445135。',
          operands: [], targets: ['r2c1']
        },
        {
          title: '④ 第 4 行向右：先算 S₄',
          html: 'S₄=(4T₄−T₂)/3≈(4×0.9445135−0.9397933)/3≈0.9460869。',
          operands: ['r2c1', 'r1c1'], targets: ['r2c2']
        },
        {
          title: '⑤ 同一行继续向右：C₄',
          html: '用本行刚算出的 S₄ 和上一行的 S₂：C₄=(16S₄−S₂)/15≈0.9460830。',
          operands: ['r2c2', 'r1c2'], targets: ['r2c3']
        },
        {
          title: '⑥ 第 4 行填完，再分半：T₈',
          html: '本行 T₄、S₄、C₄ 都齐了，再得到下一行的 T₈≈0.9456909。',
          operands: [], targets: ['r3c1']
        },
        {
          title: '⑦ 第 8 行向右：S₈',
          html: 'S₈=(4T₈−T₄)/3≈(4×0.9456909−0.9445135)/3≈0.9460833（按表内舍入）。',
          operands: ['r3c1', 'r2c1'], targets: ['r3c2']
        },
        {
          title: '⑧ 同一行继续向右：C₈',
          html: 'C₈=(16S₈−S₄)/15≈(16×0.9460833−0.9460869)/15≈0.9460831。',
          operands: ['r3c2', 'r2c2'], targets: ['r3c3']
        },
        {
          title: '⑨ 最后向右外推：R₈',
          html: 'R₈=(64C₈−C₄)/63≈(64×0.9460831−0.9460830)/63≈0.9460831。',
          operands: ['r3c3', 'r2c3'], targets: ['r3c4']
        },
        {
          title: '一行填满再开下一行，右下角是最终答案',
          html: '顺序：T₁ → T₂ → S₂ → T₄ → S₄ → C₄ → T₈ → S₈ → C₈ → R₈。I≈R₈≈0.9460831；外推分母依次是 3、15、63。',
          operands: [], targets: ['r3c4']
        }
      ]
    },
    'heun-2025': {
      kind: 'table',
      title: '改进 Euler：2025/2024 真题第一步',
      columns: ['n', 'xₙ', 'yₙ', '预测 yₚ', '校正 y_q', '新值 yₙ₊₁'],
      rows: 1,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '0', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '0', show: 0 },
        { id: 'r0c2', row: 0, col: 2, value: '1', show: 0 },
        { id: 'r0c3', row: 0, col: 3, value: '11/10 = 1.1', show: 1 },
        { id: 'r0c4', row: 0, col: 4, value: '1201/1100 ≈ 1.091818', show: 2 },
        { id: 'r0c5', row: 0, col: 5, value: '2411/2200 ≈ 1.095909', show: 3 }
      ],
      steps: [
        {
          title: '读题：h = 0.1，f(x,y) = y − 2x/y，y(0) = 1',
          html: '目标只求第一步 y₁，即 x₁=0.1 处的近似值。预测和校正都从旧值 y₀=1 出发，最后才取平均。',
          operands: [], targets: []
        },
        {
          title: '① 预测：用起点 (0,1) 的斜率走一步',
          html: 'yₚ = y₀ + 0.1·f(0,1) = 1 + 0.1×(1 − 0) = 11/10 = 1.1。',
          operands: ['r0c1', 'r0c2'], targets: ['r0c3']
        },
        {
          title: '② 校正：把预测值代进右端，但从 y₀ 出发',
          html: 'f(0.1, yₚ) = 1.1 − 0.2/1.1 = 101/110；y_q = y₀ + 0.1·f(0.1,yₚ) = 1 + 101/1100 = 1201/1100 ≈ 1.091818。',
          operands: ['r0c2', 'r0c3'], targets: ['r0c4']
        },
        {
          title: '③ 取平均，得到 y₁',
          html: 'y₁ = (yₚ + y_q) / 2 = (11/10 + 1201/1100) / 2 = 2411/2200 ≈ 1.095909。',
          operands: ['r0c3', 'r0c4'], targets: ['r0c5']
        },
        {
          title: '别忘了对比 Euler',
          html: '同一步用普通 Euler：y₁ = y₀ + 0.1·f(0,1) = 11/10 = 1.1。改进 Euler 多了校正，结果约 1.095909。',
          operands: [], targets: ['r0c5']
        }
      ]
    },
    'jacobi-ppt': {
      kind: 'table',
      title: 'Jacobi 迭代：整轮都只用旧值',
      columns: ['k', 'x₁⁽ᵏ⁾', 'x₂⁽ᵏ⁾', 'x₃⁽ᵏ⁾'],
      rows: 3,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '0', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '0', show: 0 },
        { id: 'r0c2', row: 0, col: 2, value: '0', show: 0 },
        { id: 'r0c3', row: 0, col: 3, value: '0', show: 0 },
        { id: 'r1c0', row: 1, col: 0, value: '1', show: 0 },
        { id: 'r1c1', row: 1, col: 1, value: '7.2', show: 1 },
        { id: 'r1c2', row: 1, col: 2, value: '8.3', show: 2 },
        { id: 'r1c3', row: 1, col: 3, value: '8.4', show: 3 },
        { id: 'r2c0', row: 2, col: 0, value: '2', show: 0 },
        { id: 'r2c1', row: 2, col: 1, value: '9.71', show: 4 },
        { id: 'r2c2', row: 2, col: 2, value: '10.70', show: 5 },
        { id: 'r2c3', row: 2, col: 3, value: '11.50', show: 6 }
      ],
      steps: [
        {
          title: '初值 x⁽⁰⁾ = (0,0,0)，A 和 b 见上方',
          html: 'Jacobi 的每一行都移项、除以本行对角元。关键是：算整轮新值时，右边全部用上一轮旧值。',
          operands: [], targets: []
        },
        {
          title: '第一轮 x₁⁽¹⁾',
          html: 'x₁⁽¹⁾ = [72 − (−1)·x₂⁽⁰⁾ − (−2)·x₃⁽⁰⁾] / 10 = (72 + 0 + 0) / 10 = 7.2。',
          operands: ['r0c2', 'r0c3'], targets: ['r1c1']
        },
        {
          title: '第一轮 x₂⁽¹⁾：不拿刚算出的 7.2',
          html: 'x₂⁽¹⁾ = [83 − (−1)·x₁⁽⁰⁾ − (−2)·x₃⁽⁰⁾] / 10 = 8.3。右边仍然全是第 0 轮的值。',
          operands: ['r0c1', 'r0c3'], targets: ['r1c2']
        },
        {
          title: '第一轮 x₃⁽¹⁾',
          html: 'x₃⁽¹⁾ = [42 − (−1)·x₁⁽⁰⁾ − (−1)·x₂⁽⁰⁾] / 5 = 42 / 5 = 8.4。',
          operands: ['r0c1', 'r0c2'], targets: ['r1c3']
        },
        {
          title: '第二轮开始：上一轮整行现在都变成旧值',
          html: 'x₁⁽²⁾ = [72 − (−1)×8.3 − (−2)×8.4] / 10 = (72+8.3+16.8)/10 = 9.71。',
          operands: ['r1c2', 'r1c3'], targets: ['r2c1']
        },
        {
          title: '第二轮 x₂⁽²⁾：用第 1 轮旧值',
          html: 'x₂⁽²⁾ = [83 − (−1)×7.2 − (−2)×8.4] / 10 = (83+7.2+16.8)/10 = 10.70。',
          operands: ['r1c1', 'r1c3'], targets: ['r2c2']
        },
        {
          title: '第二轮 x₃⁽²⁾',
          html: 'x₃⁽²⁾ = [42 − (−1)×7.2 − (−1)×8.3] / 5 = (42+7.2+8.3)/5 = 11.50。',
          operands: ['r1c1', 'r1c2'], targets: ['r2c3']
        },
        {
          title: '一轮结束，才整体换新',
          html: 'x⁽²⁾ = (9.71, 10.70, 11.50)。回头看重播，你会发现 Jacobi 同一轮内从不引用刚算出的新分量。',
          operands: [], targets: ['r2c1', 'r2c2', 'r2c3']
        }
      ]
    },
    'power-ppt': {
      kind: 'table',
      title: '幂法前两轮：乘 A → 取最大模 → 归一化',
      columns: ['轮次 k', 'vₖ = Auₖ₋₁', 'μₖ = max|vᵢ|', 'uₖ = vₖ / μₖ'],
      rows: 2,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '1', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '(2, 4, 1)', show: 1 },
        { id: 'r0c2', row: 0, col: 2, value: '4', show: 2 },
        { id: 'r0c3', row: 0, col: 3, value: '(0.5, 1, 0.25)', show: 3 },
        { id: 'r1c0', row: 1, col: 0, value: '2', show: 0 },
        { id: 'r1c1', row: 1, col: 1, value: '(4.5, 9, 7.75)', show: 4 },
        { id: 'r1c2', row: 1, col: 2, value: '9', show: 5 },
        { id: 'r1c3', row: 1, col: 3, value: '(0.5, 1, 0.8611)', show: 6 }
      ],
      steps: [
        {
          title: '初始向量 u₀ = (0, 0, 1)，每轮做三件事',
          html: 'A = [[2,3,2],[10,3,4],[3,6,1]]。幂法每轮先做矩阵乘向量 vₖ=Auₖ₋₁，再取绝对值最大的分量 μₖ，最后全部除以 μₖ。',
          operands: [], targets: []
        },
        {
          title: '第 1 轮：先乘 A',
          html: 'v₁ = Au₀ = (2×0+3×0+2×1, 10×0+3×0+4×1, 3×0+6×0+1×1) = (2,4,1)。',
          operands: [], targets: ['r0c1']
        },
        {
          title: '取最大模的分量',
          html: '|2|、|4|、|1| 里最大的是 4，所以 μ₁ = 4。μₖ 就是当前的主特征值近似。',
          operands: ['r0c1'], targets: ['r0c2']
        },
        {
          title: '归一化，得到下一轮要用的 u₁',
          html: 'u₁ = v₁ / μ₁ = (2/4, 4/4, 1/4) = (0.5, 1, 0.25)。',
          operands: ['r0c1', 'r0c2'], targets: ['r0c3']
        },
        {
          title: '第 2 轮：用刚得到的 u₁ 再乘 A',
          html: 'v₂ = Au₁ = (2×0.5+3×1+2×0.25, 10×0.5+3×1+4×0.25, 3×0.5+6×1+1×0.25) = (4.5,9,7.75)。',
          operands: ['r0c3'], targets: ['r1c1']
        },
        {
          title: '最大模变成 9',
          html: '比 |4.5|、|9|、|7.75|，得 μ₂ = 9。',
          operands: ['r1c1'], targets: ['r1c2']
        },
        {
          title: '归一化',
          html: 'u₂ = (4.5/9, 9/9, 7.75/9) = (0.5, 1, 0.8611)。',
          operands: ['r1c1', 'r1c2'], targets: ['r1c3']
        },
        {
          title: '继续迭代，μₖ 会稳定到主特征值',
          html: '题目的最终结果 λ₁ ≈ 11，对应特征向量 u ≈ (0.5, 1, 0.75)。后面每轮重复：乘 A → 取最大模 → 归一化。',
          operands: [], targets: ['r1c3']
        }
      ]
    },
    'newton-ppt': {
      kind: 'table',
      title: 'Newton 法：一个公式，四步到位',
      columns: ['k', 'xₖ'],
      rows: 5,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '0', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '1.5', show: 0 },
        { id: 'r1c0', row: 1, col: 0, value: '1', show: 0 },
        { id: 'r1c1', row: 1, col: 1, value: '1.5970149', show: 1 },
        { id: 'r2c0', row: 2, col: 0, value: '2', show: 0 },
        { id: 'r2c1', row: 2, col: 1, value: '1.5945637', show: 2 },
        { id: 'r3c0', row: 3, col: 0, value: '3', show: 0 },
        { id: 'r3c1', row: 3, col: 1, value: '1.5945621', show: 3 },
        { id: 'r4c0', row: 4, col: 0, value: '4', show: 0 },
        { id: 'r4c1', row: 4, col: 1, value: '1.5945621', show: 4 }
      ],
      steps: [
        {
          title: '方程 x³+10x−20=0，取 x₀=1.5',
          html: '求根公式 xₖ₊₁ = xₖ − f(xₖ)/f′(xₖ)，其中 f′(x)=3x²+10。每次先把旧 x 代入 f 和 f′，再减。',
          operands: [], targets: []
        },
        {
          title: '第 1 步：x₀ = 1.5',
          html: 'f(1.5)=−1.625，f′(1.5)=16.75；x₁=1.5−(−1.625)/16.75≈1.5970149。负号使 −f/f′ 变成加。',
          operands: ['r0c1'], targets: ['r1c1']
        },
        {
          title: '第 2 步：代入 x₁',
          html: 'f(1.5970149)≈0.0432666，f′(1.5970149)≈17.6513700；x₂≈1.5970149−0.0432666/17.6513700≈1.5945637。',
          operands: ['r1c1'], targets: ['r2c1']
        },
        {
          title: '第 3 步：已经非常接近',
          html: 'f(1.5945637)≈0.00002877，f′(1.5945637)≈17.6279006；x₃≈1.5945637−0.00002877/17.6279006≈1.5945621。',
          operands: ['r2c1'], targets: ['r3c1']
        },
        {
          title: '第 4 步：相邻两次已经不变',
          html: 'x₃ 处的 f 已接近 0，修正量约为 0，所以 x₄≈1.5945621。',
          operands: ['r3c1'], targets: ['r4c1']
        },
        {
          title: '四步稳定：x* ≈ 1.5945621',
          html: '单根附近 Newton 二阶收敛：误差会平方级变小，所以第一轮到第二位、后面几位迅速稳定。但这依赖初值足够近且 f′(x*)≠0。',
          operands: [], targets: ['r4c1']
        }
      ]
    },
    'sig-digits': {
      kind: 'table',
      title: '有效数字：从末位读出误差限',
      columns: ['近似数', '标准形式', 'n / m', '绝对误差限'],
      rows: 3,
      cells: [
        { id: 'r0c0', row: 0, col: 0, value: '1234', show: 0 },
        { id: 'r0c1', row: 0, col: 1, value: '0.1234×10⁴', show: 1 },
        { id: 'r0c2', row: 0, col: 2, value: 'n=4，m=4', show: 1 },
        { id: 'r0c3', row: 0, col: 3, value: '0.5×10⁰=0.5', show: 2 },
        { id: 'r1c0', row: 1, col: 0, value: '0.01234', show: 0 },
        { id: 'r1c1', row: 1, col: 1, value: '0.1234×10⁻¹', show: 3 },
        { id: 'r1c2', row: 1, col: 2, value: 'n=4，m=−1', show: 3 },
        { id: 'r1c3', row: 1, col: 3, value: '0.5×10⁻⁵=0.000005', show: 4 },
        { id: 'r2c0', row: 2, col: 0, value: '0.02040', show: 0 },
        { id: 'r2c1', row: 2, col: 1, value: '0.2040×10⁻¹', show: 5 },
        { id: 'r2c2', row: 2, col: 2, value: 'n=4，m=−1', show: 5 },
        { id: 'r2c3', row: 2, col: 3, value: '0.5×10⁻⁵=0.000005', show: 6 }
      ],
      steps: [
        {
          title: '先找第一个非零数字',
          html: '有效数字从第一个非零数字数到末位，末尾的 0 也算一位。把近似数写成标准形式 ±0.a₁a₂…×10ᵐ，后面的误差限只看位数 n 和指数 m。',
          operands: [], targets: []
        },
        {
          title: '1234：写标准形式，数位数',
          html: '0.1234×10⁴：有效数字是 1、2、3、4，所以 n=4；标准形式乘了 10⁴，所以 m=4。',
          operands: ['r0c0'], targets: ['r0c1', 'r0c2']
        },
        {
          title: '第 1 行：代入 m−n',
          html: '绝对误差限 = 1/2×10^(m−n) = 1/2×10^(4−4) = 0.5。',
          operands: ['r0c1', 'r0c2'], targets: ['r0c3']
        },
        {
          title: '0.01234：前面的 0 不算有效数字',
          html: '从第一个非零数字 1 开始数：1、2、3、4 共 4 位。写成 0.1234×10⁻¹，所以 n=4，m=−1。',
          operands: ['r1c0'], targets: ['r1c1', 'r1c2']
        },
        {
          title: '第 2 行：指数是 m−n，不是小数位数',
          html: '1/2×10^(−1−4) = 0.5×10⁻⁵ = 0.000005。',
          operands: ['r1c1', 'r1c2'], targets: ['r1c3']
        },
        {
          title: '0.02040：末尾的 0 也算一位',
          html: '从 2 数到最后一个 0：2、0、4、0 共 4 位；最前面的两个 0 只是定位用，不算。标准形式 0.2040×10⁻¹，n=4，m=−1。',
          operands: ['r2c0'], targets: ['r2c1', 'r2c2']
        },
        {
          title: '第 3 行：和第 2 行相同的指数',
          html: 'm−n = −1−4 = −5，误差限 = 1/2×10⁻⁵ = 0.000005。末位的 0 虽然是 0，仍然贡献一位有效数字。',
          operands: ['r2c1', 'r2c2'], targets: ['r2c3']
        },
        {
          title: '看标准形式里的 m 和 n',
          html: '误差限 = 1/2×10^(m−n)。第一行 m=4,n=4；第二、三行 m=−1,n=4，所以差 5 位。不要只数小数点后面有几位。',
          operands: [], targets: ['r0c3', 'r1c3', 'r2c3']
        }
      ]
    },
    'lsq-table': {
      kind: 'table',
      title: '一次最小二乘：逐点填表，再求四个和',
      columns: ['i', '1', '2', '3', '4', '5', '6', '7', 'Σ'],
      rows: 4,
      cells: lsqCells,
      steps: [
        {
          title: '先把原始数据抄进表',
          html: '按课件的统计表：第一列写属性 xᵢ、yᵢ、xᵢ²、xᵢyᵢ，上面 1–7 是数据点，最右列 Σ 是每一行的和。xᵢ²、xᵢyᵢ 不是题目直接给的，下面逐点算出。',
          operands: [], targets: []
        },
        {
          title: '第 1 个点：x=1，y=0.5',
          html: 'x² = 1×1 = 1；xy = 1×0.5 = 0.5。',
          operands: ['r0c1', 'r1c1'], targets: ['r2c1', 'r3c1']
        },
        {
          title: '第 2 个点：x=2，y=2.5',
          html: 'x² = 2×2 = 4；xy = 2×2.5 = 5.0。',
          operands: ['r0c2', 'r1c2'], targets: ['r2c2', 'r3c2']
        },
        {
          title: '第 3 个点：x=3，y=2.0',
          html: 'x² = 3×3 = 9；xy = 3×2.0 = 6.0。',
          operands: ['r0c3', 'r1c3'], targets: ['r2c3', 'r3c3']
        },
        {
          title: '第 4 个点：x=4，y=4.0',
          html: 'x² = 4×4 = 16；xy = 4×4.0 = 16.0。',
          operands: ['r0c4', 'r1c4'], targets: ['r2c4', 'r3c4']
        },
        {
          title: '第 5 个点：x=5，y=3.5',
          html: 'x² = 5×5 = 25；xy = 5×3.5 = 17.5。',
          operands: ['r0c5', 'r1c5'], targets: ['r2c5', 'r3c5']
        },
        {
          title: '第 6 个点：x=6，y=6.0',
          html: 'x² = 6×6 = 36；xy = 6×6.0 = 36.0。',
          operands: ['r0c6', 'r1c6'], targets: ['r2c6', 'r3c6']
        },
        {
          title: '第 7 个点：x=7，y=5.5',
          html: 'x² = 7×7 = 49；xy = 7×5.5 = 38.5。xᵢ²、xᵢyᵢ 两行都算完了。',
          operands: ['r0c7', 'r1c7'], targets: ['r2c7', 'r3c7']
        },
        {
          title: 'Σ：把每一行横向加起来',
          html: 'Sx=1+2+3+4+5+6+7=28；Sy=24；Sxx=140；Sxy=119.5。再把数据点个数 n=7 记在 Sx 的右下角矩阵位置。',
          operands: [], targets: ['r0c8', 'r1c8', 'r2c8', 'r3c8']
        },
        {
          title: '把四个和代入正则方程组',
          html: '[ [n, Sx], [Sx, Sxx] ]·[a₀,a₁]ᵀ = [Sy, Sxy]ᵀ → [ [7, 28], [28, 140] ]·[a₀,a₁]ᵀ = [24, 119.5]ᵀ。',
          operands: [], targets: ['r0c8', 'r1c8', 'r2c8', 'r3c8']
        },
        {
          title: '解方程，写出一次拟合函数',
          html: '解得 a₀≈0.0714、a₁≈0.8393，所以 P₁(x)=0.0714+0.8393x。五个和量各归其位：n 放系数矩阵左上，Sx 放两侧，Sxx 放右下，Sy/Sxy 放右端。',
          operands: [], targets: ['r0c8', 'r1c8', 'r2c8', 'r3c8']
        }
      ]
    }
  };

  function renderTable(def, index) {
    const cellAt = new Map(def.cells.map(cell => [`${cell.row}:${cell.col}`, cell]));
    const rows = [];
    for (let r = 0; r < def.rows; r++) {
      const row = [];
      for (let c = 0; c < def.columns.length; c++) {
        const cell = cellAt.get(`${r}:${c}`);
        if (!cell) {
          row.push('<td class="lab-empty" aria-hidden="true"></td>');
          continue;
        }
        const visible = cell.show <= index;
        const classes = ['lab-cell'];
        if (!visible) classes.push('is-pending');
        if (visible && index > 0 && cell.show === index) classes.push('is-new');
        row.push(`<td class="${classes.join(' ')}" data-cell="${cell.id}" aria-label="${visible ? cell.value : '待计算'}">${visible ? cell.value : '·'}</td>`);
      }
      rows.push(`<tr>${row.join('')}</tr>`);
    }
    const head = def.columns.map(label => `<th scope="col">${label}</th>`).join('');
    return `<table class="lab-table" aria-label="${def.title}"><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }

  function renderMatrix(def, index) {
    const size = def.source.length;
    const values = new Map();
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        values.set(`src${r}${c}`, { value: def.source[r][c], show: true, born: 0 });
        const initial = def.resultInitial[r][c];
        values.set(`dst${r}${c}`, { value: initial, show: initial !== '', born: 0 });
      }
    }
    for (let k = 0; k <= index; k++) {
      (def.steps[k].reveals || []).forEach(item => values.set(item.id, { value: item.value, show: true, born: k }));
    }
    const heads = Array.from({ length: size }, (_, j) => `<th scope="col">${j + 1}</th>`).join('');
    function table(prefix, label) {
      const rows = [];
      for (let r = 0; r < size; r++) {
        const row = [`<th scope="row">${r + 1}</th>`];
        for (let c = 0; c < size; c++) {
          const id = `${prefix}${r}${c}`;
          const cell = values.get(id);
          const classes = ['lab-cell', 'lab-matrix-cell'];
          if (!cell.show) classes.push('is-pending');
          if (cell.value === '0') classes.push('is-zero');
          if (index > 0 && cell.born === index) classes.push('is-new');
          const shown = cell.show ? cell.value : '·';
          row.push(`<td class="${classes.join(' ')}" data-cell="${id}" aria-label="${label}，第${r + 1}行第${c + 1}列，${cell.show ? cell.value : '待填'}">${shown}</td>`);
        }
        rows.push(`<tr>${row.join('')}</tr>`);
      }
      return `<table class="lab-table lab-matrix" aria-label="${label}"><thead><tr><th aria-hidden="true"></th>${heads}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
    }
    return `<div class="lab-matrix-pair" role="group" aria-label="从原矩阵到结果矩阵">
      <div class="lab-matrix-pane source"><span class="lab-pane-label">${def.sourceLabel}</span>${table('src', def.sourceLabel)}</div>
      <span class="lab-matrix-arrow" aria-hidden="true">→</span>
      <div class="lab-matrix-pane result"><span class="lab-pane-label">${def.resultLabel}</span>${table('dst', def.resultLabel)}</div>
    </div>`;
  }

  roots.forEach(root => {
    const def = labs[root.dataset.lab];
    if (!def) return;
    root.classList.add('lab');
    root.innerHTML = `
      <div class="lab-head">
        <div class="lab-heading">
          <span class="lab-kicker">分步演算</span>
          <span class="lab-title"></span>
          <div class="lab-legend" aria-label="颜色图例">
            <span><i class="lab-key operand" aria-hidden="true"></i>参与计算</span>
            <span><i class="lab-key target" aria-hidden="true"></i>当前在算</span>
          </div>
        </div>
        <span class="lab-count"></span>
      </div>
      <div class="lab-stage"></div>
      <div class="lab-explain" aria-live="polite" aria-atomic="true"></div>
      <div class="lab-controls">
        <button type="button" class="lab-btn lab-prev"><span aria-hidden="true">←</span> 上一步</button>
        <div class="lab-dots" role="group" aria-label="演算步骤"></div>
        <button type="button" class="lab-btn lab-replay">重放</button>
        <button type="button" class="lab-btn primary lab-next">下一步 <span aria-hidden="true">→</span></button>
      </div>`;
    const stage = root.querySelector('.lab-stage');
    const explain = root.querySelector('.lab-explain');
    const count = root.querySelector('.lab-count');
    const dots = root.querySelector('.lab-dots');
    const prev = root.querySelector('.lab-prev');
    const next = root.querySelector('.lab-next');
    const replay = root.querySelector('.lab-replay');
    root.querySelector('.lab-title').textContent = def.title;
    let index = 0;

    function render() {
      const step = def.steps[index];
      stage.innerHTML = def.kind === 'matrix' ? renderMatrix(def, index) : renderTable(def, index);
      for (const id of step.operands || []) stage.querySelector(`[data-cell="${id}"]`)?.classList.add('is-operand');
      for (const id of step.targets || []) stage.querySelector(`[data-cell="${id}"]`)?.classList.add('is-target');
      explain.innerHTML = `<strong class="lab-explain-title">${step.title}</strong><span>${step.html}</span>`;
      count.textContent = `第 ${index + 1} / ${def.steps.length} 步`;
      prev.disabled = index === 0;
      next.disabled = index === def.steps.length - 1;
      next.innerHTML = index === def.steps.length - 1 ? '已完成' : '下一步 <span aria-hidden="true">→</span>';
      replay.disabled = index === 0;
      dots.innerHTML = def.steps.map((_, i) => `<button type="button" class="lab-dot${i === index ? ' is-current' : ''}${i < index ? ' is-past' : ''}" data-step="${i}" aria-label="跳到第 ${i + 1} 步" ${i === index ? 'aria-current="step"' : ''}></button>`).join('');
      dots.querySelectorAll('.lab-dot').forEach(dot => dot.addEventListener('click', () => go(Number(dot.dataset.step), false)));
    }

    function go(nextIndex, feedback = true) {
      if (nextIndex < 0 || nextIndex >= def.steps.length || nextIndex === index) return;
      const forward = nextIndex > index;
      index = nextIndex;
      render();
      if (feedback) {
        if (index === def.steps.length - 1 && forward) sound('labDone');
        else sound(forward ? 'step' : 'stepBack');
      }
    }

    prev.addEventListener('click', () => go(index - 1));
    next.addEventListener('click', () => go(index + 1));
    replay.addEventListener('click', () => {
      index = 0;
      render();
      sound('stepBack');
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(index - 1);
      }
    });
    render();
  });
})();
