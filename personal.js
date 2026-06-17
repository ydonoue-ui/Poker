const playerSelect = document.getElementById("playerSelect");
const dateInput = document.getElementById("dateInput");
const personalForm = document.getElementById("personalForm");
const addRebuy = document.getElementById("addRebuy");
const finalChipsInput = document.getElementById("finalChips");
const deleteRecordBtn = document.getElementById("deleteRecord");

const calendarDiv = document.getElementById("calendar");
const personalSummary = document.getElementById("personalSummary");

let personalChart;

let records = JSON.parse(localStorage.getItem("pokerRecords") || "[]");
let players = JSON.parse(localStorage.getItem("pokerPlayers") || "[]");

// 空データ判定（強化版）
function isEmptyRecord(r) {
  if (!r) return true;
  if (!r.date) return true;
  return r.rebuyTotal === 0 && r.finalChips === 0 && r.profit === 0;
}

// プレイヤー一覧をセレクトに反映
function updatePlayerSelect() {
  playerSelect.innerHTML = `<option value="">選択してください</option>`;
  players.forEach(name => {
    const op = document.createElement("option");
    op.value = name;
    op.textContent = name;
    playerSelect.appendChild(op);
  });
}
updatePlayerSelect();

// 月管理
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

// 今日
dateInput.value = new Date().toISOString().slice(0, 10);

// プレイヤー選択時
playerSelect.addEventListener("change", () => {
  const name = playerSelect.value;
  if (!name) {
    if (personalChart) personalChart.destroy();
    personalSummary.innerHTML = "";
    calendarDiv.innerHTML = "";
    return;
  }

  updatePersonalChart(name);
  updatePersonalSummary(name);
  renderCalendar();
});

// 日付変更時 → その日のデータをフォームに反映
dateInput.addEventListener("change", () => {
  const name = playerSelect.value;
  const date = dateInput.value;
  if (!name || !date) return;

  const rec = records.find(r => r.name === name && r.date === date);
  finalChipsInput.value = rec ? rec.finalChips : "";
});

// データ更新
personalForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = playerSelect.value;
  const date = dateInput.value;

  if (!name || !date) return;

  const addRebuyValue = Number(addRebuy.value);
  const finalChipsValue = Number(finalChipsInput.value);

  let rec = records.find(r => r.name === name && r.date === date);

  if (!rec) {
    rec = { date, name, rebuyTotal: 0, finalChips: 0, profit: 0 };
    records.push(rec);
  }

  if (!isNaN(addRebuyValue) && addRebuyValue > 0) {
    rec.rebuyTotal += addRebuyValue;
  }

  if (!isNaN(finalChipsValue)) {
    rec.finalChips = finalChipsValue;
  }

  rec.profit = rec.finalChips - rec.rebuyTotal;

  localStorage.setItem("pokerRecords", JSON.stringify(records));

  updatePersonalChart(name);
  updatePersonalSummary(name);
  renderCalendar();

  addRebuy.value = "";
});

// この日付のデータ削除（確認アラート付き）
deleteRecordBtn.addEventListener("click", () => {
  const name = playerSelect.value;
  const date = dateInput.value;
  if (!name || !date) return;

  if (!confirm(`${date} の ${name} のデータを削除しますか？`)) return;

  const idx = records.findIndex(r => r.name === name && r.date === date);
  if (idx === -1) return;

  records.splice(idx, 1);
  localStorage.setItem("pokerRecords", JSON.stringify(records));

  finalChipsInput.value = "";
  addRebuy.value = "";

  updatePersonalChart(name);
  updatePersonalSummary(name);
  renderCalendar();
});

// 個人グラフ
function updatePersonalChart(name) {
  const list = records.filter(r => r.name === name && !isEmptyRecord(r));
  const dates = [...new Set(list.map(r => r.date))].sort();

  const data = dates.map(d => {
    const rec = list.find(r => r.date === d);
    return rec ? rec.profit : null;
  });

  if (personalChart) personalChart.destroy();

  personalChart = new Chart(document.getElementById("personalChart"), {
    type: "line",
    data: {
      labels: dates,
      datasets: [{
        label: `${name} の勝ち負け`,
        data,
        borderColor: "red",
        borderWidth: 3,
        pointRadius: 5,
        spanGaps: true
      }]
    }
  });
}

// 個人収支まとめ
function updatePersonalSummary(name) {
  const list = records.filter(r => r.name === name && !isEmptyRecord(r));

  if (list.length === 0) {
    personalSummary.innerHTML = `<h3>${name} の収支まとめ</h3><p>データがありません</p>`;
    return;
  }

  const totalRebuy = list.reduce((s, r) => s + r.rebuyTotal, 0);
  const totalChips = list.reduce((s, r) => s + r.finalChips, 0);
  const totalProfit = list.reduce((s, r) => s + r.profit, 0);

  personalSummary.innerHTML = `
    <h3>${name} の収支まとめ</h3>
    <p>リバイ合計：${totalRebuy}</p>
    <p>最終チップ合計：${totalChips}</p>
    <p><strong>収支（profit）：${totalProfit}</strong></p>
  `;
}

// 📅 個人カレンダー
function renderCalendar() {
  calendarDiv.innerHTML = "";

  const name = playerSelect.value;
  if (!name) {
    calendarDiv.innerHTML = "<p>プレイヤーを選択してください</p>";
    return;
  }

  document.getElementById("currentMonthLabel").textContent =
    `${currentYear}年 ${currentMonth + 1}月`;

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const lastDate = new Date(currentYear, currentMonth + 1, 0).getDate();

  const week = ["日", "月", "火", "水", "木", "金", "土"];
  week.forEach(w => {
    const cell = document.createElement("div");
    cell.className = "calendar-header";
    cell.textContent = w;
    calendarDiv.appendChild(cell);
  });

  for (let i = 0; i < firstDay; i++) {
    const cell = document.createElement("div");
    calendarDiv.appendChild(cell);
  }

  for (let d = 1; d <= lastDate; d++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    const dayRecords = records.filter(
      r => r.date === dateStr && r.name === name && !isEmptyRecord(r)
    );

    const totalRebuy = dayRecords.reduce((s, r) => s + r.rebuyTotal, 0);
    const totalChips = dayRecords.reduce((s, r) => s + r.finalChips, 0);
    const totalProfit = dayRecords.reduce((s, r) => s + r.profit, 0);

    const cell = document.createElement("div");
    cell.className = "calendar-cell";

    cell.innerHTML = `
      <strong>${d}</strong><br>
      R:${totalRebuy}<br>
      C:${totalChips}<br>
      P:${totalProfit}
    `;

    calendarDiv.appendChild(cell);
  }
}

// 月切り替え
document.getElementById("prevMonth").addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
});

// 初期表示
renderCalendar();
