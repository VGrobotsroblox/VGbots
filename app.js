const STORAGE_KEY = "vg-rewards-manager-v1";
const $ = (id) => document.getElementById(id);
let accounts = loadAccounts();
let historyItems = [];

function loadAccounts() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts)); }
function formatPoints(value) { return Number(value || 0).toLocaleString("fr-FR"); }
function dateLabel(value) {
  return new Date(value).toLocaleString("fr-FR", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" });
}
function addHistory(message) {
  historyItems.unshift({ message, date: new Date() });
  historyItems = historyItems.slice(0, 8);
  renderHistory();
}
function render() {
  $("totalPoints").textContent = formatPoints(accounts.reduce((sum, account) => sum + Number(account.points), 0));
  $("accountCount").textContent = accounts.length;
  const target = 13000;
  const total = accounts.reduce((sum, account) => sum + Number(account.points), 0);
  $("goalProgress").textContent = Math.min(100, Math.round(total / target * 100)) + " % de l'objectif cumulé";
  $("accountRows").innerHTML = "";
  if (!accounts.length) {
    $("accountRows").innerHTML = '<tr class="empty-row"><td colspan="4">Aucun compte pour le moment. Ajoutez votre premier compte.</td></tr>';
  } else {
    accounts.forEach(account => {
      const row = document.createElement("tr");
      const name = document.createElement("td"); name.className = "account-name"; name.textContent = account.name;
      const points = document.createElement("td"); points.className = "points"; points.textContent = formatPoints(account.points);
      const updated = document.createElement("td"); updated.textContent = dateLabel(account.updatedAt);
      const actions = document.createElement("td"); actions.className = "row-actions";
      const edit = document.createElement("button"); edit.className = "small-btn"; edit.textContent = "Modifier"; edit.addEventListener("click", () => openEdit(account.id));
      const remove = document.createElement("button"); remove.className = "small-btn delete"; remove.textContent = "Supprimer"; remove.addEventListener("click", () => deleteAccount(account.id));
      actions.append(edit, remove); row.append(name, points, updated, actions); $("accountRows").append(row);
    });
  }
}
function renderHistory() {
  $("historyRows").innerHTML = "";
  if (!historyItems.length) {
    const empty = document.createElement("p"); empty.className = "empty-history"; empty.textContent = "Vos modifications apparaîtront ici."; $("historyRows").append(empty); return;
  }
  historyItems.forEach(item => {
    const row = document.createElement("div"); row.className = "history-item";
    const message = document.createElement("span"); message.textContent = item.message;
    const date = document.createElement("span"); date.textContent = dateLabel(item.date);
    row.append(message, date); $("historyRows").append(row);
  });
}
function openEdit(id) {
  const account = accounts.find(item => item.id === id); if (!account) return;
  $("editId").value = id; $("editPoints").value = account.points; $("editDialog").showModal();
}
function deleteAccount(id) {
  const account = accounts.find(item => item.id === id); if (!account) return;
  if (!confirm("Supprimer le suivi de « " + account.name + " » sur cet appareil ?")) return;
  accounts = accounts.filter(item => item.id !== id); persist(); render(); addHistory("Compte supprimé : " + account.name);
}
$("addAccountBtn").addEventListener("click", () => { $("accountForm").reset(); $("accountPoints").value = "0"; $("accountDialog").showModal(); });
$("accountForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("accountName").value.trim();
  const points = Number($("accountPoints").value);
  if (!name || !Number.isSafeInteger(points) || points < 0) return;
  accounts.push({ id: crypto.randomUUID(), name, points, updatedAt: new Date().toISOString() });
  persist(); render(); addHistory("Compte ajouté : " + name); $("accountDialog").close(); $("accountForm").reset();
});
$("editForm").addEventListener("submit", event => {
  event.preventDefault();
  const account = accounts.find(item => item.id === $("editId").value);
  const points = Number($("editPoints").value);
  if (!account || !Number.isSafeInteger(points) || points < 0) return;
  account.points = points; account.updatedAt = new Date().toISOString();
  persist(); render(); addHistory("Points mis à jour : " + account.name + " (" + formatPoints(points) + ")"); $("editDialog").close();
});
$("today").textContent = new Date().toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long", year:"numeric" });
render();