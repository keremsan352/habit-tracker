// Türkiye saatine göre bugünün tarihi, örnek: 2026-12-15
function getToday() {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
}

module.exports = getToday;
