// 예시 금액 단위는 억원. 실제 공시와 같은 형식으로 변환해 같은 표를 사용한다.
const sampleCompany = { corp_name: '다온제조 (가상 기업)' };
const sampleAccounts = [
    // 구분, 계정, 지표 이름, 2023년, 2024년, 2025년
    ['BS', '자산총계', 'total_assets', 980, 1100, 1250],
    ['BS', '부채총계', 'total_liabilities', 400, 460, 500],
    ['BS', '자본총계', 'total_equity', 580, 640, 750],
    ['IS', '매출액', 'revenue', 700, 790, 900],
    ['IS', '매출원가', 'cogs', 470, 520, 580],
    ['IS', '영업이익', 'operating_income', 84, 104, 126],
    ['IS', '당기순이익', 'net_income', 61, 78, 95],
    ['CF', '영업활동 현금흐름', null, 91, 113, 128],
    ['CF', '투자활동 현금흐름', null, -70, -96, -105],
    ['CF', '재무활동 현금흐름', null, -12, 8, -18]
];
const sampleYears = [2023, 2024, 2025];

function getSampleReport(year) {
    const index = sampleYears.indexOf(year);
    const metrics = {};
    const list = sampleAccounts.map(([sj_div, account_nm, key, ...amounts]) => {
        const thstrm_amount = amounts[index] * 100000000;
        if (key) metrics[key] = thstrm_amount;
        return { sj_div, account_nm, thstrm_amount, currency: 'KRW' };
    });
    const m = metrics;
    const ratios = {
        gross_margin: 100 * (m.revenue - m.cogs) / m.revenue,
        operating_margin: 100 * m.operating_income / m.revenue,
        net_margin: 100 * m.net_income / m.revenue,
        debt_ratio: 100 * m.total_liabilities / m.total_assets,
        equity_ratio: 100 * m.total_equity / m.total_assets,
        debt_to_equity: m.total_liabilities / m.total_equity
    };
    return { year, company: sampleCompany, metrics, ratios, financials: { list } };
}
