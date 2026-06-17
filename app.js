const form = document.getElementById('entry-form');
const tbody = document.getElementById('data-body');
const playerSelect = document.getElementById('playerSelect');

// データ保存用
const records = [];

let lineChart;
let personalChart;

// ランダム色生成
function randomColor() {
  return `hsl(${Math.random() * 360}, 70%, 60%)`;
}

// 全体折れ線グラフ更新
function updateLineChart() {
  const players = [...new Set(records.map(r => r.name))];
  const dates = [...new Set(records.map(r => r.date))].sort();

  const datasets = players.map(name => {
    const color = randomColor();
    return {
      label: name,
      data: dates.map(d => {
        const rec = records.find(r => r.date === d && r.name === name);
        return rec ? rec.profit : null;
      }),
      borderColor: color,
      backgroundColor: color + "55",
      spanGaps: true
    };
  });

  const totalData = dates.map(d => {
    return records
      .filter(r => r.date === d)
      .reduce((sum, r) => sum + r.profit, 0);
  });

  datasets.push({
    label: "全体合計",
    data: totalData,
    borderColor: "black",
    backgroundColor: "black",
    borderWidth: 3,
    pointRadius: 5
  });

  if (lineChart) lineChart.destroy();

  lineChart = new Chart(document.getElementById('lineChart'), {
    type: 'line',
    data: { labels: dates, datasets },
    options: { responsive: true }
  });
}

// 個人グラフ更新
function updatePersonalChart(playerName) {
  if (!playerName) return;

  const dates = [...new Set(records.map(r => r.date))].sort();

  const data = dates.map(d => {
    const rec = records.find(r => r.date === d && r.name === playerName);
    return rec ? rec.profit : null;
  });

  if (personalChart) personalChart.destroy();

  personalChart = new Chart(document.getElementById('personalChart'), {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: `${playerName} の収支`,
        data,
        borderColor: "red",
        backgroundColor: "red",
        borderWidth: 3,
        pointRadius: 5,
        spanGaps: true
      }]
    },
    options: { responsive: true }
  });
}

// プレイヤー選択変更時
playerSelect.addEventListener('change', () => {
  updatePersonalChart(playerSelect.value);
});

// 入力処理
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const date = document.getElementById('date').value;
  const name = document.getElementById('name').value;
  const rebuy = Number(document.getElementById('rebuy').value);
  const profit = Number(document.getElementById('profit').value);

  records.push({ date, name, rebuy, profit });

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${date}</td>
    <td>${name}</td>
    <td>${rebuy}</td>
    <td>${profit}</td>
  `;
  tbody.appendChild(tr);

  // プレイヤー名をセレクトに追加（重複なし）
  if (![...playerSelect.options].some(o => o.value === name)) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    playerSelect.appendChild(option);
  }

  updateLineChart();

  form.reset();
});
