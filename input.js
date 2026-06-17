const tbody = document.getElementById('data-body');
const filterDate = document.getElementById('filterDate');
const filterName = document.getElementById('filterName');

let records = JSON.parse(localStorage.getItem("pokerRecords") || "[]");
let players = JSON.parse(localStorage.getItem("pokerPlayers") || "[]");

let lineChart;

// 空データ判定（強化版）
function isEmptyRecord(r) {
  if (!r) return true;
  if (!r.date) return true;
  return r.rebuyTotal === 0 && r.finalChips === 0 && r.profit === 0;
}

// 名前フィルタ更新
function updatePlayerFilter() {
  filterName.innerHTML = `<option value="">全ての名前</option>`;
  players.forEach(name => {
    const op = document.createElement("option");
    op.value = name;
    op.textContent = name;
    filterName.appendChild(op);
  });
}

// 日付フィルタ更新
function updateDateFilter() {
  const dates = [...new Set(
    records
      .filter(r => !isEmptyRecord(r) && r.date)
      .map(r => r.date)
  )].sort();

  filterDate.innerHTML = `<option value="">全ての日付</option>`;

  dates.forEach(d => {
    const op = document.createElement("option");
    op.value = d;
    op.textContent = d;
    filterDate.appendChild(op);
  });
}

// テーブル表示（名前＋日付フィルタ対応）
function renderTable() {
  const filterDateValue = filterDate.value;
  const filterNameValue = filterName.value;

  const valid = records
    .map((r, idx) => ({ ...r, _idx: idx }))
    .filter(r => !isEmptyRecord(r));

  tbody.innerHTML = "";

  valid
    .filter(r => (!filterDateValue || r.date === filterDateValue))
    .filter(r => (!filterNameValue || r.name === filterNameValue))
    .forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.date}</td>
        <td>${r.name}</td>
        <td>${r.rebuyTotal}</td>
        <td>${r.finalChips}</td>
        <td>${r.profit}</td>
        <td><button class="delete-row" data-idx="${r._idx}">削除</button></td>
      `;
      tbody.appendChild(tr);
    });

  // 削除ボタン
  document.querySelectorAll(".delete-row").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);

      if (!confirm("このデータを削除しますか？")) return;

      records.splice(idx, 1);
      localStorage.setItem("pokerRecords", JSON.stringify(records));
      updateDateFilter();
      renderTable();
      updateTotals();
      updateLineChart();
    });
  });
}

// 合計表示
function updateTotals() {
  const filterDateValue = filterDate.value;

  // ★ 選択した日付だけに絞る
  const valid = records.filter(r =>
    !isEmptyRecord(r) &&
    (!filterDateValue || r.date === filterDateValue)
  );

  let totalRebuy = 0;
  let totalFinalChips = 0;
  let totalProfit = 0;

  valid.forEach(r => {
    totalRebuy += r.rebuyTotal;
    totalFinalChips += r.finalChips;
    totalProfit += r.profit;
  });

  document.getElementById("totalRebuy").textContent = totalRebuy;
  document.getElementById("totalFinalChips").textContent = totalFinalChips;
  document.getElementById("totalProfit").textContent = totalProfit;
}


// 全体折れ線グラフ
function updateLineChart() {
  const valid = records.filter(r => !isEmptyRecord(r));
  const playersSet = [...new Set(valid.map(r => r.name))];
  const dates = [...new Set(valid.map(r => r.date))].sort();

  const datasets = playersSet.map(name => {
    const color = `hsl(${Math.random() * 360}, 70%, 60%)`;
    return {
      label: name,
      data: dates.map(d => {
        const rec = valid.find(r => r.date === d && r.name === name);
        return rec ? rec.profit : null;
      }),
      borderColor: color,
      backgroundColor: color + "55",
      spanGaps: true
    };
  });

  const totalData = dates.map(d =>
    valid.filter(r => r.date === d).reduce((s, r) => s + r.profit, 0)
  );

  datasets.push({
    label: "全体合計",
    data: totalData,
    borderColor: "black",
    borderWidth: 3,
    pointRadius: 5
  });

  if (lineChart) lineChart.destroy();

  lineChart = new Chart(document.getElementById('lineChart'), {
    type: 'line',
    data: { labels: dates, datasets }
  });
}

// フィルタ変更時に再描画
filterDate.addEventListener("change", () => {
  renderTable();
  updateTotals();
});
filterName.addEventListener("change", renderTable);

// 初期表示
updatePlayerFilter();
updateDateFilter();
renderTable();
updateTotals();
updateLineChart();
