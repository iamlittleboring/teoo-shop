// Nova Poshta's own cash-on-delivery handling fee (NovaPay tariff, 2026:
// 1% of the collected amount + 10 UAH) — this money never passes through the
// site, the courier/branch collects it directly from the customer alongside
// the order amount. Shown in the checkout summary purely so the customer
// knows the real total they'll hand over on delivery.
const NP_COD_FEE_RATE = 0.01;
const NP_COD_FEE_FLAT = 10;

const calculateCodFee = (amount) => Math.round(Number(amount || 0) * NP_COD_FEE_RATE + NP_COD_FEE_FLAT);

export { calculateCodFee };
