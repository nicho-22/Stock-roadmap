var STYLES = [
  { id: 'jp_stock', name: '日本株', color: '#2563eb', init: 100, monthly: 3, rate: 7, unit: 'year' },
  { id: 'us_stock', name: '米国株', color: '#0ea5e9', init: 100, monthly: 5, rate: 10, unit: 'year' },
  { id: 'jp_opt', name: '日本株オプション', color: '#f59e0b', init: 200, monthly: 0, rate: 2.0, unit: 'month' },
  { id: 'us_opt', name: '米国株オプション', color: '#ef4444', init: 200, monthly: 0, rate: 2.5, unit: 'month' },
  { id: 'nk_fut', name: '日経225先物', color: '#8b5cf6', init: 100, monthly: 0, rate: 3.0, unit: 'month' },
  { id: 'nk_opt', name: '日経225オプション', color: '#ec4899', init: 150, monthly: 0, rate: 2.0, unit: 'month' },
  { id: 'index_fund', name: 'インデックス投資信託', color: '#10b981', init: 50, monthly: 5, rate: 6, unit: 'year' },
  { id: 'active_fund', name: 'アクティブ投資信託', color: '#14b8a6', init: 50, monthly: 3, rate: 8, unit: 'year' },
  { id: 'etf', name: 'ETF', color: '#06b6d4', init: 100, monthly: 3, rate: 7, unit: 'year' },
  { id: 'reit', name: 'REIT', color: '#84cc16', init: 100, monthly: 2, rate: 5, unit: 'year' },
  { id: 'fx', name: 'FX', color: '#f97316', init: 50, monthly: 0, rate: 2.0, unit: 'month' },
  { id: 'gold', name: 'GOLD', color: '#eab308', init: 50, monthly: 2, rate: 5, unit: 'year' }
];
var selectedIds = ['index_fund', 'us_opt', 'jp_stock'];
var configs = {};
STYLES.forEach(function(s) { configs[s.id] = { init: s.init, monthly: s.monthly, rate: s.rate, unit: s.unit }; });
var chart = null;

function fmt(v) {
  var r = Math.round(v);
  if (r >= 10000) {
    var o = Math.floor(r / 10000), m = r % 10000;
    return m > 0 ? (o + '億' + m.toLocaleString() + '万円') : (o + '億円');
  }
  return r.toLocaleString() + '万円';
}

