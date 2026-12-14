let appliances = JSON.parse(localStorage.getItem('kuryente_appliances')) || [];

document.getElementById('receiptDate').textContent = new Date().toLocaleDateString('en-PH', {
  month: 'short', day: 'numeric', year: 'numeric'
});

renderAppliances();

document.getElementById('globalRate').addEventListener('input', () => {
  renderAppliances();
  calculateSubmeter();
});

function getRate() {
  return parseFloat(document.getElementById('globalRate').value) || 0;
}

function toggleRateHelper() {
  document.getElementById('rateHelperBox').classList.toggle('hidden');
}

function autoComputeRate() {
  const pesos = parseFloat(document.getElementById('billTotalPesos').value) || 0;
  const kwh = parseFloat(document.getElementById('billTotalKwh').value) || 0;
  if (pesos > 0 && kwh > 0) {
    const rate = (pesos / kwh).toFixed(2);
    document.getElementById('computedRatePreview').textContent = `₱${rate}/kWh`;
    document.getElementById('globalRate').value = rate;
    renderAppliances();
    calculateSubmeter();
  }
}

function switchTab(tab) {
  const isApp = tab === 'appliance';
  document.getElementById('tabAppliance').classList.toggle('hidden', !isApp);
  document.getElementById('tabSubmeter').classList.toggle('hidden', isApp);
  document.getElementById('tabBtnAppliance').className = isApp
    ? 'py-2.5 text-sm font-bold rounded-lg bg-amber-500 text-slate-950 shadow-sm transition'
    : 'py-2.5 text-sm font-bold rounded-lg text-slate-400 hover:text-white transition';
  document.getElementById('tabBtnSubmeter').className = !isApp
    ? 'py-2.5 text-sm font-bold rounded-lg bg-amber-500 text-slate-950 shadow-sm transition'
    : 'py-2.5 text-sm font-bold rounded-lg text-slate-400 hover:text-white transition';
}

function applyPreset() {
  const [watts, name] = document.getElementById('appliancePreset').value.split('|');
  document.getElementById('applianceWatts').value = watts !== 'custom' ? watts : '';
  document.getElementById('applianceName').value = watts !== 'custom' ? name : '';
}

function saveAppliances() {
  localStorage.setItem('kuryente_appliances', JSON.stringify(appliances));
}

function addAppliance() {
  const name = document.getElementById('applianceName').value.trim() || 'Appliance';
  const watts = parseFloat(document.getElementById('applianceWatts').value) || 0;
  const hours = parseFloat(document.getElementById('applianceHours').value) || 0;
  const days = parseFloat(document.getElementById('applianceDays').value) || 30;
  if (watts <= 0 || hours <= 0) return alert('Ilagay ang tamang Watts at Oras.');
  appliances.push({ id: Date.now(), name, watts, hours, days });
  saveAppliances();
  renderAppliances();
}

function removeAppliance(id) {
  appliances = appliances.filter(item => item.id !== id);
  saveAppliances();
  renderAppliances();
}

function clearAppliances() {
  appliances = [];
  saveAppliances();
  renderAppliances();
}

