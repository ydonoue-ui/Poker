let players = JSON.parse(localStorage.getItem("pokerPlayers") || "[]");
let records = JSON.parse(localStorage.getItem("pokerRecords") || "[]");

const playerList = document.getElementById("playerList");
const addPlayerForm = document.getElementById("addPlayerForm");
const newPlayerName = document.getElementById("newPlayerName");

// モーダル関連
const editModal = document.getElementById("editModal");
const editPlayerName = document.getElementById("editPlayerName");
const saveEdit = document.getElementById("saveEdit");
const cancelEdit = document.getElementById("cancelEdit");

let editingPlayer = null;

// プレイヤー一覧表示
function renderPlayers() {
  playerList.innerHTML = "";

  players.forEach(name => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${name}</td>
      <td><button class="edit-btn" data-name="${name}">編集</button></td>
      <td><button class="delete-btn" data-name="${name}">削除</button></td>
    `;

    playerList.appendChild(tr);
  });

  // 編集ボタン
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      editingPlayer = btn.dataset.name;
      editPlayerName.value = editingPlayer;
      editModal.style.display = "block";
    });
  });

  // 削除ボタン
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;

      if (!confirm(`${name} を削除しますか？\nこのプレイヤーの全データも削除されます。`)) {
        return;
      }

      players = players.filter(p => p !== name);
      records = records.filter(r => r.name !== name);

      localStorage.setItem("pokerPlayers", JSON.stringify(players));
      localStorage.setItem("pokerRecords", JSON.stringify(records));

      renderPlayers();
    });
  });
}

// プレイヤー追加
addPlayerForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = newPlayerName.value.trim();
  if (!name) return;

  if (players.includes(name)) {
    alert("この名前はすでに存在します");
    return;
  }

  players.push(name);
  localStorage.setItem("pokerPlayers", JSON.stringify(players));

  newPlayerName.value = "";
  renderPlayers();
});

// 編集保存
saveEdit.addEventListener("click", () => {
  const newName = editPlayerName.value.trim();
  if (!newName) return;

  if (newName === editingPlayer) {
    editModal.style.display = "none";
    return;
  }

  if (players.includes(newName)) {
    alert("この名前はすでに存在します");
    return;
  }

  players = players.map(p => (p === editingPlayer ? newName : p));
  records = records.map(r =>
    r.name === editingPlayer ? { ...r, name: newName } : r
  );

  localStorage.setItem("pokerPlayers", JSON.stringify(players));
  localStorage.setItem("pokerRecords", JSON.stringify(records));

  editModal.style.display = "none";
  renderPlayers();
});

// 編集キャンセル
cancelEdit.addEventListener("click", () => {
  editModal.style.display = "none";
});

// 初期表示
renderPlayers();
