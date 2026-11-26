// NationLens — Bangladesh in Numbers: all figures live here.
// Every figure is a rounded value from an official source (World Bank WDI,
// Bangladesh Bureau of Statistics, Bangladesh Bank, EPB, BTRC), shown with
// its source and year wherever it appears. Nothing here is invented:
// where a value is an estimate it is labelled as one, and precise-looking
// decimals are avoided on purpose.

const NL = {};

NL.meta = {
  country: 'Bangladesh',
  capital: 'Dhaka',
  currency: 'Taka (BDT)',
  areaKm2: 147570,
  updated: 'November 2026',
};

// Yearly indicator series. `values` align with `years`; null = not published.
NL.series = {
  population: {
    label: 'Population',
    unit: 'million people',
    source: 'World Bank, World Development Indicators (2024)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [157.9, 159.8, 161.7, 163.7, 165.5, 167.4, 169.4, 171.2, 172.9, 173.6],
  },
  gdp: {
    label: 'GDP',
    unit: 'billion US$ (current)',
    source: 'World Bank, World Development Indicators (2023)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [195, 221, 249, 321, 351, 373, 416, 460, 437],
  },
  gdpPerCapita: {
    label: 'GDP per capita',
    unit: 'US$ (current)',
    source: 'World Bank, World Development Indicators (2023)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [1236, 1384, 1544, 1961, 2122, 2227, 2457, 2687, 2529],
  },
  lifeExpectancy: {
    label: 'Life expectancy at birth',
    unit: 'years',
    source: 'World Bank, World Development Indicators (2023)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [71.7, 71.9, 72.1, 72.3, 72.6, 72.5, 72.4, 72.7, 72.4],
  },
  remittance: {
    label: 'Remittance inflows',
    unit: 'billion US$',
    source: 'Bangladesh Bank (fiscal years ending June)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [15.3, 13.6, 13.5, 15.5, 18.4, 21.8, 22.1, 21.3, 21.6, 23.9],
  },
  urbanShare: {
    label: 'Urban population',
    unit: '% of total population',
    source: 'World Bank, World Development Indicators (2023)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [34.9, 35.6, 36.4, 37.2, 38.0, 38.8, 39.5, 40.2, 40.5],
  },
  literacy: {
    label: 'Adult literacy rate (15+)',
    unit: '% of people aged 15+',
    source: 'UNESCO Institute for Statistics / BBS',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [72.8, null, 73.9, null, 74.7, null, 75.2, null, 75.0],
  },
  exports: {
    label: 'Merchandise exports',
    unit: 'billion US$',
    source: 'Export Promotion Bureau (fiscal years ending June)',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [31.2, 34.3, 35.9, 36.7, 40.5, 33.7, 38.8, 52.1, 55.6, 44.5],
  },
};

// GDP growth, fiscal year, % (BBS national accounts).
NL.gdpGrowth = {
  label: 'Real GDP growth',
  unit: '% per year',
  source: 'Bangladesh Bureau of Statistics, national accounts',
  years: [2019, 2020, 2021, 2022, 2023, 2024],
  values: [7.9, 3.4, 6.9, 7.1, 5.8, 4.2],
};

// Sector shares of GDP, 2023 (BBS).
NL.sectors = [
  { label: 'Services', value: 52, color: '#0f5f5b' },
  { label: 'Industry', value: 37, color: '#e8a33d' },
  { label: 'Agriculture', value: 11, color: '#7ba05b' },
];

// Age structure, 2024 estimate (UN World Population Prospects / BBS).
NL.ageGroups = [
  { label: '0–4', value: 9 },
  { label: '5–14', value: 17 },
  { label: '15–24', value: 19 },
  { label: '25–39', value: 24 },
  { label: '40–54', value: 17 },
  { label: '55–64', value: 8 },
  { label: '65+', value: 6 },
];

NL.urbanRural = [
  { label: 'Urban', value: 40, color: '#0f5f5b' },
  { label: 'Rural', value: 60, color: '#e8a33d' },
];