function renderChips() {
  var el = document.getElementById('styleSelector');
  el.innerHTML = '';
  STYLES.forEach(function(s) {
    var act = selectedIds.indexOf(s.id) !== -1;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'px-3 py-1.5 rounded-lg text-xs font-bold border ' + (act ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700');
    b.textContent = s.name;
    b.onclick = function() {
      if (act && selectedIds.length === 1) return;
      selectedIds = act ? selectedIds.filter(function(x) { return x !== s.id; }) : selectedIds.concat(s.id);
      renderChips(); renderCards(); updateAll();
    };
    el.appendChild(b);
  });
}

function renderCards() {
  var el = document.getElementById('styleInputsContainer');
  el.innerHTML = '';
  selectedIds.forEach(function(id) {
    var s = STYLES.find(function(x) { return x.id === id; }), c = configs[id];
    var box = document.createElement('div');
    box.className = 'border rounded-lg p-3.5 bg-slate-50 text-xs';
    var yCls = c.unit === 'year' ? 'bg-blue-600 text-white' : 'bg-white';
    var mCls = c.unit === 'month' ? 'bg-blue-600 text-white' : 'bg-white';
    box.innerHTML =
      '<div class="font-bold text-sm mb-2 flex items-center gap-1.5">' +
      '<span style="background:' + s.color + '" class="w-2.5 h-2.5 rounded-full inline-block"></span>' + s.name +
      '</div>' +
      '<div class="grid grid-cols-2 gap-2 mb-2">' +
      '<div><span class="text-slate-500">初期資金(万円)</span><input type="number" min="0" value="' + c.init + '" data-k="init" class="w-full border rounded px-2 py-1 font-bold bg-white"></div>' +
      '<div><span class="text-slate-500">毎月積立(万円)</span><input type="number" min="0" value="' + c.monthly + '" data-k="monthly" class="w-full border rounded px-2 py-1 font-bold bg-white"></div>' +
      '</div>' +
      '<div class="flex justify-between items-center mb-1">' +
      '<span class="text-slate-500">想定利回り(上限20%)</span>' +
      '<div>' +
      '<button type="button" data-u="year" class="px-2 py-0.5 border rounded-l ' + yCls + '">年利</button>' +
      '<button type="button" data-u="month" class="px-2 py-0.5 border rounded-r ' + mCls + '">月利</button>' +
      '</div></div>' +
      '<div class="flex items-center gap-2">' +
      '<input type="range" min="0" max="20" step="0.1" value="' + c.rate + '" class="w-full">' +
      '<input type="number" min="0" max="20" step="0.1" value="' + c.rate + '" class="w-16 border rounded px-1.5 py-0.5 font-bold text-right bg-white"><span>%</span>' +
      '</div>';
    box.querySelectorAll('input[data-k]').forEach(function(inp) {
      inp.oninput = function() { configs[id][inp.dataset.k] = Math.max(0, parseFloat(inp.value) || 0); updateAll(); };
    });
    box.querySelectorAll('button[data-u]').forEach(function(btn) {
      btn.onclick = function() { configs[id].unit = btn.dataset.u; renderCards(); updateAll(); };
    });
    var inps = box.querySelectorAll('input[type="range"], input[max="20"]');
    inps[0].oninput = function() { var v = Math.min(20, Math.max(0, parseFloat(inps[0].value) || 0)); configs[id].rate = v; inps[1].value = v; updateAll(); };
    inps[1].oninput = function() { var v = Math.min(20, Math.max(0, parseFloat(inps[1].value) || 0)); configs[id].rate = v; inps[0].value = v; updateAll(); };
    el.appendChild(box);
  });
}

function updateAll() {
  var target = parseFloat(document.getElementById('targetAmount').value) || 3000;
  var years = parseInt(document.getElementById('maxYears').value, 10) || 15;
  var bal = {}, start = 0;
  selectedIds.forEach(function(id) { bal[id] = configs[id].init; start += bal[id]; });
  var snaps = [{ month: 0, bal: Object.assign({}, bal), total: start }];
  var hit = start >= target ? 0 : null;
  for (var m = 1; m <= years * 12; m++) {
    var tot = 0;
    selectedIds.forEach(function(id) {
      var c = configs[id];
      var r = c.unit === 'month' ? c.rate / 100 : Math.pow(1 + c.rate / 100, 1 / 12) - 1;
      bal[id] = bal[id] * (1 + r) + c.monthly;
      tot += bal[id];
    });
    snaps.push({ month: m, bal: Object.assign({}, bal), total: tot });
    if (hit === null && tot >= target) hit = m;
  }
  const last = snaps[snaps.length - 1];
  var ach = document.getElementById('achievementText');
  if (hit !== null) {
    var y = Math.floor(hit / 12), r = hit % 12;
    ach.textContent = hit === 0 ? 'スタート時点で達成済み' : ((y > 0 ? y + '年' : '') + (r > 0 ? r + 'ヶ月' : '') + 'で目標達成！');
  } else {
    ach.textContent = years + '年以内は未達（あと ' + fmt(target - last.total) + '）';
  }
  document.getElementById('finalTotalText').textContent = fmt(last.total);

  var ctx = document.getElementById('roadmapChart').getContext('2d');
  var labels = [];
  for (var y = 0; y <= years; y++) labels.push(y === 0 ? '現在' : y + '年後');
  var datasets = selectedIds.map(function(id) {
    var s = STYLES.find(function(x) { return x.id === id; });
    var d = [];
    for (var y = 0; y <= years; y++) d.push(Math.round(snaps[y * 12].bal[id]));
    return { label: s.name, data: d, backgroundColor: s.color };
  });
  if (chart) chart.destroy();
  chart = new Chart(ctx, { type: 'bar', data: { labels: labels, datasets: datasets }, options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true } } } });

  var tl = document.getElementById('roadmapTimeline');
  tl.innerHTML = '';
  var diff = target - start;
  var steps = [{ label: 'STEP 0：スタート時点', goal: start, isGoal: false }];
  if (diff > 0) {
    [0.25, 0.5, 0.75, 1.0].forEach(function(p, i) {
      steps.push({
        label: p === 1 ? ('GOAL：目標達成（' + fmt(target) + '）') : ('STEP ' + (i + 1) + '：進捗 ' + Math.round(p * 100) + '% 到達'),
        goal: Math.round(start + diff * p),
        isGoal: p === 1
      });
    });
  }
  steps.forEach(function(st) {
    var sn = snaps.find(function(s) { return s.total >= st.goal; });
    var card = document.createElement('div');
    card.className = 'border rounded-xl p-4 ' + (st.isGoal ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200');
    if (!sn) {
      card.innerHTML = '<div class="font-bold text-slate-600 text-sm">' + st.label + '（期間内未達 / 目安：' + fmt(st.goal) + '）</div>';
      tl.appendChild(card); return;
    }
    var y = Math.floor(sn.month / 12), m = sn.month % 12;
    var tStr = sn.month === 0 ? '現在' : ((y > 0 ? y + '年' : '') + (m > 0 ? m + 'ヶ月' : '') + '後');
    var sorted = selectedIds.slice().sort(function(a, b) { return sn.bal[b] - sn.bal[a]; });
    var items = sorted.map(function(id) {
      var s = STYLES.find(x => x.id === id), c = configs[id], v = sn.bal[id];
      var pct = sn.total > 0 ? Math.round((v / sn.total) * 100) : 0;
      var rStr = c.unit === 'month' ? ('月利' + c.rate + '%') : ('年利' + c.rate + '%');
      return '<div class="bg-white border rounded-lg p-2.5 text-xs">' +
        '<div class="flex justify-between font-bold mb-1"><span><span style="background:' + s.color + '" class="w-2 h-2 rounded-full inline-block mr-1"></span>' + s.name + '</span><span class="text-slate-400 font-normal">' + rStr + '</span></div>' +
        '<div class="flex justify-between items-baseline"><span class="text-sm font-bold">' + fmt(v) + '</span><span class="text-slate-500">構成比 ' + pct + '%</span></div>' +
        '</div>';
    }).join('');
    var badgeCls = st.isGoal ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white';
    card.innerHTML =
      '<div class="flex flex-wrap justify-between items-center gap-2 mb-2.5">' +
      '<div><div class="text-xs font-bold text-blue-600">' + st.label + '</div><div class="text-base font-bold">合計：' + fmt(sn.total) + '</div></div>' +
      '<span class="text-xs font-bold px-2.5 py-1 rounded-full ' + badgeCls + '">到達時期：' + tStr + '</span>' +
      '</div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' + items + '</div>';
    tl.appendChild(card);
  });

  var headHtml = '<tr><th class="px-3 py-2 text-left">経過年</th>' + selectedIds.map(function(id) { return '<th class="px-3 py-2">' + STYLES.find(function(x) { return x.id === id; }).name + '</th>'; }).join('') + '<th class="px-3 py-2 bg-blue-50">合計</th></tr>';
  document.getElementById('yearlyTableHead').innerHTML = headHtml;
  document.getElementById('yearlyTableBody').innerHTML = labels.map(function(lb, y) {
    var sn = snaps[y * 12];
    return '<tr><td class="px-3 py-2 text-left font-bold">' + lb + '</td>' + selectedIds.map(function(id) { return '<td class="px-3 py-2">' + fmt(sn.bal[id]) + '</td>'; }).join('') + '<td class="px-3 py-2 font-bold text-blue-700 bg-blue-50/40">' + fmt(sn.total) + '</td></tr>';
  }).join('');
}

document.getElementById('targetAmount').oninput = updateAll;
document.getElementById('maxYears').oninput = updateAll;
renderChips(); renderCards(); updateAll();
