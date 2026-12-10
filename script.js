const amountInput = document.getElementById('amount');
const baseSelect = document.getElementById('base-currency');
const continentSelect = document.getElementById('continent-filter');
const refreshBtn = document.getElementById('refresh-btn');
const statusText = document.getElementById('status-text');
const errorMsg = document.getElementById('error-msg');
const continentsContainer = document.getElementById('continents-container');

const continentsData = {
  Europe: [
    { country: 'Poland', currency: 'PLN' },
    { country: 'Eurozone', currency: 'EUR' },
    { country: 'United Kingdom', currency: 'GBP' },
    { country: 'Switzerland', currency: 'CHF' },
    { country: 'Sweden', currency: 'SEK' }
  ],
  'North America': [
    { country: 'United States', currency: 'USD' },
    { country: 'Canada', currency: 'CAD' }
  ],
  Asia: [
    { country: 'Japan', currency: 'JPY' }
  ],
  Oceania: [
    { country: 'Australia', currency: 'AUD' },
    { country: 'New Zealand', currency: 'NZD' }
  ]
};

let latestRates = {};

function getUniqueCurrencies() {
  const currencies = new Set();
  Object.values(continentsData).forEach((countries) => {
    countries.forEach((entry) => currencies.add(entry.currency));
  });
  return Array.from(currencies);
}

function renderContinents() {
  const rawAmount = amountInput.value.trim();
  const amount = Number(rawAmount);
  const base = baseSelect.value;
  const selectedContinent = continentSelect.value;

  if (rawAmount === '' || Number.isNaN(amount) || amount < 0) {
    errorMsg.textContent = 'Please enter a valid non-negative amount.';
    errorMsg.classList.remove('hidden');
    continentsContainer.innerHTML = '';
    return;
  }

  errorMsg.classList.add('hidden');

  const continentsToShow =
    selectedContinent === 'ALL'
      ? Object.keys(continentsData)
      : [selectedContinent];

  continentsContainer.innerHTML = continentsToShow
    .map((continentName) => {
      const itemsHtml = continentsData[continentName]
        .map(({ country, currency }) => {
          let valueText = '—';
          if (currency === base) {
            valueText = `${amount.toFixed(2)} ${currency} (Base)`;
          } else if (typeof latestRates[currency] === 'number') {
            valueText = `${(amount * latestRates[currency]).toFixed(2)} ${currency}`;
          }

          return `
            <li class="country-row">
              <div>
                <span class="country-name">${country}</span>
                <span class="currency-badge">${currency}</span>
              </div>
              <strong class="converted-value">${valueText}</strong>
            </li>
          `;
        })
        .join('');

      return `
        <section class="continent-card">
          <h2>${continentName}</h2>
          <ul class="country-list">${itemsHtml}</ul>
        </section>
      `;
    })
    .join('');
}

async function fetchRates() {
  const base = baseSelect.value;
  const targets = getUniqueCurrencies().filter((code) => code !== base);

  refreshBtn.disabled = true;
  refreshBtn.textContent = 'Loading...';
  errorMsg.classList.add('hidden');

  try {
    const url = `https://api.frankfurter.app/latest?from=${base}&to=${targets.join(',')}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Request failed');
    }

    const data = await response.json();
    latestRates = data.rates || {};
    statusText.textContent = `Rates date: ${data.date}`;
    renderContinents();
  } catch (error) {
    errorMsg.textContent = 'Unable to load exchange rates right now. Please try again.';
    errorMsg.classList.remove('hidden');
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = 'Refresh Rates';
  }
}

baseSelect.addEventListener('change', fetchRates);
continentSelect.addEventListener('change', renderContinents);
amountInput.addEventListener('input', renderContinents);
refreshBtn.addEventListener('click', fetchRates);

fetchRates();
