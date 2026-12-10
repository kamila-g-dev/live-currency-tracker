const amountInput = document.getElementById('amount');
const baseSelect = document.getElementById('base-currency');
const continentSelect = document.getElementById('continent-filter');
const refreshBtn = document.getElementById('refresh-btn');
const statusText = document.getElementById('status-text');
const errorMsg = document.getElementById('error-msg');
const continentsContainer = document.getElementById('continents-container');
const presetButtons = document.querySelectorAll('.preset-btn');

const continentsData = {
  Europe: {
    accent: 'accent-europe',
    countries: [
      { flag: '🇵🇱', country: 'Poland', name: 'Polish Złoty', currency: 'PLN' },
      { flag: '🇪🇺', country: 'Eurozone', name: 'Euro', currency: 'EUR' },
      { flag: '🇬🇧', country: 'United Kingdom', name: 'British Pound', currency: 'GBP' },
      { flag: '🇨🇭', country: 'Switzerland', name: 'Swiss Franc', currency: 'CHF' },
      { flag: '🇸🇪', country: 'Sweden', name: 'Swedish Krona', currency: 'SEK' }
    ]
  },
  'North America': {
    accent: 'accent-na',
    countries: [
      { flag: '🇺🇸', country: 'United States', name: 'US Dollar', currency: 'USD' },
      { flag: '🇨🇦', country: 'Canada', name: 'Canadian Dollar', currency: 'CAD' }
    ]
  },
  Asia: {
    accent: 'accent-asia',
    countries: [
      { flag: '🇯🇵', country: 'Japan', name: 'Japanese Yen', currency: 'JPY' }
    ]
  },
  Oceania: {
    accent: 'accent-oceania',
    countries: [
      { flag: '🇦🇺', country: 'Australia', name: 'Australian Dollar', currency: 'AUD' },
      { flag: '🇳🇿', country: 'New Zealand', name: 'New Zealand Dollar', currency: 'NZD' }
    ]
  }
};

let latestRates = {};

function getUniqueCurrencies() {
  const currencies = new Set();
  Object.values(continentsData).forEach((region) => {
    region.countries.forEach((entry) => currencies.add(entry.currency));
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
      const region = continentsData[continentName];
      const itemsHtml = region.countries
        .map(({ flag, country, name, currency }) => {
          const isBase = currency === base;
          let valueText = '—';
          let unitRateText = '';

          if (isBase) {
            valueText = `${amount.toFixed(2)} ${currency}`;
            unitRateText = 'Base currency';
          } else if (typeof latestRates[currency] === 'number') {
            const rate = latestRates[currency];
            valueText = `${(amount * rate).toFixed(2)} ${currency}`;
            unitRateText = `1 ${base} = ${rate.toFixed(4)} ${currency}`;
          }

          return `
            <li class="country-row ${isBase ? 'is-base' : ''}">
              <div class="country-info">
                <span class="flag">${flag}</span>
                <div>
                  <div class="country-top">
                    <span class="country-name">${country}</span>
                    <span class="currency-badge">${currency}</span>
                  </div>
                  <span class="currency-full">${name}</span>
                </div>
              </div>
              <div class="rate-info">
                <strong class="converted-value">${valueText}</strong>
                <span class="unit-rate">${unitRateText}</span>
              </div>
            </li>
          `;
        })
        .join('');

      return `
        <section class="continent-card ${region.accent}">
          <div class="card-header">
            <h2>${continentName}</h2>
            <span class="count-pill">${region.countries.length}</span>
          </div>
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
    statusText.textContent = `Updated • ECB reference date: ${data.date}`;
    renderContinents();
  } catch (error) {
    errorMsg.textContent = 'Unable to load exchange rates right now. Please try again.';
    errorMsg.classList.remove('hidden');
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = '↻ Refresh Rates';
  }
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    amountInput.value = btn.dataset.amount;
    renderContinents();
  });
});

baseSelect.addEventListener('change', fetchRates);
continentSelect.addEventListener('change', renderContinents);
amountInput.addEventListener('input', renderContinents);
refreshBtn.addEventListener('click', fetchRates);

fetchRates();