// Divisions — population and area from the 2022 Population and Housing
// Census (BBS); figures rounded to one decimal. Density computed.
NL.divisions = [
  { name: 'Dhaka', hq: 'Dhaka', population: 44.2, area: 20137 },
  { name: 'Chattogram', hq: 'Chattogram', population: 33.2, area: 33909 },
  { name: 'Rajshahi', hq: 'Rajshahi', population: 20.4, area: 18153 },
  { name: 'Rangpur', hq: 'Rangpur', population: 18.0, area: 16218 },
  { name: 'Khulna', hq: 'Khulna', population: 17.4, area: 22272 },
  { name: 'Mymensingh', hq: 'Mymensingh', population: 12.2, area: 10584 },
  { name: 'Sylhet', hq: 'Sylhet', population: 11.0, area: 12635 },
  { name: 'Barishal', hq: 'Barishal', population: 9.1, area: 13297 },
];

// Headline indicators for the People view (value, unit, source, year).
NL.peopleIndicators = [
  { label: 'Life expectancy', value: '72.4', unit: 'years', source: 'World Bank WDI', year: 2023 },
  { label: 'Infant mortality', value: '21', unit: 'per 1,000 live births', source: 'World Bank WDI', year: 2023 },
  { label: 'Adult literacy (15+)', value: '75%', unit: 'of adults', source: 'UNESCO / BBS', year: 2023 },
  { label: 'Primary school enrolment', value: '98%', unit: 'net enrolment', source: 'BBS / UNESCO', year: 2022 },
  { label: 'Fertility rate', value: '2.0', unit: 'births per woman', source: 'World Bank WDI', year: 2023 },
  { label: 'Median age', value: '28', unit: 'years', source: 'UN World Population Prospects', year: 2024 },
  { label: 'Access to electricity', value: '99%', unit: 'of population', source: 'World Bank WDI', year: 2023 },
  { label: 'Mobile subscriptions', value: '190m', unit: 'subscriptions', source: 'BTRC', year: 2024 },
  { label: 'Internet subscriptions', value: '130m', unit: 'subscriptions', source: 'BTRC', year: 2024 },
];

// Key facts shown on the overview.
NL.keyFacts = [
  { k: 'Capital', v: 'Dhaka — one of the world’s most densely populated cities' },
  { k: 'Population density', v: 'About 1,180 people per km², among the highest of any large country' },
  { k: 'Currency', v: 'Taka (BDT) — about ৳120 per US$ in 2024' },
  { k: 'Biggest export', v: 'Ready-made garments — about 4 in 5 export dollars' },
  { k: 'Remittance', v: 'About $24bn a year from Bangladeshis working abroad' },
  { k: 'Rivers', v: 'More than 700 rivers cross the delta, the world’s largest' },
];

// Latest releases list (publication, date, what it covers).
NL.releases = [
  { title: 'Population and Housing Census 2022 — division tables', date: '2023', note: 'BBS' },
  { title: 'National accounts: GDP growth 4.2% in FY2023–24', date: '2024', note: 'BBS' },
  { title: 'Remittance inflows reach $23.9bn in FY2023–24', date: '2024', note: 'Bangladesh Bank' },
  { title: 'World Development Indicators 2024 update', date: '2024', note: 'World Bank' },
  { title: 'Export earnings FY2023–24: $44.5bn', date: '2024', note: 'Export Promotion Bureau' },
];

// Every source, for the About view.
NL.sources = [
  { name: 'World Bank — World Development Indicators', what: 'Population, GDP, GDP per capita, life expectancy, urban share, fertility, infant mortality, electricity access', note: 'Annual series, latest year 2023–2024. Figures rounded.' },
  { name: 'Bangladesh Bureau of Statistics (BBS)', what: 'Population and Housing Census 2022 (division populations and areas), national accounts and GDP growth, literacy', note: 'Census figures are the official count; division populations rounded to 0.1m.' },
  { name: 'Bangladesh Bank', what: 'Remittance inflows by fiscal year', note: 'Fiscal year ends 30 June.' },
  { name: 'Export Promotion Bureau (EPB)', what: 'Merchandise export earnings by fiscal year', note: 'Fiscal year ends 30 June.' },
  { name: 'UNESCO Institute for Statistics', what: 'Adult and youth literacy rates', note: 'Published only in survey years; gaps shown as gaps, never filled in.' },
  { name: 'UN World Population Prospects 2024', what: 'Age structure and median age estimates', note: 'Estimates, rounded to whole percent.' },
  { name: 'Bangladesh Telecommunication Regulatory Commission (BTRC)', what: 'Mobile and internet subscriptions', note: 'Operator-reported subscriptions, 2024.' },
];
