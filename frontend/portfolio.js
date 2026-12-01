const seed = JSON.parse(document.querySelector('#seed').textContent);
const groups = ['국내 주식','미국 주식','ETF','채권','현금·예금','기타'];
const key = 'portfolio-ledger-v1:' + location.pathname;
let holdings = seed.rows;
const get = id => document.getElementById(id);
try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(stored) && stored.every(r => r && typeof r.name === 'string' && groups.includes(r.group))) holdings = stored;
} catch { get('status').textContent = '저장한 자료를 열 수 없어 초기 기록을 표시합니다.'; }
for (const row of holdings) {
    const original = seed.rows.find(item => item.name === row.name && item.group === row.group);
    if (row.investment == null && original?.investment === true) row.investment = true;
}
get('scope').value = seed.defaultScope || 'all';
get('source').textContent = seed.source;
const fmt = new Intl.NumberFormat('ko-KR');
function save() {
    try { localStorage.setItem(key, JSON.stringify(holdings)); get('status').textContent = '이 브라우저에 저장했습니다.'; }
    catch { get('status').textContent = '브라우저 저장이 차단되어 창을 닫으면 변경 사항이 사라집니다.'; }
}
function valued(r) {
    return r.amount !== '' && r.amount != null && Number.isSafeInteger(Number(r.amount)) && Number(r.amount) >= 0 && !!r.date;
}
function summarize() {
    const scope = get('scope').value;
    const visible = holdings.filter(r => {
        if (scope === 'all') return true;
        if (scope === 'cash') return r.group === '현금·예금';
        return r.group !== '현금·예금' || r.investment === true;
    });
    const priced = visible.filter(valued);
    const dates = new Set(priced.map(r => r.date));
    const total = priced.reduce((n,r) => n + Number(r.amount), 0);
    const ready = priced.length === visible.length && dates.size === 1 && total > 0;
    get('count').textContent = visible.length + '개';
    get('coverage').textContent = priced.length + ' / ' + visible.length;
    get('amount').textContent = dates.size === 1 ? fmt.format(total) + '원' : '—';
    get('caption').textContent = ready ? [...dates][0] + ' 기준 · 원화 평가액 비중' : '현재는 등록 항목 수를 표시합니다. 모든 평가액과 동일한 기준일을 입력하면 금액 비중으로 전환됩니다.';
    const chart = get('allocation');
    chart.replaceChildren();
    for (const group of groups) {
        const members = visible.filter(r => r.group === group);
        if (!members.length) continue;
        const fraction = ready ? members.reduce((n,r)=>n + Number(r.amount),0) / total : members.length / visible.length;
        const line = document.createElement('div');
        line.className = 'group';
        line.innerHTML = '<span></span><div class="rail"><div class="bar"></div></div><strong></strong>';
        line.firstChild.textContent = group;
        line.querySelector('.bar').style.width = (100 * fraction) + '%';
        line.lastChild.textContent = ready ? (100 * fraction).toFixed(1) + '%' : members.length + '개';
        chart.append(line);
    }
    [...get('rows').rows].forEach((tr,i) => {
        tr.hidden = !visible.includes(holdings[i]);
        tr.cells[5].textContent = ready && !tr.hidden ? (100 * holdings[i].amount / total).toFixed(1) + '%' : '—';
    });
    if (dates.size > 1) get('caption').textContent += ' 입력한 평가일이 서로 달라 합계를 보류했습니다.';
}
function render() {
    const body = get('rows');
    body.replaceChildren();
    holdings.forEach((r,i) => {
        const tr = body.insertRow();
        for (const [field,label,type] of [['name','자산명','text'],['group','분류','select'],['quantity','수량·액면','text'],['amount','평가액','number'],['date','평가기준일','date']]) {
            const el = document.createElement(type === 'select' ? 'select' : 'input');
            if (type === 'select') groups.forEach(g=>el.add(new Option(g,g)));
            else el.type = type;
            if (type === 'number') { el.min = '0'; el.step = '1'; }
            el.value = r[field] ?? '';
            el.setAttribute('aria-label', (r.name || '새 자산') + ' ' + label);
            el.onchange = () => {
                if (!el.reportValidity()) { el.value = r[field] ?? ''; return; }
                r[field] = el.value; save(); summarize();
            };
            tr.insertCell().append(el);
        }
        tr.insertCell();
        const button = document.createElement('button');
        button.textContent = '삭제';
        button.onclick = () => { if (confirm((r.name || '이 자산') + '을 목록에서 삭제할까요?')) { holdings.splice(i,1); save(); render(); } };
        tr.insertCell().append(button);
    });
    summarize();
}
get('scope').onchange = summarize;
get('add').onclick = () => { holdings.push({name:'', group:get('scope').value === 'cash' ? '현금·예금' : groups[0], quantity:'', amount:'', date:''}); save(); render(); get('rows').lastChild.querySelector('input').focus(); };
for (const note of seed.notes) {
    const card = document.createElement('article');
    const title = document.createElement('strong'); title.textContent = note.title;
    const body = document.createElement('p'); body.textContent = note.text;
    const link = document.createElement('a'); link.href = note.url; link.textContent = note.label;
    card.append(title,body,link); get('notes').append(card);
}
get('research').hidden = !seed.notes.length;
render();