function formatPeso(num) {
  return '₱' + num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function renderAppliances() {
  const rate = getRate();
  const listEl = document.getElementById('applianceList');

  if (appliances.length === 0) {
    listEl.innerHTML = '<p class="text-xs text-slate-500 text-center py-4">Wala pang appliance sa listahan.</p>';
    document.getElementById('totalHourly').textContent = '₱0.00';
    document.getElementById('totalDaily').textContent = '₱0.00';
    document.getElementById('totalMonthly').textContent = '₱0.00';
    return;
  }

  let sumHourly = 0, sumDaily = 0, sumMonthly = 0;

  listEl.innerHTML = appliances.map(item => {
    const hourly = (item.watts / 1000) * rate;
    const daily = hourly * item.hours;
    const monthly = daily * item.days;
    sumHourly += hourly;
    sumDaily += daily;
    sumMonthly += monthly;

    return `
      <div class="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800">
        <div>
          <p class="font-bold text-slate-100">${item.name}</p>
          <p class="text-xs text-slate-400">${item.watts}W • ${item.hours}h/day • ${item.days}d/mo</p>
        </div>
        <div class="flex items-center gap-3 text-right">
          <div>
            <p class="font-extrabold text-amber-400">${formatPeso(monthly)}/mo</p>
            <p class="text-[11px] text-slate-400">${formatPeso(daily)}/day</p>
          </div>
          <button onclick="removeAppliance(${item.id})" class="text-slate-500 hover:text-rose-400 font-bold text-lg px-1 transition">×</button>
        </div>
      </div>`;
  }).join('');

  document.getElementById('totalHourly').textContent = formatPeso(sumHourly);
  document.getElementById('totalDaily').textContent = formatPeso(sumDaily);
  document.getElementById('totalMonthly').textContent = formatPeso(sumMonthly);
}

function calculateSubmeter() {
  const tenant = document.getElementById('tenantName').value.trim() || 'Tenant / Room';
  const prev = parseFloat(document.getElementById('prevReading').value) || 0;
  const curr = parseFloat(document.getElementById('currReading').value) || 0;
  const rate = getRate();

  document.getElementById('receiptTenant').textContent = tenant;
  document.getElementById('receiptPrev').textContent = `${prev} kWh`;
  document.getElementById('receiptCurr').textContent = `${curr} kWh`;
  document.getElementById('receiptRate').textContent = formatPeso(rate);

  const errEl = document.getElementById('submeterError');
  if (curr > 0 && curr < prev) {
    errEl.classList.remove('hidden');
    document.getElementById('receiptKwh').textContent = '0 kWh';
    document.getElementById('receiptTotal').textContent = '₱0.00';
    return;
  }
  errEl.classList.add('hidden');

  const consumed = Math.max(0, curr - prev);
  document.getElementById('receiptKwh').textContent = `${consumed.toFixed(2)} kWh`;
  document.getElementById('receiptTotal').textContent = formatPeso(consumed * rate);
}

function copySubmeterBreakdown() {
  const text = `⚡ ELECTRICITY SUB-METER BILL ⚡\n` +
    `👤 ${document.getElementById('receiptTenant').textContent}\n` +
    `• Previous: ${document.getElementById('receiptPrev').textContent}\n` +
    `• Present: ${document.getElementById('receiptCurr').textContent}\n` +
    `• Konsumo: ${document.getElementById('receiptKwh').textContent}\n` +
    `• Rate: ${document.getElementById('receiptRate').textContent}\n` +
    `💰 TOTAL: ${document.getElementById('receiptTotal').textContent}\n` +
    `via submeterph.com`;

  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('copyBtn');
    btn.textContent = '✅ Na-copy na!';
    setTimeout(() => btn.textContent = '📋 Copy Text', 2000);
  });
}

function downloadReceiptImage() {
  const card = document.getElementById('receiptCard');
  html2canvas(card, { scale: 2, backgroundColor: '#020617' }).then(canvas => {
    const link = document.createElement('a');
    link.download = `SubmeterPH-Bill-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
}

const policies = {
  about: {
    title: 'About SubmeterPH',
    body: `<p>Ang <strong class="text-amber-400">SubmeterPH</strong> ay isang libreng online utility tool para tulungan ang mga landlords, tenants, at homeowners sa Pilipinas na mabilis na ma-compute ang sub-meter electricity bill at konsumo ng appliances.</p>`
  },
  privacy: {
    title: 'Privacy Policy',
    body: `<p><strong class="text-amber-400">1. Data Collection:</strong> Hindi kami nagse-save ng iyong personal na impormasyon o meter readings sa aming server. Lahat ng kalkulasyon ay ginagawa sa iyong browser lamang.</p>
           <p><strong class="text-amber-400">2. Cookies & Ads:</strong> Maaaring gumamit ang site na ito ng third-party analytics at advertising partners (tulad ng Google AdSense) na gumagamit ng cookies upang magpakita ng relevant ads.</p>`
  },
  terms: {
    title: 'Terms & Disclaimer',
    body: `<p><strong class="text-amber-400">1. Estimate Only:</strong> Ang mga resulta ay para sa reference at budgeting purposes lamang. Maaaring mag-iba ang aktwal na bill dahil sa system loss, generation charge, VAT, o meter calibration.</p>
           <p><strong class="text-amber-400">2. Non-Affiliation:</strong> Ang SubmeterPH ay hindi konektado o ineendorso ng Meralco o anumang electric utility provider.</p>`
  }
};

function openModal(type) {
  document.getElementById('modalTitle').textContent = policies[type].title;
  document.getElementById('modalBody').innerHTML = policies[type].body;
  document.getElementById('policyModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('policyModal').classList.add('hidden');
}
