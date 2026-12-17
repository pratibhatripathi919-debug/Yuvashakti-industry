import React, { useMemo, useState } from 'react';
import { Calculator, Compass, IndianRupee } from 'lucide-react';
import { Language, UI_COPY } from '../data/translations';

interface PlotEmiCalculatorProps {
  lang: Language;
  onRequestEstimate?: (summaryNote: string) => void;
}

type AreaUnit = 'sqft' | 'sqyd' | 'biswa' | 'acre';

// Standard Uttar Pradesh land conversion factors to Sq. Ft.
const UNIT_TO_SQFT: Record<AreaUnit, number> = {
  sqft: 1,
  sqyd: 9,
  biswa: 1361.25, // Standard UP Pucca Biswa
  acre: 43560,
};

const UNIT_LABELS: Record<AreaUnit, { en: string; hi: string }> = {
  sqft: { en: 'Sq. Ft.', hi: 'वर्ग फुट (Sq. Ft.)' },
  sqyd: { en: 'Sq. Yard (Gaj)', hi: 'वर्ग गज (Gaj)' },
  biswa: { en: 'UP Biswa (Pucca)', hi: 'यूपी बिस्वा (पक्का)' },
  acre: { en: 'Acre', hi: 'एकड़ (Acre)' },
};

function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export const PlotEmiCalculator: React.FC<PlotEmiCalculatorProps> = ({
  lang,
  onRequestEstimate,
}) => {
  const [activeTab, setActiveTab] = useState<'area' | 'emi'>('area');
  const copy = UI_COPY[lang];

  // Plot Area Converter State
  const [areaValue, setAreaValue] = useState<string>('1250');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('sqft');
  const [ratePerSqFt, setRatePerSqFt] = useState<string>('1850');

  // EMI Estimator State
  const [propertyValueLakhs, setPropertyValueLakhs] = useState<number>(45);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(8.75);
  const [tenureYears, setTenureYears] = useState<number>(15);

  const areaStats = useMemo(() => {
    const raw = Math.max(0, Number(areaValue) || 0);
    const sqFt = raw * UNIT_TO_SQFT[areaUnit];
    const rate = Math.max(0, Number(ratePerSqFt) || 0);
    return {
      sqft: sqFt,
      sqyd: sqFt / 9,
      biswa: sqFt / 1361.25,
      acre: sqFt / 43560,
      sqMeter: sqFt * 0.092903,
      estimatedBudget: sqFt * rate,
    };
  }, [areaValue, areaUnit, ratePerSqFt]);

  const emiStats = useMemo(() => {
    const totalPrice = propertyValueLakhs * 100000;
    const downPayment = (totalPrice * downPaymentPct) / 100;
    const principal = Math.max(0, totalPrice - downPayment);
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    if (principal === 0 || months === 0) {
      return { totalPrice, downPayment, principal, monthlyEmi: 0, totalInterest: 0, totalPayable: 0 };
    }

    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyEmi =
      monthlyRate === 0
        ? principal / months
        : (principal * monthlyRate * factor) / (factor - 1);
    const totalPayable = monthlyEmi * months;
    const totalInterest = totalPayable - principal;

    return {
      totalPrice,
      downPayment,
      principal,
      monthlyEmi,
      totalInterest,
      totalPayable,
    };
  }, [propertyValueLakhs, downPaymentPct, interestRate, tenureYears]);

  return (
    <section className="py-16 lg:py-20 bg-[#F6F8FB] border-y border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              {lang === 'hi'
                ? 'खरीदारों के लिए डिजिटल टूल्स · उत्तर प्रदेश मानक'
                : 'Buyer Planning Tools · Uttar Pradesh Standards'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {copy.toolsTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{copy.toolsSub}</p>
          </div>

          <div
            role="tablist"
            aria-label="Calculator modes"
            className="inline-flex rounded-md border border-slate-200 bg-white p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'area'}
              onClick={() => setActiveTab('area')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'area'
                  ? 'bg-[#0E3A7A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              {lang === 'hi' ? 'प्लॉट एरिया कन्वर्टर' : 'UP Plot Area Converter'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'emi'}
              onClick={() => setActiveTab('emi')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'emi'
                  ? 'bg-[#0E3A7A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              {lang === 'hi' ? 'होम / प्लॉट EMI' : 'Home / Plot EMI'}
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          {activeTab === 'area' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Inputs */}
              <div className="lg:col-span-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="plot-area-input"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      {lang === 'hi' ? 'भूमि क्षेत्रफल दर्ज करें' : 'Enter Land Area'}
                    </label>
                    <input
                      id="plot-area-input"
                      type="number"
                      min="0"
                      step="any"
                      value={areaValue}
                      onChange={(e) => setAreaValue(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="plot-unit-select"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      {lang === 'hi' ? 'इकाई चुनें' : 'Select Unit'}
                    </label>
                    <select
                      id="plot-unit-select"
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                    >
                      {(Object.keys(UNIT_LABELS) as AreaUnit[]).map((u) => (
                        <option key={u} value={u}>
                          {lang === 'hi' ? UNIT_LABELS[u].hi : UNIT_LABELS[u].en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="plot-rate-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {lang === 'hi'
                      ? 'अनुमानित दर (₹ प्रति वर्ग फुट — वैकल्पिक)'
                      : 'Indicative Rate (₹ per Sq. Ft. — Optional)'}
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      id="plot-rate-input"
                      type="number"
                      min="0"
                      step="50"
                      value={ratePerSqFt}
                      onChange={(e) => setRatePerSqFt(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    {lang === 'hi'
                      ? '1 यूपी पक्का बिस्वा = 1,361.25 वर्ग फुट (लखनऊ एवं मध्य उत्तर प्रदेश मानक)।'
                      : '1 UP Pucca Biswa = 1,361.25 Sq. Ft. (Lucknow & Central UP standard).'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[1000, 1250, 1800, 2400, 5000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAreaUnit('sqft');
                        setAreaValue(String(preset));
                      }}
                      className="px-2.5 py-1 text-xs font-mono tabular-nums text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                    >
                      {preset.toLocaleString('en-IN')} sq ft
                    </button>
                  ))}
                </div>
              </div>

              {/* Converted Output Grid */}
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: 'Square Feet',
                      value: areaStats.sqft.toLocaleString('en-IN', { maximumFractionDigits: 1 }),
                      unit: 'Sq. Ft.',
                    },
                    {
                      label: 'Square Yard (Gaj)',
                      value: areaStats.sqyd.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
                      unit: 'Gaj',
                    },
                    {
                      label: 'UP Biswa (Pucca)',
                      value: areaStats.biswa.toLocaleString('en-IN', { maximumFractionDigits: 3 }),
                      unit: 'Biswa',
                    },
                    {
                      label: 'Square Meter',
                      value: areaStats.sqMeter.toLocaleString('en-IN', { maximumFractionDigits: 1 }),
                      unit: 'Sq. M.',
                    },
                    {
                      label: 'Acre',
                      value: areaStats.acre.toLocaleString('en-IN', { maximumFractionDigits: 4 }),
                      unit: 'Acre',
                    },
                    {
                      label: 'Indicative Budget',
                      value: formatINR(areaStats.estimatedBudget),
                      unit: `@ ₹${Number(ratePerSqFt || 0).toLocaleString('en-IN')}/sq ft`,
                      highlight: true,
                    },
                  ].map((cell) => (
                    <div
                      key={cell.label}
                      className={`p-4 rounded-md border ${
                        cell.highlight
                          ? 'bg-[#0B1C3D] text-white border-[#0B1C3D]'
                          : 'bg-[#F8FAFC] text-slate-900 border-slate-200'
                      }`}
                    >
                      <div
                        className={`text-[11px] font-medium ${
                          cell.highlight ? 'text-amber-300' : 'text-slate-500'
                        }`}
                      >
                        {cell.label}
                      </div>
                      <div className="text-lg sm:text-xl font-bold font-mono tabular-nums mt-1 truncate">
                        {cell.value}
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          cell.highlight ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {cell.unit}
                      </div>
                    </div>
                  ))}
                </div>

                {onRequestEstimate && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                    <span className="text-xs text-slate-500">
                      {lang === 'hi'
                        ? 'इस आकार के प्लॉट या फार्महाउस के लिए उपलब्ध विकल्प जानें।'
                        : 'Want matching Lucknow plots or farmhouse options for this exact area?'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestEstimate(
                          `Interested in ~${Math.round(areaStats.sqft).toLocaleString('en-IN')} Sq. Ft. (${areaStats.sqyd.toFixed(1)} Gaj) plot / property with indicative budget ${formatINR(areaStats.estimatedBudget)}.`
                        )
                      }
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'hi' ? 'मैचिंग प्लॉट्स पूछें' : 'Ask for Matching Plots'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Sliders */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="emi-price" className="font-semibold text-slate-700">
                      {lang === 'hi' ? 'प्रॉपर्टी मूल्य' : 'Property Value'}
                    </label>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      ₹{propertyValueLakhs} Lakhs ({formatINR(emiStats.totalPrice)})
                    </span>
                  </div>
                  <input
                    id="emi-price"
                    type="range"
                    min={10}
                    max={250}
                    step={5}
                    value={propertyValueLakhs}
                    onChange={(e) => setPropertyValueLakhs(Number(e.target.value))}
                    className="w-full accent-[#0E3A7A]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="emi-down" className="font-semibold text-slate-700">
                      {lang === 'hi' ? 'डाउन पेमेंट' : 'Down Payment'}
                    </label>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {downPaymentPct}% ({formatINR(emiStats.downPayment)})
                    </span>
                  </div>
                  <input
                    id="emi-down"
                    type="range"
                    min={10}
                    max={60}
                    step={5}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="w-full accent-[#0E3A7A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="emi-rate" className="font-semibold text-slate-700">
                        {lang === 'hi' ? 'ब्याज दर (%)' : 'Interest Rate (% p.a.)'}
                      </label>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {interestRate.toFixed(2)}%
                      </span>
                    </div>
                    <input
                      id="emi-rate"
                      type="range"
                      min={7.0}
                      max={13.0}
                      step={0.25}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full accent-[#0E3A7A]"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="emi-tenure" className="font-semibold text-slate-700">
                        {lang === 'hi' ? 'लोन अवधि' : 'Loan Tenure'}
                      </label>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {tenureYears} {lang === 'hi' ? 'वर्ष' : 'Years'}
                      </span>
                    </div>
                    <input
                      id="emi-tenure"
                      type="range"
                      min={5}
                      max={25}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full accent-[#0E3A7A]"
                    />
                  </div>
                </div>
              </div>

              {/* EMI Summary Output */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-6 rounded-lg bg-[#0B1C3D] text-white space-y-2">
                  <div className="text-xs font-medium text-amber-300">
                    {lang === 'hi' ? 'अनुमानित मासिक ईएमआई' : 'Estimated Monthly EMI'}
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums">
                    {formatINR(emiStats.monthlyEmi)}
                    <span className="text-sm font-sans font-normal text-slate-300"> / month</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    For a loan principal of {formatINR(emiStats.principal)} over {tenureYears * 12}{' '}
                    months at {interestRate.toFixed(2)}% p.a.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-md">
                    <div className="text-[11px] text-slate-500">Loan Amount</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-1">
                      {formatINR(emiStats.principal)}
                    </div>
                  </div>
                  <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-md">
                    <div className="text-[11px] text-slate-500">Total Interest</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-1">
                      {formatINR(emiStats.totalInterest)}
                    </div>
                  </div>
                  <div className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-md">
                    <div className="text-[11px] text-slate-500">Total Payable</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-1">
                      {formatINR(emiStats.totalPayable)}
                    </div>
                  </div>
                </div>

                {onRequestEstimate && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onRequestEstimate(
                          `Evaluating a ₹${propertyValueLakhs} Lakh property (${downPaymentPct}% down payment, estimated EMI ${formatINR(emiStats.monthlyEmi)}/mo for ${tenureYears} yrs). Please share matching projects & bank finance options.`
                        )
                      }
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer"
                    >
                      {lang === 'hi'
                        ? 'इस बजट में प्रोजेक्ट्स पूछें'
                        : 'Request Projects in This Budget'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
