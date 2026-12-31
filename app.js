"use strict";

const salaryTables = {
  facultativo: {
    enabled: true,
    label: "Facultativo en formación",
    source: "Tablas retributivas_2026_ESP.pdf, Tabla VI (01-01-2026).",
    baseSalary: {
      R1: 1387.24,
      R2: 1387.24,
      R3: 1387.24,
      R4: 1387.24,
      R5: 1387.24
    },
    trainingComplement: {
      R1: 138.72,
      R2: 277.45,
      R3: 416.17,
      R4: 554.90,
      R5: 693.62
    },
    monthlyBaseTotal: {
      R1: 1525.96,
      R2: 1664.69,
      R3: 1803.41,
      R4: 1942.14,
      R5: 2080.86
    },
    extraPay: {
      R1: 994.77,
      R2: 1133.50,
      R3: 1272.22,
      R4: 1410.95,
      R5: 1549.67
    },
    annualTotal: {
      R1: 20301.12,
      R2: 22243.25,
      R3: 24185.39,
      R4: 26127.52,
      R5: 28069.66
    }
  },
  eir: {
    enabled: false,
    label: "Enfermería en formación",
    message: "EIR pendiente de datos oficiales 2026."
  }
};

const islandAllowance = {
  Mallorca: 147.09,
  Menorca: 226.72,
  Ibiza: 226.72
};

const guardRates = {
  facultyResident: {
    R1: {
      normal: { weekday: 19.29, holiday: 21.21 },
      fifthAndFollowing: { weekday: 24.12, holiday: 26.51 },
      special: 42.43
    },
    R2: {
      normal: { weekday: 21.07, holiday: 23.18 },
      fifthAndFollowing: { weekday: 26.34, holiday: 28.99 },
      special: 46.36
    },
    R3: {
      normal: { weekday: 23.49, holiday: 25.84 },
      fifthAndFollowing: { weekday: 29.37, holiday: 32.31 },
      special: 51.67
    },
    R4: {
      normal: { weekday: 25.90, holiday: 28.48 },
      fifthAndFollowing: { weekday: 32.38, holiday: 35.61 },
      special: 56.99
    },
    R5: {
      normal: { weekday: 25.90, holiday: 28.48 },
      fifthAndFollowing: { weekday: 32.38, holiday: 35.61 },
      special: 56.99
    }
  }
};

const payrollDataMeta = {
  source: "Tablas retributivas_2026_ESP.pdf",
  tableDate: "01-01-2026",
  tables: ["IV", "VI", "VIII"],
  fifthGuardRule: "Las guardias 5.ª y siguientes usan el tramo oficial si el día no es especial. En días especiales se prioriza la tarifa especial."
};

// 2027 minimum training grades are binding from 01-01-2027 (RD 951/2026).
// The uniform 4.5% uplift is a simulation, not the official IB-Salut table.
// The additional 0.5% of 2026 has not been applied automatically.
const projection2027 = {
  generalIncreasePercent: 4.5,
  trainingPercent: { R1: 18, R2: 28, R3: 38, R4: 48, R5: 58 },
  source: "RD 951/2026 art. único.5; RDL 37/2026 art. 1; tablas IB-Salut 2026",
  referenceDate: "2026-12-31"
};

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getProjectionPercent() {
  const raw = el.projectionIncrease.value;
  return raw === "" ? projection2027.generalIncreasePercent : toNumber(raw);
}

function project2027Revision(revision) {
  const factor = 1 + getProjectionPercent() / 100;
  const profile2026 = salaryTables.facultativo;
  const manualBase = el.projectedBase.value !== "";
  const baseSalary = {}, trainingComplement = {}, monthlyBaseTotal = {}, extraPay = {};
  const yearlyRates = {};
  for (const [r, percent] of Object.entries(projection2027.trainingPercent)) {
    baseSalary[r] = roundMoney(manualBase ? toNumber(el.projectedBase.value) : profile2026.baseSalary[r] * factor);
    trainingComplement[r] = roundMoney(baseSalary[r] * percent / 100);
    monthlyBaseTotal[r] = roundMoney(baseSalary[r] + trainingComplement[r]);
    extraPay[r] = monthlyBaseTotal[r];
    const historical = guardRates.facultyResident[r];
    yearlyRates[r] = {
      normal: {
        weekday: roundMoney(historical.normal.weekday * factor),
        holiday: roundMoney(historical.normal.holiday * factor)
      },
      fifthAndFollowing: {
        weekday: roundMoney(historical.fifthAndFollowing.weekday * factor),
        holiday: roundMoney(historical.fifthAndFollowing.holiday * factor)
      },
      special: roundMoney(historical.special * factor)
    };
  }
  return {
    ...revision,
    salaryTables: {
      facultativo: { enabled: true, label: profile2026.label, source: projection2027.source,
        baseSalary, trainingComplement, monthlyBaseTotal, extraPay },
      eir: salaryTables.eir
    },
    // Residence amounts are a 2026 reference, not a presumed 2027 increase.
    islandAllowance,
    guardRates: { facultyResident: yearlyRates }
  };
}

// A revision is selected by payroll/performance date. Projection and actual
// table remain separate so that a future official revision can replace it.
// Working-time rules are not pay rates. Apply by date worked, not payroll month.
const guardWorkingTimeRules = Object.freeze({
  effectiveFrom: "2027-09-01",
  maxContinuousHours: 17,
  monthlyGeneralHours: 68,
  moduleHours: 17,
  maxVoluntaryEquivalentHours: 119
});

const payrollRevisions = [
  {
    validFrom: "2026-01-01", validThrough: "2026-12-31",
    status: "official-table", source: payrollDataMeta.source,
    salaryTables, islandAllowance, guardRates
  },
  {
    validFrom: "2027-01-01", validThrough: "2027-12-31",
    status: "projection", source: projection2027.source,
    salaryTables: null, islandAllowance: null, guardRates: null
  }
];

function getPayrollRevision(date) {
  const revision = payrollRevisions.find(item => date >= item.validFrom && date <= item.validThrough) || null;
  return revision?.status === "projection" ? project2027Revision(revision) : revision;
}

function getPayrollDate() {
  // Monthly fixed pay: use the first day; intra-month changes require an
  // explicit rule in the relevant later phase, not automatic extrapolation.
  return dateKey(toNumber(el.year.value), toNumber(el.month.value), 1);
}

function getPayrollSalaryTable(profile, date = getPayrollDate()) {
  return getPayrollRevision(date)?.salaryTables?.[profile] || null;
}

function getGuardRevision(date) {
  const revision = getPayrollRevision(date);
  if (revision?.guardRates) return revision;
  // Compatibility: only the unpopulated 2025 period may explicitly use 2026.
  if (date.startsWith("2025-") && el.use2026RatesForPastGuards.checked) {
    return getPayrollRevision("2026-01-01");
  }
  return null;
}

const extraPayRules = {
  months: [6, 12],
  fullPaymentFrom: "2026-12-01",
  source: "RD 1146/2006 art. 7.2 y comunicado SIMEBAL 21-12-2026; tabla VI histórica."
};

const specialDays = {
  "2025-12-24": "Especial IB-Salut",
  "2025-12-25": "Navidad",
  "2025-12-31": "Revisar 31/12",
  "2026-01-01": "Año Nuevo",
  "2026-12-24": "Especial IB-Salut",
  "2026-12-25": "Navidad",
  "2026-12-31": "Revisar 31/12",
  // 2027: continuity of 2026 special-day pattern pending official tariff confirmation.
  "2027-01-01": "Año Nuevo (especial provisional)",
  "2027-12-24": "Especial provisional",
  "2027-12-25": "Navidad (especial provisional)",
  "2027-12-31": "Revisar 31/12 (especial provisional)"
};

const publicHolidays = {
  "2025-12-06": "Constitución",
  "2025-12-08": "Inmaculada",
  "2025-12-25": "Navidad",
  "2025-12-26": "Segunda fiesta de Navidad",
  "2026-01-01": "Año Nuevo",
  "2026-01-06": "Epifanía",
  "2026-03-02": "Día siguiente Illes Balears",
  "2026-04-02": "Jueves Santo",
  "2026-04-03": "Viernes Santo",
  "2026-04-06": "Lunes de Pascua",
  "2026-05-01": "Día del Trabajador",
  "2026-08-15": "Asunción",
  "2026-10-12": "Fiesta Nacional",
  "2026-12-08": "Inmaculada",
  "2026-12-25": "Navidad",
  "2026-12-26": "Segunda fiesta de Navidad",
  // CAIB: calendario laboral general 2027, resolución de 25-09-2026.
  "2027-01-01": "Año Nuevo",
  "2027-01-06": "Epifanía",
  "2027-03-01": "Día de las Illes Balears",
  "2027-03-25": "Jueves Santo",
  "2027-03-26": "Viernes Santo",
  "2027-03-29": "Lunes de Pascua",
  "2027-05-01": "Día del Trabajador",
  "2027-10-12": "Fiesta Nacional",
  "2027-11-01": "Todos los Santos",
  "2027-12-06": "Constitución",
  "2027-12-08": "Inmaculada",
  "2027-12-25": "Navidad"
};

const irpfSuggestions = {
  0: 21,
  1: 18,
  2: 17,
  3: 15
};

const socialSecurityDefaults = {
  rate: 6.4, // Historical approximation retained for 2026.
  unemployment: 1.60
};

// Worker contributions only. 2027 ordinary rates and rounded limits are a
// provisional continuation/derivation pending the specific 2027 order.
const socialSecurityRules = {
  2026: { ccRate: 4.70, trainingRate: 0.10, meiRate: 0.15,
    minCC: 1989.30, minCP: 1424.40, maxBase: 5101.20,
    solidarity: [0.19, 0.21, 0.24], provisional: false },
  2027: { ccRate: 4.70, trainingRate: 0.10, meiRate: 0.17,
    // RD 1013/2026 SMI 1286; RD 126/2026 SMI 1221. RDL 46/2026 art. 3.
    minCC: roundMoney(1989.30 * 1286 / 1221), minCP: roundMoney(1286 * 14 / 12),
    // LGSS art. 19.3 and DT 38: revaluation 3.5% + 1.2 points.
    maxBase: roundMoney(5101.20 * 1.047),
    // DT 42 worker share 4.7/28.3, rounded to 2 decimal percentage points.
    solidarity: [1.38, 1.50, 1.75].map(rate => roundMoney(rate * 4.70 / 28.30)),
    provisional: true }
};

const monthNames = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre"
];

const typeLabels = {
  weekday: "Laborable",
  holiday: "Sábado/festivo",
  special: "Especial"
};

const scopeLabels = {
  hospital: "Hospital",
  primary: "Centro de salud",
  manual: "Manual"
};

const state = {
  guards: new Map(),
  expandedGuards: new Set(),
  extraTouched: false,
  irpfTouched: false,
  currentStep: "data"
};

const el = {
  form: document.querySelector("#payrollForm"),
  residencyYear: document.querySelector("#residencyYear"),
  profile: document.querySelector("#profile"),
  island: document.querySelector("#island"),
  children: document.querySelector("#children"),
  year: document.querySelector("#year"),
  yearButtons: document.querySelectorAll("[data-payroll-year]"),
  yearBadge: document.querySelector("#yearBadge"),
  resultYearBadge: document.querySelector("#resultYearBadge"),
  resultContext: document.querySelector("#resultContext"),
  resultAlert: document.querySelector("#resultAlert"),
  resultDetailGrid: document.querySelector("#resultDetailGrid"),
  projectionDetails: document.querySelector("#projectionDetails"),
  guardTotalSummary: document.querySelector("#guardTotalSummary"),
  absencesDetails: document.querySelector("#absencesDetails"),
  month: document.querySelector("#month"),
  guardYear: document.querySelector("#guardYear"),
  guardResidencyYear: document.querySelector("#guardResidencyYear"),
  resultStatus: document.querySelector("#resultStatus"),
  projectionWrap: document.querySelector("#projectionWrap"),
  projectionIncrease: document.querySelector("#projectionIncrease"),
  projectionBaseWrap: document.querySelector("#projectionBaseWrap"),
  projectedBase: document.querySelector("#projectedBase"),
  projectionIslandWrap: document.querySelector("#projectionIslandWrap"),
  projectedIsland: document.querySelector("#projectedIsland"),
  extraOptions: document.querySelector("#extraOptions"),
  historicalExtraWrap: document.querySelector("#historicalExtraWrap"),
  extraMode: document.querySelector("#extraMode"),
  extraFraction: document.querySelector("#extraFraction"),
  extraManualAmount: document.querySelector("#extraManualAmount"),
  arrears: document.querySelector("#arrears"),
  guardMonth: document.querySelector("#guardMonth"),
  customGuardMonth: document.querySelector("#customGuardMonth"),
  guardMonthControls: document.querySelector("#guardMonthControls"),
  use2026RatesWrap: document.querySelector("#use2026RatesWrap"),
  use2026RatesForPastGuards: document.querySelector("#use2026RatesForPastGuards"),
  payrollMonthLabel: document.querySelector("#payrollMonthLabel"),
  paidGuardsLabel: document.querySelector("#paidGuardsLabel"),
  guardPayrollLabel: document.querySelector("#guardPayrollLabel"),
  guardPaidLabel: document.querySelector("#guardPaidLabel"),
  includeExtra: document.querySelector("#includeExtra"),
  irpf: document.querySelector("#irpf"),
  socialSecurity: document.querySelector("#socialSecurity"),
  ssMode: document.querySelector("#ssMode"),
  ssPercentWrap: document.querySelector("#ssPercentWrap"),
  ssAmountWrap: document.querySelector("#ssAmountWrap"),
  ssBasesWrap: document.querySelector("#ssBasesWrap"),
  ssModeHint: document.querySelector("#ssModeHint"),
  ssAmount: document.querySelector("#ssAmount"),
  ssUnemployment: document.querySelector("#ssUnemployment"),
  ssExtraProrata: document.querySelector("#ssExtraProrata"),
  ssBaseCC: document.querySelector("#ssBaseCC"),
  ssBaseCP: document.querySelector("#ssBaseCP"),
  ssUncapped: document.querySelector("#ssUncapped"),
  ssAdjustments: document.querySelector("#ssAdjustments"),
  irpfBase: document.querySelector("#irpfBase"),
  priorYearArrears: document.querySelector("#priorYearArrears"),
  vacationManualWrap: document.querySelector("#vacationManualWrap"),
  vacationEstimateWrap: document.querySelector("#vacationEstimateWrap"),
  vacationAverageWrap: document.querySelector("#vacationAverageWrap"),
  vacationHistoryWrap: document.querySelector("#vacationHistoryWrap"),
  vacationAveragePreview: document.querySelector("#vacationAveragePreview"),
  hasIT: document.querySelector("#hasIT"),
  itOptions: document.querySelector("#itOptions"),
  itDays: document.querySelector("#itDays"),
  itAverage: document.querySelector("#itAverage"),
  itManualTotal: document.querySelector("#itManualTotal"),
  vacationHistory: Array.from({length: 6}, (_, i) => document.querySelector("#vacationMonth" + (i + 1))),
  vacationHistoryLabels: Array.from({length: 6}, (_, i) => document.querySelector("#vacationLabel" + (i + 1))),
  usualGuards: document.querySelector("#usualGuards"),
  scope: document.querySelector("#scope"),
  recalculateHoursBtn: document.querySelector("#recalculateHoursBtn"),
  calendarLabel: document.querySelector("#calendarLabel"),
  calendarHint: document.querySelector("#calendarHint"),
  calendar: document.querySelector("#calendar"),
  guardList: document.querySelector("#guardList"),
  guardWorkingTimeNotice: document.querySelector("#guardWorkingTimeNotice"),
  guardWorkingTimeTotal: document.querySelector("#guardWorkingTimeTotal"),
  hasVacation: document.querySelector("#hasVacation"),
  vacationOptions: document.querySelector("#vacationOptions"),
  includeVacationProration: document.querySelector("#includeVacationProration"),
  prorationMode: document.querySelector("#prorationMode"),
  manualProration: document.querySelector("#manualProration"),
  vacationDays: document.querySelector("#vacationDays"),
  averageGuardAmount: document.querySelector("#averageGuardAmount"),
  warning: document.querySelector("#warning"),
  resultsGrid: document.querySelector("#resultsGrid"),
  netTotal: document.querySelector("#netTotal"),
  summaryText: document.querySelector("#summaryText"),
  copyBtn: document.querySelector("#copyBtn"),
  printBtn: document.querySelector("#printBtn"),
  printSummary: document.querySelector("#printSummary"),
  resetBtn: document.querySelector("#resetBtn"),
  calculateBtn: document.querySelector("#calculateBtn"),
  suggestIrpfBtn: document.querySelector("#suggestIrpfBtn"),
  stepTabs: document.querySelectorAll("[data-go-step]"),
  stepPanels: document.querySelectorAll("[data-step]")
};

function init() {
  monthNames.forEach((name, index) => {
    const option = document.createElement("option");
    option.value = String(index + 1);
    option.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    if (index === 4) option.selected = true;
    el.month.append(option);

    const guardOption = option.cloneNode(true);
    guardOption.selected = false;
    el.guardMonth.append(guardOption);
  });

  wireEvents();
  syncGuardMonth(true);
  syncExtraPay(true);
  updateMonthLabels();
  setStep("data");
  renderCalendar();
  calculate();
}

function wireEvents() {
  el.yearButtons.forEach(button => button.addEventListener("click", () => {
    if (el.year.value === button.dataset.payrollYear) return;
    el.year.value = button.dataset.payrollYear;
    el.year.dispatchEvent(new Event("change", {bubbles:true}));
  }));
  el.form.addEventListener("input", handleInput);
  el.form.addEventListener("change", handleChange);
  el.includeExtra.addEventListener("change", () => {
    state.extraTouched = true;
    calculate();
  });
  el.irpf.addEventListener("input", () => {
    state.irpfTouched = true;
  });
  el.suggestIrpfBtn.addEventListener("click", () => {
    el.irpf.value = getSuggestedIrpf();
    state.irpfTouched = false;
    calculate();
  });
  el.recalculateHoursBtn.addEventListener("click", recalculateAllHours);
  el.calculateBtn.addEventListener("click", calculate);
  el.resetBtn.addEventListener("click", resetAll);
  el.copyBtn.addEventListener("click", copySummary);
  el.printBtn.addEventListener("click", () => {
    calculate();
    if (!el.printBtn.disabled) window.print();
  });
  el.stepTabs.forEach((button) => {
    button.addEventListener("click", () => {
      setStep(button.dataset.goStep);
      if (button.hasAttribute("data-open-absences")) {
        el.absencesDetails.open = true;
        el.absencesDetails.scrollIntoView({block:"nearest", behavior:"smooth"});
      }
    });
  });
}

function updateGuardInput(key, patch, target) {
  const guard = state.guards.get(key);
  if (!guard) return;
  const next = { ...guard, ...patch };
  state.guards.set(key, next);
  // Do not replace a field while the resident types a multi-digit amount.
  const row = target.closest?.(".guard-row");
  if (row) updateGuardRowPreview(row, next);
  calculate();
}

function updateGuardRowPreview(row, guard) {
  const calc = getGuardAmount(guard, el.residencyYear.value, getGuardIndex(guard.date));
  const ratePending = isGuardDisplayPending(guard);
  const hours = row.querySelector(".guard-short-hours");
  const amount = row.querySelector(".guard-short-amount");
  const rate = row.querySelector(".rate");
  if (hours) hours.textContent = guard.hours ? formatHours(guard.hours) : "Horas pendientes";
  if (amount) amount.textContent = ratePending ? "—" : formatCurrency(calc.amount);
  if (rate) rate.textContent = ratePending ? "Tarifa pendiente" : calc.rateLabel;
}

function handleInput(event) {
  const target = event.target;
  if (target.matches("[data-guard-hours]")) {
    updateGuardInput(target.dataset.guardHours, {
      hours: safePositive(toNumber(target.value)), hoursEdited: true, hoursMode: "direct"
    }, target);
    return;
  }
  if (target.matches("[data-guard-time]")) {
    const key = target.dataset.guardTime;
    const field = target.dataset.timeField;
    const guard = state.guards.get(key);
    if (!guard) return;
    const patch = { [field]: target.value, hoursMode: "schedule", hoursEdited: true };
    const start = field === "startTime" ? target.value : guard.startTime;
    const end = field === "endTime" ? target.value : guard.endTime;
    const hours = calculateScheduleHours(start, end);
    if (hours !== null) patch.hours = hours;
    updateGuardInput(key, patch, target);
    return;
  }
  if (target.matches("[data-guard-money]")) {
    updateGuardInput(target.dataset.guardMoney, {[target.dataset.moneyField]: target.value}, target);
    return;
  }
  if (target.id === "projectionIncrease") renderGuardList();
  calculate();
}

function handleChange(event) {
  const target = event.target;

  if (target.id === "month" || target.id === "year") {
    syncGuardMonth(false);
    // Manual extra selection is local to the selected month, not sticky across months.
    state.extraTouched = false;
    el.extraMode.value = "auto";
    el.extraFraction.value = "100";
    el.extraManualAmount.value = "";
    el.arrears.value = "";
    resetMonthlyDeductionsAndAbsences();
    syncExtraPay(true);
    updateMonthLabels();
    renderCalendar();
  }

  if (target.id === "residencyYear" || target.id === "profile" || target.id === "guardResidencyYear" || target.id === "projectionIncrease") {
    renderGuardList();
  }

  if (target.id === "customGuardMonth") {
    el.guardMonthControls.classList.toggle("hidden", !target.checked);
    if (!target.checked) syncGuardMonth(true);
    updateMonthLabels();
    renderCalendar();
  }

  if (target.id === "guardMonth" || target.id === "guardYear" || target.id === "use2026RatesForPastGuards") {
    updateMonthLabels();
    renderCalendar();
  }

  if (target.id === "children" && !state.irpfTouched) {
    el.irpf.value = getSuggestedIrpf();
  }

  if (target.id === "hasVacation") {
    el.vacationOptions.classList.toggle("hidden", !target.checked);
  }

  if (target.id === "scope") {
    updateCalendarHint();
  }

  // Residence override is specific to an island; don't transfer it silently.
  if (target.id === "island") el.projectedIsland.value = "";

  if (target.matches("[data-guard-hours], [data-guard-time]")) {
    const key = target.dataset.guardHours || target.dataset.guardTime;
    const guard = state.guards.get(key);
    const row = target.closest?.(".guard-row");
    // Refresh only the dependent controls; the edited field remains mounted.
    if (row && guard) {
      const payment = row.querySelector(".guard-payment-controls");
      const showPayment = (guard.hours > 0 && guard.hours < 14.5) || usesNewGuardWorkingTime(key) || guard.paymentType !== "guard";
      if (payment) payment.innerHTML = showPayment ? renderPartialControls(guard) : "";
      const workingTime = row.querySelector(".guard-working-controls");
      if (workingTime) workingTime.innerHTML = usesNewGuardWorkingTime(key) ? renderGuardWorkingTimeControls(guard) : "";
      const hoursInput = row.querySelector("[data-guard-hours]");
      if (hoursInput && target !== hoursInput) hoursInput.value = formatInputNumber(guard.hours);
      const mode = row.querySelector("[data-hours-mode]");
      if (mode) mode.value = guard.hoursMode;
    }
    calculate();
    return;
  }

  if (target.matches("[data-guard-scope]")) {
    const key = target.dataset.guardScope;
    const guard = state.guards.get(key);
    if (!guard) return;
    const patch = { scope: target.value };
    if (!guard.hoursEdited && !isDec31(key)) patch.hours = defaultHoursForGuard(key, target.value);
    updateGuard(key, patch);
    return;
  }

  if (target.matches("[data-guard-preceding]")) {
    updateGuard(target.dataset.guardPreceding, { precedingOrdinaryHours: target.value });
    return;
  }

  if (target.matches("[data-guard-residency]")) {
    updateGuard(target.dataset.guardResidency, { residencyOverride: target.value });
    return;
  }

  if (target.matches("[data-guard-type]")) {
    updateGuard(target.dataset.guardType, { dayType: target.value, dayTypeEdited: true });
    return;
  }

  if (target.matches("[data-hours-mode]")) {
    updateGuard(target.dataset.hoursMode, { hoursMode: target.value });
    return;
  }

  if (target.matches("[data-payment-type]")) {
    updateGuard(target.dataset.paymentType, { paymentType: target.value });
    return;
  }

  if (target.matches("[data-payment-override]")) {
    updateGuard(target.dataset.paymentOverride, { paymentOverride: target.value });
    return;
  }

  if (target.matches("[data-dec31-mode]")) {
    applyDec31Mode(target.dataset.dec31Mode, target.value);
    return;
  }

  calculate();
}

function resetAll() {
  state.guards.clear();
  state.expandedGuards.clear();
  state.extraTouched = false;
  state.irpfTouched = false;
  el.form.reset();
  el.residencyYear.value = "R4";
  el.profile.value = "facultativo";
  el.island.value = "Ibiza";
  el.children.value = "2";
  el.year.value = "2026";
  el.month.value = "5";
  el.customGuardMonth.checked = false;
  el.guardMonthControls.classList.add("hidden");
  el.use2026RatesForPastGuards.checked = false;
  el.guardResidencyYear.value = "";
  el.projectionIncrease.value = String(projection2027.generalIncreasePercent);
  el.projectedBase.value = "";
  el.projectedIsland.value = "";
  el.extraMode.value = "auto";
  el.extraFraction.value = "100";
  el.extraManualAmount.value = "";
  el.arrears.value = "";
  el.scope.value = "hospital";
  el.irpf.value = "17";
  el.socialSecurity.value = String(socialSecurityDefaults.rate);
  el.ssMode.value = "auto";
  el.ssUnemployment.value = socialSecurityDefaults.unemployment.toFixed(2);
  resetMonthlyDeductionsAndAbsences();
  el.vacationOptions.classList.add("hidden");
  syncGuardMonth(true);
  syncExtraPay(true);
  updateMonthLabels();
  document.querySelectorAll("details").forEach(detail => { detail.open = false; });
  setStep("data");
  renderCalendar();
  calculate();
}

function resetMonthlyDeductionsAndAbsences() {
  // Values taken from a particular payslip must not silently follow a new period.
  for (const field of [el.ssAmount, el.ssExtraProrata, el.ssBaseCC, el.ssBaseCP,
    el.ssUncapped, el.ssAdjustments, el.irpfBase, el.priorYearArrears, el.averageGuardAmount,
    el.itAverage, el.itManualTotal, ...el.vacationHistory]) field.value = "";
  el.hasVacation.checked = false;
  el.includeVacationProration.checked = false;
  el.vacationDays.value = "0";
  el.manualProration.value = "0";
  el.prorationMode.value = "manual";
  el.hasIT.checked = false;
  el.itDays.value = "0";
}

function syncGuardMonth(force) {
  if (!force && el.customGuardMonth.checked) return;
  const payrollYear = toNumber(el.year.value);
  const payrollMonth = toNumber(el.month.value);
  const previous = previousMonth(payrollYear, payrollMonth);
  el.guardYear.value = String(previous.year);
  el.guardMonth.value = String(previous.month);
}

function syncExtraPay(force) {
  const month = toNumber(el.month.value);
  if (force || !state.extraTouched) {
    el.includeExtra.checked = extraPayRules.months.includes(month);
  }
}

function renderCalendar() {
  const year = getGuardPeriod().year;
  const month = getGuardPeriod().month;
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const validKeys = new Set();

  el.calendarLabel.textContent = periodLabel(year, month);
  updateCalendarHint();
  el.calendar.innerHTML = "";

  for (let index = 0; index < startOffset; index += 1) {
    const empty = document.createElement("button");
    empty.type = "button";
    empty.className = "day empty";
    empty.tabIndex = -1;
    el.calendar.append(empty);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = dateKey(year, month, day);
    validKeys.add(key);
    const type = classifyDate(key);
    const visualType = getCalendarVisualType(key);
    const accessibleType = getCalendarAccessibleType(key);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `day ${type} ${visualType} ${isDec31(key) ? "review" : ""}`;
    if (state.guards.has(key)) button.classList.add("selected");
    button.innerHTML = `<span class="day-number">${day}</span><span class="day-marker" aria-hidden="true"></span>`;
    button.setAttribute("aria-pressed", state.guards.has(key) ? "true" : "false");
    button.setAttribute("aria-label", `${day} de ${periodLabel(year, month)}. ${accessibleType}. ${state.guards.has(key) ? "Guardia seleccionada" : "Sin guardia seleccionada"}.`);
    button.title = accessibleType;
    button.addEventListener("click", () => toggleGuard(key));
    el.calendar.append(button);
  }

  [...state.guards.keys()].forEach((key) => {
    if (!validKeys.has(key)) {
      state.guards.delete(key);
      state.expandedGuards.delete(key);
    }
  });

  renderGuardList();
}

function toggleGuard(key) {
  if (state.guards.has(key)) {
    state.guards.delete(key);
    state.expandedGuards.delete(key);
  } else {
    state.guards.set(key, createGuard(key));
    if (isDec31(key) || usesNewGuardWorkingTime(key)) state.expandedGuards.add(key);
  }
  renderCalendar();
  calculate();
}

function createGuard(key) {
  const scope = el.scope.value;
  const dayType = classifyDate(key);
  const dec31 = isDec31(key);
  return {
    date: key,
    residencyOverride: "",
    scope,
    dayType,
    dayTypeEdited: false,
    hoursMode: "direct",
    startTime: "",
    endTime: "",
    hours: dec31 ? 0 : defaultHoursForGuard(key, scope),
    hoursEdited: false,
    paymentType: "guard",
    paymentOverride: "auto",
    manualHourlyRate: "",
    manualTotalAmount: "",
    ordinaryHourlyRate: "",
    partialManualAmount: "",
    // Blank = unknown; zero = no consecutive ordinary work without full rest.
    precedingOrdinaryHours: "",
    dec31Mode: dec31 ? "" : "normal"
  };
}

function updateGuard(key, patch) {
  const guard = state.guards.get(key);
  if (!guard) return;
  state.guards.set(key, { ...guard, ...patch });
  state.expandedGuards.add(key);
  renderGuardList();
  calculate();
}

function recalculateAllHours() {
  state.guards.forEach((guard, key) => {
    if (isDec31(key) || usesNewGuardWorkingTime(key)) return;
    state.guards.set(key, {
      ...guard,
      scope: el.scope.value,
      hours: defaultHoursForGuard(key, el.scope.value),
      hoursMode: "direct",
      hoursEdited: false
    });
  });
  renderGuardList();
  calculate();
  showWarning(isNewGuardPeriod()
    ? "Desde septiembre de 2027, introduce las horas reales. No se modificaron tus horas."
    : "Horas recalculadas según ámbito.", false);
}

function applyDec31Mode(key, mode) {
  const guard = state.guards.get(key);
  if (!guard) return;
  const patch = { dec31Mode: mode, hoursMode: "direct" };

  if (mode === "guard17") {
    if (usesNewGuardWorkingTime(key)) patch.dayType = getCalendarBaseDayType(key);
    patch.hours = 17;
    patch.paymentType = "guard";
    patch.paymentOverride = "auto";
  }
  if (mode === "guard24") {
    if (usesNewGuardWorkingTime(key)) patch.dayType = getCalendarBaseDayType(key);
    patch.hours = 24;
    patch.paymentType = "guard";
    patch.paymentOverride = "auto";
  }
  if (mode === "special17") {
    patch.hours = 17;
    patch.dayType = "special";
    patch.dayTypeEdited = true;
    patch.paymentType = "guard";
    patch.paymentOverride = "auto";
  }
  if (mode === "special24") {
    patch.hours = 24;
    patch.dayType = "special";
    patch.dayTypeEdited = true;
    patch.paymentType = "guard";
    patch.paymentOverride = "auto";
  }
  if (mode === "guardActual" || mode === "specialActual") {
    patch.dayType = mode === "specialActual" ? "special" : getCalendarBaseDayType(key);
    patch.dayTypeEdited = true;
    patch.paymentType = "guard";
    patch.paymentOverride = "auto";
    // Do not infer hours merely from the rate choice.
  }
  if (mode === "manual") {
    patch.paymentType = "manual";
    patch.paymentOverride = "manualAmount";
  }

  patch.hoursEdited = mode !== "";
  updateGuard(key, patch);
}

function renderGuardList() {
  const guards = sortedGuards();
  updateGuardWorkingTimeNotice(guards);
  el.guardList.innerHTML = "";

  if (guards.length === 0) {
    const empty = document.createElement("div");
    empty.className = "summary-box";
    empty.textContent = "Sin guardias seleccionadas.";
    el.guardList.append(empty);
    return;
  }

  guards.forEach((guard) => {
    const guardIndex = getGuardIndex(guard.date);
    const calc = getGuardAmount(guard, el.residencyYear.value, guardIndex);
    const ratePending = isGuardDisplayPending(guard);
    const partial = guard.hours > 0 && guard.hours < 14.5;
    const newRules = usesNewGuardWorkingTime(guard.date);
    const showPayment = partial || newRules || guard.paymentType !== "guard";
    const row = document.createElement("details");
    row.className = `guard-row ${partial ? "is-partial" : ""}`;
    row.open = state.expandedGuards.has(guard.date);
    row.addEventListener("toggle", () => {
      if (!row.isConnected) return;
      if (row.open) state.expandedGuards.add(guard.date); else state.expandedGuards.delete(guard.date);
    });
    row.innerHTML = `
      <summary class="guard-compact">
        <span class="guard-short-date">${formatDateShort(guard.date)}${calc.isFifthRate ? '<em>5.ª+</em>' : ""}</span>
        <span class="guard-short-hours">${guard.hours ? formatHours(guard.hours) : "Horas pendientes"}</span>
        <strong class="guard-short-amount">${ratePending ? "—" : formatCurrency(calc.amount)}</strong>
        <span class="edit-indicator" aria-hidden="true">✎</span>
      </summary>
      <div class="guard-editor">
        <div class="guard-date">
          <span>${guardIndex ? `${guardIndex}.ª guardia · ` : ""}${getGuardResidency(guard, el.residencyYear.value)} · ${scopeLabels[guard.scope]} · ${typeLabels[guard.dayType]}</span>
          ${calc.isFifthRate ? '<em>5.ª y siguientes</em>' : ""}
        </div>
      <div class="guard-top">
        <label>Ámbito
          <select data-guard-scope="${guard.date}">
            <option value="hospital"${guard.scope === "hospital" ? " selected" : ""}>Hospital</option>
            <option value="primary"${guard.scope === "primary" ? " selected" : ""}>Centro salud</option>
            <option value="manual"${guard.scope === "manual" ? " selected" : ""}>Manual</option>
          </select>
        </label>
        <label>Tipo día
          <select data-guard-type="${guard.date}">
            <option value="weekday"${guard.dayType === "weekday" ? " selected" : ""}>Laborable</option>
            <option value="holiday"${guard.dayType === "holiday" ? " selected" : ""}>Festivo</option>
            <option value="special"${guard.dayType === "special" ? " selected" : ""}>Especial</option>
          </select>
        </label>
        <label>Horas
          <input data-guard-hours="${guard.date}" type="number" min="0" max="24" step="0.5" value="${newRules && !guard.hours ? "" : formatInputNumber(guard.hours)}" placeholder="${newRules ? "Horas reales" : ""}">
        </label>
        <div class="rate">${ratePending ? "Tarifa pendiente" : calc.rateLabel}</div>
        <button type="button" class="icon-btn" aria-label="Eliminar guardia">Eliminar</button>
      </div>

      ${isDec31(guard.date) ? renderDec31Controls(guard) : ""}
      <div class="guard-payment-controls">${showPayment ? renderPartialControls(guard) : ""}</div>
      <div class="guard-working-controls">${newRules ? renderGuardWorkingTimeControls(guard) : ""}</div>

      <details class="guard-details"${guard.hoursMode === "schedule" || guard.paymentOverride !== "auto" || guard.residencyOverride ? " open" : ""}>
        <summary>Editar pago</summary>
        <div class="guard-extra-grid">
          <label>Horas
            <select data-hours-mode="${guard.date}">
              <option value="direct"${guard.hoursMode === "direct" ? " selected" : ""}>Horas directas</option>
              <option value="schedule"${guard.hoursMode === "schedule" ? " selected" : ""}>Calcular por horario</option>
            </select>
          </label>
          ${guard.hoursMode === "schedule" ? renderTimeControls(guard) : ""}
          <label>R al realizar guardia
            <select data-guard-residency="${guard.date}">
              <option value=""${!guard.residencyOverride ? " selected" : ""}>R del mes de guardias</option>
              ${["R1", "R2", "R3", "R4", "R5"].map(r => `<option value="${r}"${guard.residencyOverride === r ? " selected" : ""}>${r}</option>`).join("")}
            </select>
          </label>
          <label>Pago
            <select data-payment-override="${guard.date}">
              <option value="auto"${guard.paymentOverride === "auto" ? " selected" : ""}>Tarifa automática</option>
              <option value="manualRate"${guard.paymentOverride === "manualRate" ? " selected" : ""}>Precio/h manual</option>
              <option value="manualAmount"${guard.paymentOverride === "manualAmount" ? " selected" : ""}>Importe manual</option>
            </select>
          </label>
          ${guard.paymentOverride === "manualRate" ? renderMoneyInput(guard, "manualHourlyRate", "Precio/h manual (€)") : ""}
          ${guard.paymentOverride === "manualAmount" ? renderMoneyInput(guard, "manualTotalAmount", "Importe total (€)") : ""}
        </div>
      </details>
      </div>
    `;

    row.querySelector(".icon-btn").addEventListener("click", () => {
      state.guards.delete(guard.date);
      state.expandedGuards.delete(guard.date);
      renderCalendar();
      calculate();
    });
    el.guardList.append(row);
  });
}

function renderDec31Controls(guard) {
  return `
    <div class="guard-alert">31/12: confirma horas y tarifa.</div>
    <label class="wide-label">31 de diciembre
      <select data-dec31-mode="${guard.date}">
        <option value=""${guard.dec31Mode === "" ? " selected" : ""}>Revisar</option>
        ${usesNewGuardWorkingTime(guard.date) ? `<option value="guardActual"${guard.dec31Mode === "guardActual" ? " selected" : ""}>Guardia · horas reales</option>
        <option value="specialActual"${guard.dec31Mode === "specialActual" ? " selected" : ""}>Especial · horas reales</option>` : ""}
        <option value="guard17"${guard.dec31Mode === "guard17" ? " selected" : ""}>Guardia 17 h</option>
        <option value="guard24"${guard.dec31Mode === "guard24" ? " selected" : ""}>Guardia 24 h${usesNewGuardWorkingTime(guard.date) ? " (revisar)" : ""}</option>
        <option value="special17"${guard.dec31Mode === "special17" ? " selected" : ""}>Especial 17 h</option>
        <option value="special24"${guard.dec31Mode === "special24" ? " selected" : ""}>Especial 24 h${usesNewGuardWorkingTime(guard.date) ? " (revisar)" : ""}</option>
        <option value="manual"${guard.dec31Mode === "manual" ? " selected" : ""}>Manual</option>
      </select>
    </label>
  `;
}

function renderPartialControls(guard) {
  return `
    ${usesNewGuardWorkingTime(guard.date) ? "" : guard.hours < 14.5 ? '<div class="guard-alert">Este turno es menor de 14,5 h. Indica cómo se paga.</div>' : ""}
    <div class="guard-extra-grid">
      <label>Tipo de pago
        <select data-payment-type="${guard.date}">
          <option value="guard"${guard.paymentType === "guard" ? " selected" : ""}>Hora de guardia</option>
          <option value="ordinary"${guard.paymentType === "ordinary" ? " selected" : ""}>Hora ordinaria</option>
          <option value="manual"${guard.paymentType === "manual" ? " selected" : ""}>Manual</option>
        </select>
      </label>
      ${guard.paymentType === "ordinary" ? renderMoneyInput(guard, "ordinaryHourlyRate", "Precio/hora ordinaria (€)") : ""}
      ${guard.paymentType === "manual" ? renderMoneyInput(guard, "partialManualAmount", "Importe del turno (€)") : ""}
    </div>
  `;
}

function renderGuardWorkingTimeControls(guard) {
  const messages = getIndividualWorkingTimeWarnings(guard);
  if ((guard.paymentType || "guard") !== "guard") return "";
  return `
    <label class="wide-label">Jornada ordinaria previa consecutiva (h; sin descanso completo de 12 h)
      <input data-guard-preceding="${guard.date}" type="number" min="0" max="24" step="0.5" value="${guard.precedingOrdinaryHours ?? ""}" placeholder="Opcional; 0 si no hubo" inputmode="decimal">
    </label>
    ${messages.map(message => `<div class="guard-alert">${message}</div>`).join("")}
  `;
}

function renderTimeControls(guard) {
  return `
    <label>Inicio
      <input data-guard-time="${guard.date}" data-time-field="startTime" type="time" value="${guard.startTime}">
    </label>
    <label>Fin
      <input data-guard-time="${guard.date}" data-time-field="endTime" type="time" value="${guard.endTime}">
    </label>
  `;
}

function renderMoneyInput(guard, field, label) {
  const value = guard[field] ?? "";
  return `
    <label>${label}
      <input data-guard-money="${guard.date}" data-money-field="${field}" type="number" min="0" step="0.01" value="${value}">
    </label>
  `;
}

function uses2027Projection() {
  return el.year.value === "2027" || getGuardPeriod().year === 2027;
}

function syncPayOptions() {
  const is2027 = el.year.value === "2027";
  el.projectionWrap.classList.toggle("hidden", !uses2027Projection());
  el.projectionDetails.classList.toggle("hidden", !uses2027Projection());
  syncVisualYear();
  el.projectionBaseWrap.classList.toggle("hidden", !is2027);
  el.projectionIslandWrap.classList.toggle("hidden", !is2027);
  el.projectedIsland.placeholder = String(islandAllowance[el.island.value] ?? "");
  el.extraOptions.classList.toggle("hidden", !el.includeExtra.checked);
  el.historicalExtraWrap.classList.toggle("hidden", is2027);
  syncDeductionOptions();
  syncAbsenceOptions();
}

function syncVisualYear() {
  const year = el.year.value === "2027" ? "2027" : "2026";
  document.documentElement?.setAttribute("data-year", year);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", year === "2027" ? "#914e4e" : "#0f5960");
  el.yearButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.payrollYear === year)));
  const badge = year === "2027" ? "Estimación 2027" : "Tabla 2026";
  el.yearBadge.textContent = badge;
  el.resultYearBadge.textContent = year === "2026" && getGuardPeriod().year === 2027 ? "Guardias estimadas 2027" : badge;
  el.resultContext.textContent = `${el.residencyYear.value} · ${el.island.value} · ${periodLabel(toNumber(el.year.value), toNumber(el.month.value))}`;
}

// Presentation only: don't display an apparent paid amount while required inputs are absent.
function isGuardDisplayPending(guard) {
  if (requiresAutomaticRate(guard) && !getGuardRevision(guard.date)) return true;
  if (isDec31(guard.date) && !guard.dec31Mode) return true;
  if (guard.paymentOverride === "manualAmount") return guard.manualTotalAmount === "";
  if (guard.paymentOverride === "manualRate") return guard.manualHourlyRate === "" || !guard.hours;
  if (guard.paymentType === "manual") return guard.partialManualAmount === "";
  if (guard.paymentType === "ordinary") return guard.ordinaryHourlyRate === "" || !guard.hours;
  return usesNewGuardWorkingTime(guard.date) && !guard.hours;
}

function syncGuardTotalSummary() {
  const guards = sortedGuards();
  const totals = getGuardsTotal(guards, el.residencyYear.value);
  const hours = totals.weekdayHours + totals.holidayHours + totals.specialHours;
  const pending = guards.some(isGuardDisplayPending);
  el.guardTotalSummary.innerHTML = `<span>${totals.count} ${totals.count === 1 ? "turno" : "turnos"} · ${formatHours(hours)}</span><strong>${pending ? "Pendiente" : formatCurrency(totals.total)}</strong>`;
}

function getSSMode() {
  const mode = el.ssMode.value;
  return ["bases", "percent", "amount"].includes(mode) ? mode
    : (el.year.value === "2027" ? "bases" : "percent");
}

function getSSRules() {
  return socialSecurityRules[toNumber(el.year.value)];
}

function syncDeductionOptions() {
  const mode = getSSMode();
  el.ssPercentWrap.classList.toggle("hidden", mode !== "percent");
  el.ssAmountWrap.classList.toggle("hidden", mode !== "amount");
  el.ssBasesWrap.classList.toggle("hidden", mode !== "bases");
  const rules = getSSRules();
  el.ssModeHint.textContent = rules
    ? "Bases estimadas con prorrata de extras y guardias cobradas. MEI " + formatPercent(rules.meiRate) +
      (rules.provisional ? " · parámetros 2027 provisionales." : ".") : "";
}

function getDaysInPayrollMonth() {
  return new Date(toNumber(el.year.value), toNumber(el.month.value), 0).getDate();
}

function getSixMonthAverage(fields) {
  if (fields.some(field => field.value === "" || !Number.isFinite(Number(field.value)) || Number(field.value) < 0)) return null;
  return fields.reduce((sum, field) => sum + Number(field.value), 0) / 6;
}

function syncAbsenceOptions() {
  const active = el.hasVacation.checked && el.includeVacationProration.checked;
  const mode = el.prorationMode.value;
  el.vacationOptions.classList.toggle("hidden", !el.hasVacation.checked);
  el.vacationManualWrap.classList.toggle("hidden", !active || mode !== "manual");
  el.vacationEstimateWrap.classList.toggle("hidden", !active);
  el.vacationAverageWrap.classList.toggle("hidden", mode !== "estimate");
  el.vacationHistoryWrap.classList.toggle("hidden", !active || mode !== "history");
  el.vacationDays.max = String(getDaysInPayrollMonth());
  el.itDays.max = String(getDaysInPayrollMonth());
  el.itOptions.classList.toggle("hidden", !el.hasIT.checked);
  el.vacationHistoryLabels.forEach((label, i) => {
    const date = new Date(toNumber(el.year.value), toNumber(el.month.value) - 2 - i, 1);
    label.textContent = periodLabel(date.getFullYear(), date.getMonth() + 1);
  });
  const avg = getSixMonthAverage(el.vacationHistory);
  el.vacationAveragePreview.textContent = avg === null ? "Completa los seis importes." : "Media mensual: " + formatCurrency(avg);
}

function getCalculationNotice() {
  const notes = [];
  const revision = getPayrollRevision(getPayrollDate());
  const guardProjection = sortedGuards().some(guard =>
    requiresAutomaticRate(guard) && getGuardRevision(guard.date)?.status === "projection");
  if (revision?.status === "projection" || guardProjection) {
    notes.push(`2027 provisional: subida simulada ${formatPercent(getProjectionPercent())}; sin adicional IPC 2026`);
    if (revision?.status === "projection") {
      notes.push(el.projectedBase.value !== "" ? "Sueldo base manual" : "Sueldo base proyectado; formación mínima legal");
      notes.push(el.projectedIsland.value !== "" ? "Insularidad manual" : "Insularidad: referencia 2026");
    }
    if (guardProjection) notes.push("Tarifas de guardia 2027 estimadas");
    // Deductions are indicated separately below, independent of salary sources.
  }
  if (isNewGuardPeriod()) {
    const total = getWorkingGuardHours(sortedGuards());
    notes.push(`Desde 09/2027: ${formatHours(total)} de guardia declaradas; horas reales; tramo 5.ª por turnos (criterio provisional)`);
    const warnings = getWorkingTimeWarnings(sortedGuards());
    if (warnings.length) notes.push("Revisar jornada: " + warnings.join("; "));
  }
  if (sortedGuards().some(guard => guard.date.startsWith("2025-") && requiresAutomaticRate(guard))) {
    notes.push("Guardias 2025 aproximadas con tarifas 2026");
  }
  const ssMode = getSSMode();
  if (ssMode === "bases") {
    notes.push("SS estimada por bases; guardias cobradas como aproximación de devengo" +
      (getSSRules()?.provisional ? "; límites y tipos 2027 provisionales" : ""));
    if (el.ssBaseCC.value !== "" || el.ssBaseCP.value !== "") notes.push("Base(s) SS introducida(s); ajusta retribución sin tope si procede");
  } else if (ssMode === "amount") notes.push("SS manual");
  else notes.push("SS: porcentaje sobre bruto (aproximación)");
  if (el.hasVacation.checked && el.includeVacationProration.checked && el.prorationMode.value !== "manual") {
    notes.push("Vacaciones: media de 6 meses; días naturales estimados");
  }
  if (el.hasIT.checked && toNumber(el.itDays.value) > 0) notes.push("IT: bruto conjunto estimado o manual; bases reales/cuota manual para precisión");
  if (toNumber(el.arrears.value) > 0) notes.push(ssMode === "bases"
    ? "Atrasos excluidos de la base SS del mes; añade cuotas específicas si procede"
    : "Atrasos manuales; deducciones aproximadas");
  return notes.join(" · ");
}

function calculate() {
  syncPayOptions();
  updateGuardWorkingTimeNotice(sortedGuards());
  syncGuardTotalSummary();
  const validation = validateInputs();
  if (!validation.ok) {
    showWarning(validation.message, true);
    clearResults(validation.message);
    return;
  }

  const softWarning = getSoftWarning();
  if (softWarning) showWarning(softWarning, false);
  else hideWarning();

  const table = getPayrollSalaryTable(el.profile.value);
  if (!table?.enabled) {
    const message = getPayrollRevision(getPayrollDate())?.status === "pending"
      ? "Retribuciones 2027 pendientes de validación."
      : (table?.message || "No hay tabla salarial para este ejercicio.");
    showWarning(message, true);
    clearResults(message);
    return;
  }

  // Unknown automatic rates must not be silently valued at zero.
  const missingGuard = sortedGuards().find(guard =>
    requiresAutomaticRate(guard) && !getGuardRevision(guard.date));
  if (missingGuard) {
    const message = missingGuard.date.startsWith("2025-")
      ? "Tarifas 2025 no cargadas. Usa importe manual o confirma tarifas 2026."
      : "Tarifa de guardia pendiente. Introduce precio o importe manual.";
    showWarning(message, true);
    clearResults(message);
    return;
  }
  const result = computePayroll();
  if (result.irpfDetail && result.irpfDetail.ordinaryBase > result.gross - result.irpfDetail.priorYearArrears + 0.005) {
    const message = "La base IRPF ordinaria supera el bruto del ejercicio.";
    showWarning(message, true);
    clearResults(message);
    return;
  }
  const notice = getCalculationNotice();
  el.resultStatus.classList.toggle("hidden", !notice);
  el.resultStatus.textContent = notice;
  el.copyBtn.disabled = false;
  el.printBtn.disabled = false;
  const workingWarnings = isNewGuardPeriod() ? getWorkingTimeWarnings(sortedGuards()) : [];
  el.resultAlert.classList.toggle("hidden", !workingWarnings.length);
  el.resultAlert.classList.remove("error");
  el.resultAlert.textContent = workingWarnings.length ? "Revisa la jornada. Consulta los criterios del cálculo." : "";
  renderResults(result);
}

function clearResults(message) {
  el.netTotal.textContent = "—";
  el.resultsGrid.innerHTML = "";
  el.resultDetailGrid.innerHTML = "";
  el.resultAlert.textContent = message;
  el.resultAlert.classList.remove("hidden");
  el.resultAlert.classList.add("error");
  el.summaryText.textContent = "";
  el.printSummary.innerHTML = "";
  el.resultStatus.textContent = message;
  el.resultStatus.classList.remove("hidden");
  el.copyBtn.disabled = true;
  el.printBtn.disabled = true;
}

function computePayroll() {
  const profile = el.profile.value;
  const resident = el.residencyYear.value;
  const fixedParts = {
    base: getBaseSalary(profile, resident),
    training: getTrainingSupplement(profile, resident),
    island: getIslandAllowance(el.island.value)
  };
  const fixed = getFixedMonthlySalary(profile, resident, el.island.value);
  const guardTotals = getGuardsTotal(sortedGuards(), resident);
  const vacationProration = getVacationProrationAmount();
  const extraPay = getExtraPay(profile, resident, el.includeExtra.checked);
  const arrears = roundMoney(safePositive(toNumber(el.arrears.value)));
  const it = getITAdjustment(fixed);
  const gross = getGrossTotal(fixed, guardTotals.total, vacationProration, extraPay) + arrears + (it?.adjustment || 0);
  const ssMode = getSSMode();
  const ssDetail = ssMode === "bases" ? getSocialSecurityBreakdown(profile, resident, fixed, guardTotals.total, vacationProration, it) : null;
  const socialSecurity = ssDetail ? ssDetail.total : ssMode === "amount"
    ? roundMoney(toNumber(el.ssAmount.value)) : getSocialSecurityAmount(gross, safePositive(toNumber(el.socialSecurity.value)));
  const socialSecurityRate = ssDetail ? ssDetail.rate : ssMode === "amount"
    ? (gross > 0 ? 100 * socialSecurity / gross : 0) : safePositive(toNumber(el.socialSecurity.value));
  const irpfRate = safePositive(toNumber(el.irpf.value));
  const priorYearArrears = roundMoney(safePositive(toNumber(el.priorYearArrears.value)));
  const ordinaryBase = el.irpfBase.value === "" ? gross - priorYearArrears : toNumber(el.irpfBase.value);
  const irpfDetail = priorYearArrears > 0 || el.irpfBase.value !== ""
    ? { ordinaryBase, priorYearArrears, ordinary: roundMoney(getIrpfAmount(ordinaryBase, irpfRate)),
        prior: roundMoney(getIrpfAmount(priorYearArrears, 15)) } : null;
  const irpf = irpfDetail ? irpfDetail.ordinary + irpfDetail.prior : getIrpfAmount(gross, irpfRate);
  const net = getNetTotal(gross, socialSecurity, irpf);

  return {
    fixedParts,
    fixed,
    guards: guardTotals,
    vacationProration,
    extraPay,
    // Keep the shape of legacy calculations when no arrears are present.
    ...(arrears > 0 ? { arrears } : {}),
    ...(it ? { it } : {}),
    ...(ssDetail ? { ssDetail } : {}),
    ...(ssMode === "amount" ? { ssManual: true } : {}),
    ...(irpfDetail ? { irpfDetail } : {}),
    gross,
    socialSecurity,
    socialSecurityRate,
    irpf,
    irpfRate,
    net
  };
}

function getBaseSalary(profile, residencyYear) {
  return getPayrollSalaryTable(profile)?.baseSalary?.[residencyYear] || 0;
}

function getTrainingSupplement(profile, residencyYear) {
  return getPayrollSalaryTable(profile)?.trainingComplement?.[residencyYear] || 0;
}

function getIslandAllowance(island) {
  const revision = getPayrollRevision(getPayrollDate());
  if (revision?.status === "projection" && el.projectedIsland.value !== "") {
    return roundMoney(safePositive(toNumber(el.projectedIsland.value)));
  }
  return revision?.islandAllowance?.[island] || 0;
}

function getFixedMonthlySalary(profile, residencyYear, island) {
  return getBaseSalary(profile, residencyYear) + getTrainingSupplement(profile, residencyYear) + getIslandAllowance(island);
}

function getExtraPayMode() {
  if (el.extraManualAmount.value !== "") return "manual";
  const date = getPayrollDate();
  if (date.startsWith("2026-") && ["historical", "full"].includes(el.extraMode.value)) {
    return el.extraMode.value;
  }
  return date >= extraPayRules.fullPaymentFrom ? "full" : "historical";
}

function getExtraFraction() {
  return el.extraFraction.value === "" ? 100 : toNumber(el.extraFraction.value);
}

function getExtraPay(profile, residencyYear, includeExtraPay) {
  if (!includeExtraPay) return 0;
  const table = getPayrollSalaryTable(profile);
  if (!table?.enabled) return 0;
  const mode = getExtraPayMode();
  if (mode === "manual") return roundMoney(safePositive(toNumber(el.extraManualAmount.value)));
  const full = mode === "full"
    ? roundMoney(getBaseSalary(profile, residencyYear) + getTrainingSupplement(profile, residencyYear))
    : table.extraPay?.[residencyYear] || 0;
  return roundMoney(full * getExtraFraction() / 100);
}

function getExtraPayLabel() {
  const mode = getExtraPayMode();
  if (mode === "manual") return "Importe manual";
  const type = mode === "full" ? "Íntegra: sueldo + formación" : "Tabla VI 2026 histórica";
  return `${type} · devengo ${formatPercent(getExtraFraction())}`;
}

function getGrossTotal(fixed, guards, vacationProration, extraPay) {
  return fixed + guards + vacationProration + extraPay;
}

function getSocialSecurityAmount(gross, rate) {
  return gross * rate / 100;
}

function getEstimatedExtraProrata(profile, residency) {
  if (el.ssExtraProrata.value !== "") return toNumber(el.ssExtraProrata.value);
  const table = getPayrollSalaryTable(profile);
  if (!table?.enabled) return 0;
  const full = getBaseSalary(profile, residency) + getTrainingSupplement(profile, residency);
  // 2026 historical: two reduced extras except December 2026 onwards.
  // The full entitlement/retrospective regularisation may differ; adjustable.
  const explicit = el.year.value === "2026" && ["full", "historical"].includes(el.extraMode.value) ? el.extraMode.value : null;
  const fullEntitlement = explicit ? explicit === "full" : getPayrollDate() >= extraPayRules.fullPaymentFrom;
  const extra = fullEntitlement ? full : table.extraPay[residency];
  return roundMoney(extra * 2 / 12);
}

function getSolidarityAmount(uncapped, maximum, rates) {
  const excess = Math.max(0, uncapped - maximum);
  const portions = [
    Math.min(excess, maximum * 0.10),
    Math.min(Math.max(excess - maximum * 0.10, 0), maximum * 0.40),
    Math.max(excess - maximum * 0.50, 0)
  ];
  return roundMoney(portions.reduce((sum, amount, i) => sum + roundMoney(amount * rates[i] / 100), 0));
}

function getSocialSecurityBreakdown(profile, residency, fixed, paidGuards, vacation, it) {
  const rules = getSSRules();
  const prorata = getEstimatedExtraProrata(profile, residency);
  // Ordinary guard shifts, not statutory overtime. Use payroll receipts as an
  // approximation only: real devengo, IT, and arrears may use other periods.
  const estimate = roundMoney(fixed + paidGuards + vacation + (it?.adjustment || 0) + prorata);
  const uncapped = el.ssUncapped.value === "" ? estimate : toNumber(el.ssUncapped.value);
  const ccBase = el.ssBaseCC.value === "" ? Math.min(rules.maxBase, Math.max(rules.minCC, uncapped)) : toNumber(el.ssBaseCC.value);
  const cpBase = el.ssBaseCP.value === "" ? Math.min(rules.maxBase, Math.max(rules.minCP, uncapped)) : toNumber(el.ssBaseCP.value);
  const unemploymentRate = el.ssUnemployment.value === "1.55" ? 1.55 : socialSecurityDefaults.unemployment;
  const cc = roundMoney(ccBase * rules.ccRate / 100);
  const mei = roundMoney(ccBase * rules.meiRate / 100);
  const unemployment = roundMoney(cpBase * unemploymentRate / 100);
  const training = roundMoney(cpBase * rules.trainingRate / 100);
  const bothBasesBelowCap = el.ssBaseCC.value !== "" && el.ssBaseCP.value !== "" &&
    ccBase < rules.maxBase && cpBase < rules.maxBase;
  const solidarity = el.ssUncapped.value === "" && bothBasesBelowCap
    ? 0 : getSolidarityAmount(uncapped, rules.maxBase, rules.solidarity);
  const adjustments = roundMoney(safePositive(toNumber(el.ssAdjustments.value)));
  const total = roundMoney(cc + mei + unemployment + training + solidarity + adjustments);
  return { ccBase, cpBase, uncapped, prorata, cc, mei, unemployment, training, solidarity, adjustments, total,
    rate: roundMoney(rules.ccRate + rules.meiRate + unemploymentRate + rules.trainingRate),
    meiRate: rules.meiRate, unemploymentRate, provisional: rules.provisional };
}

function getIrpfAmount(gross, rate) {
  return gross * rate / 100;
}

function getNetTotal(gross, socialSecurity, irpf) {
  return gross - socialSecurity - irpf;
}

function getGuardsTotal(guards, residencyYear) {
  const totals = {
    count: 0,
    automaticGuardCount: 0,
    normalGuardCount: 0,
    fifthGuardCount: 0,
    weekdayHours: 0,
    holidayHours: 0,
    specialHours: 0,
    ordinaryManualHours: 0,
    ordinaryManualAmount: 0,
    partialManualCount: 0,
    total: 0
  };

  guards.forEach((guard) => {
    const hours = safePositive(guard.hours);
    const guardIndex = getGuardIndex(guard.date);
    const calc = getGuardAmount(guard, residencyYear, guardIndex);
    totals.count += 1;
    totals.total += calc.amount;
    if (guardIndex) totals.automaticGuardCount += 1;
    if (guardIndex && calc.isFifthRate) totals.fifthGuardCount += 1;
    if (guardIndex && calc.isNormalRate) totals.normalGuardCount += 1;

    if (guard.dayType === "weekday") totals.weekdayHours += hours;
    if (guard.dayType === "holiday") totals.holidayHours += hours;
    if (guard.dayType === "special") totals.specialHours += hours;
    if (calc.isManualOrOrdinary) {
      totals.ordinaryManualHours += hours;
      totals.ordinaryManualAmount += calc.amount;
      totals.partialManualCount += 1;
    }
  });

  return totals;
}

function getGuardIndex(dateKeyValue) {
  let index = 0;
  for (const guard of sortedGuards()) {
    if (countsAsAutomaticGuard(guard)) index += 1;
    if (guard.date === dateKeyValue) return countsAsAutomaticGuard(guard) ? index : 0;
  }
  return 0;
}

function countsAsAutomaticGuard(guard) {
  if ((guard.paymentType || "guard") !== "guard") return false;
  return guard.paymentOverride !== "manualAmount";
}

function getGuardResidency(guard, payrollResidency) {
  return guard.residencyOverride || el.guardResidencyYear.value || payrollResidency;
}

function requiresAutomaticRate(guard) {
  return guard.paymentOverride === "auto" && (guard.paymentType || "guard") === "guard";
}

function getGuardRate(residencyYear, dayType, guardIndex, paymentType, performanceDate = dateKey(getGuardPeriod().year, getGuardPeriod().month, 1)) {
  const rates = getGuardRevision(performanceDate)?.guardRates?.facultyResident?.[residencyYear];
  if (!rates || paymentType !== "guard") return 0;
  if (dayType === "special") return rates.special;
  const rateGroup = guardIndex >= 5 ? rates.fifthAndFollowing : rates.normal;
  return rateGroup[dayType] || 0;
}

function getGuardAmount(guard, residencyYear, guardIndex) {
  const hours = safePositive(guard.hours);
  const canUseAutomaticRates = canUseRatesForGuard(guard);
  const paymentType = guard.paymentType || "guard";
  const automaticRate = canUseAutomaticRates && getGuardRevision(guard.date)
    ? getGuardRate(getGuardResidency(guard, residencyYear), guard.dayType, guardIndex, paymentType, guard.date) : 0;
  if (guard.paymentOverride === "manualAmount") {
    return {
      amount: safePositive(toNumber(guard.manualTotalAmount)),
      rate: 0,
      rateLabel: "Manual",
      isFifthRate: false,
      isNormalRate: false,
      isManualOrOrdinary: true
    };
  }

  if (guard.paymentOverride === "manualRate") {
    const rate = safePositive(toNumber(guard.manualHourlyRate));
    return {
      amount: hours * rate,
      rate,
      rateLabel: `${formatCurrency(rate)}/h`,
      isFifthRate: false,
      isNormalRate: false,
      isManualOrOrdinary: true
    };
  }

  if (guard.paymentType === "ordinary") {
    const rate = safePositive(toNumber(guard.ordinaryHourlyRate));
    return {
      amount: hours * rate,
      rate,
      rateLabel: rate > 0 ? `${formatCurrency(rate)}/h` : "Ordinaria",
      isFifthRate: false,
      isNormalRate: false,
      isManualOrOrdinary: true
    };
  }

  if (guard.paymentType === "manual") {
    return {
      amount: safePositive(toNumber(guard.partialManualAmount)),
      rate: 0,
      rateLabel: "Manual",
      isFifthRate: false,
      isNormalRate: false,
      isManualOrOrdinary: true
    };
  }

  return {
    amount: hours * automaticRate,
    rate: automaticRate,
    rateLabel: canUseAutomaticRates
      ? `${formatCurrency(automaticRate)}/h${getGuardRevision(guard.date)?.status === "projection" ? " est." : ""}`
      : "Tarifa manual",
    isFifthRate: paymentType === "guard" && guard.dayType !== "special" && guardIndex >= 5,
    isNormalRate: paymentType === "guard" && guard.dayType !== "special" && guardIndex > 0 && guardIndex < 5,
    isManualOrOrdinary: false
  };
}

function getVacationProrationAmount() {
  if (!el.hasVacation.checked || !el.includeVacationProration.checked) return 0;
  if (el.prorationMode.value === "manual") return safePositive(toNumber(el.manualProration.value));
  const days = safePositive(toNumber(el.vacationDays.value));
  const mean = el.prorationMode.value === "history" ? getSixMonthAverage(el.vacationHistory) : toNumber(el.averageGuardAmount.value);
  // The partial-month divisor is an estimate; preserve original non-rounded calculation.
  return safePositive(mean) * days / getDaysInPayrollMonth();
}

function getITAdjustment(fixed) {
  if (!el.hasIT.checked || toNumber(el.itDays.value) <= 0) return null;
  const days = toNumber(el.itDays.value);
  const fraction = days / getDaysInPayrollMonth();
  const replacedFixed = roundMoney(fixed * fraction);
  const manual = el.itManualTotal.value !== "";
  const average = toNumber(el.itAverage.value);
  const total = manual ? roundMoney(toNumber(el.itManualTotal.value))
    : roundMoney(replacedFixed + average * fraction);
  // Replace, rather than add, the fixed pay corresponding to the IT days.
  return { days, replacedFixed, total, adjustment: roundMoney(total - replacedFixed), manual, average };
}

function renderResults(result) {
  el.netTotal.textContent = formatCurrency(result.net);
  const metrics = [
    ["Fijo mensual", formatCurrency(result.fixed)],
    ["Guardias / turnos cobrados", formatCurrency(result.guards.total)]
  ];
  if (result.vacationProration > 0) metrics.push(["Prorrateo vacaciones", formatCurrency(result.vacationProration), "highlight"]);
  if (result.it) metrics.push(["Ajuste bruto IT", formatCurrency(result.it.adjustment)]);
  if (result.extraPay > 0) metrics.push([getExtraPayMode() === "full" ? "Paga extra íntegra" : "Paga extra", formatCurrency(result.extraPay), "highlight"]);
  if (result.arrears > 0) metrics.push(["Atrasos (manual)", formatCurrency(result.arrears)]);
  metrics.push(
    ["Bruto total", formatCurrency(result.gross), "total"],
    [result.ssDetail ? "Seguridad Social (por bases)" : result.ssManual ? "Seguridad Social (manual)" : `Seguridad Social ${formatPercent(result.socialSecurityRate)}`, `-${formatCurrency(result.socialSecurity)}`],
    [`IRPF ${formatPercent(result.irpfRate)}${result.irpfDetail?.priorYearArrears ? " + atrasos 15%" : ""}`, `-${formatCurrency(result.irpf)}`],
    ["Total deducciones", formatCurrency(result.socialSecurity + result.irpf), "deductions"]
  );
  const details = [
    ["Mes nómina", periodLabel(toNumber(el.year.value), toNumber(el.month.value))],
    ["Mes guardias", periodLabel(getGuardPeriod().year, getGuardPeriod().month)],
    ["Sueldo base", formatCurrency(result.fixedParts.base)],
    ["Formación", formatCurrency(result.fixedParts.training)],
    ["Insularidad", formatCurrency(result.fixedParts.island)],
    ["Guardias/turnos", String(result.guards.count)],
    ["Guardias tramo normal", String(result.guards.normalGuardCount)],
    ["Guardias 5.ª y sig.", String(result.guards.fifthGuardCount)],
    ["Horas laborables", formatHours(result.guards.weekdayHours)],
    ["Horas festivas", formatHours(result.guards.holidayHours)],
    ["Horas especiales", formatHours(result.guards.specialHours)]
  ];
  if (result.guards.partialManualCount > 0) {
    details.push(["Turnos manuales/ordinarios (incluidos)", formatCurrency(result.guards.ordinaryManualAmount)]);
    details.push(["Horas ordinarias/manuales", formatHours(result.guards.ordinaryManualHours)]);
  }
  if (result.ssDetail) {
    details.push(["Base CC estimada / manual", formatCurrency(result.ssDetail.ccBase)]);
    details.push(["Base CP estimada / manual", formatCurrency(result.ssDetail.cpBase)]);
    details.push(["Prorrata extra en base SS", formatCurrency(result.ssDetail.prorata)]);
    details.push(["MEI (incluido)", formatCurrency(result.ssDetail.mei)]);
    if (result.ssDetail.solidarity > 0) details.push(["Solidaridad (incluida)", formatCurrency(result.ssDetail.solidarity)]);
  }
  function renderMetricRows(container, rows) {
    container.innerHTML = "";
    rows.forEach(([label, value, variant]) => {
      const item = document.createElement("div");
      item.className = `metric ${variant || ""}`;
      item.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
      container.append(item);
    });
  }
  renderMetricRows(el.resultsGrid, metrics);
  renderMetricRows(el.resultDetailGrid, details);
  el.summaryText.textContent = buildSummary(result);
  renderPrintSummary(result);
}

function buildSummary(result) {
  const resident = el.residencyYear.value;
  const island = el.island.value;
  const payroll = periodLabel(toNumber(el.year.value), toNumber(el.month.value));
  const guards = periodLabel(getGuardPeriod().year, getGuardPeriod().month);
  const guardCount = result.guards.count - result.guards.partialManualCount;
  const guardText = guardCount === 1 ? "1 guardia" : `${Math.max(0, guardCount)} guardias`;
  const partialText = result.guards.partialManualCount > 0
    ? ` + ${result.guards.partialManualCount} turno${result.guards.partialManualCount === 1 ? " parcial" : "s parciales"}`
    : "";
  const guardResidents = [...new Set(sortedGuards().map(guard => getGuardResidency(guard, resident)))];
  const guardRText = guardResidents.some(r => r !== resident) ? ` · R guardias ${guardResidents.join("/")}` : "";
  const notice = getCalculationNotice();
  const extraText = result.extraPay > 0 ? ` · Extra ${formatCurrency(result.extraPay)} (${getExtraPayLabel()})` : "";
  const arrearsText = result.arrears > 0 ? ` · Atrasos manuales ${formatCurrency(result.arrears)}` : "";
  const vacationText = result.vacationProration > 0 ? ` · Prorrateo vacaciones ${formatCurrency(result.vacationProration)}` : "";
  const itText = result.it ? ` · Ajuste IT ${formatCurrency(result.it.adjustment)}` : "";
  const ssText = ` · SS ${formatCurrency(result.socialSecurity)}${result.ssDetail ? " (base CC " + formatCurrency(result.ssDetail.ccBase) + "; MEI " + formatCurrency(result.ssDetail.mei) + ")" : ""}`;
  const priorText = result.irpfDetail?.priorYearArrears ? " + atrasos de ejercicios anteriores al 15%" : "";
  return `${resident} ${island}${guardRText} · nómina ${payroll} · guardias ${guards} · ${guardText}${partialText}${extraText}${arrearsText}${vacationText}${itText}${ssText} · IRPF ${formatPercent(result.irpfRate)}${priorText} · bruto estimado ${formatCurrency(result.gross)} · neto estimado ${formatCurrency(result.net)}.${notice ? " " + notice + "." : ""}`;
}

function renderPrintSummary(result) {
  const payroll = periodLabel(toNumber(el.year.value), toNumber(el.month.value));
  const guardPeriod = periodLabel(getGuardPeriod().year, getGuardPeriod().month);
  const generatedAt = new Intl.DateTimeFormat("es-ES", { dateStyle: "short", timeStyle: "short" }).format(new Date());
  const profileLabel = getPayrollSalaryTable(el.profile.value).label;
  const resident = el.residencyYear.value;
  const devengos = [
    ["Sueldo base", resident, result.fixedParts.base],
    ["Complemento de formación", resident, result.fixedParts.training],
    ["Plus de insularidad", el.island.value, result.fixedParts.island],
    ["Guardias cobradas", `${result.guards.count - result.guards.partialManualCount} guardias`, result.guards.total - result.guards.ordinaryManualAmount]
  ];
  if (result.guards.partialManualCount > 0) devengos.push(["Turnos manuales/ordinarios", formatHours(result.guards.ordinaryManualHours), result.guards.ordinaryManualAmount]);
  if (result.vacationProration > 0) devengos.push(["Prorrateo vacaciones", el.prorationMode.value === "manual" ? "Manual" : `${formatInputNumber(toNumber(el.vacationDays.value))} días; media 6 meses`, result.vacationProration]);
  if (result.it) devengos.push(["Ajuste bruto IT", `${result.it.days} días; sustituye fijo proporcional`, result.it.adjustment]);
  if (result.extraPay > 0) devengos.push(["Paga extra", getExtraPayLabel(), result.extraPay]);
  if (result.arrears > 0) devengos.push(["Atrasos", "Importe manual", result.arrears]);
  devengos.push(["Total devengado", "Bruto total", result.gross]);

  const ssLabel = result.ssDetail ? "Por bases" : result.ssManual ? "Manual" : formatPercent(result.socialSecurityRate);
  const deductions = result.ssDetail ? [
    ["Contingencias comunes", formatCurrency(result.ssDetail.ccBase) + " × 4,70%", result.ssDetail.cc],
    ["MEI", formatPercent(result.ssDetail.meiRate), result.ssDetail.mei],
    ["Desempleo", formatCurrency(result.ssDetail.cpBase) + " × " + formatPercent(result.ssDetail.unemploymentRate), result.ssDetail.unemployment],
    ["Formación profesional", "0,10%", result.ssDetail.training],
    ...(result.ssDetail.solidarity > 0 ? [["Solidaridad", "Exceso base máxima", result.ssDetail.solidarity]] : []),
    ...(result.ssDetail.adjustments > 0 ? [["Cuotas SS adicionales", "Manual", result.ssDetail.adjustments]] : []),
    ["Total Seguridad Social", "Incluye las cuotas anteriores", result.socialSecurity]
  ] : [["Seguridad Social", ssLabel, result.socialSecurity]];
  if (result.irpfDetail) {
    deductions.push(["IRPF ordinario", formatCurrency(result.irpfDetail.ordinaryBase) + " × " + formatPercent(result.irpfRate), result.irpfDetail.ordinary]);
    if (result.irpfDetail.priorYearArrears > 0) deductions.push(["IRPF atrasos anteriores", "15%", result.irpfDetail.prior]);
  } else deductions.push(["IRPF", formatPercent(result.irpfRate), result.irpf]);
  el.printSummary.innerHTML = `
    <div class="print-header">
      <img class="print-logo" src="assets/favicon.svg" alt="">
      <div>
        <h1>Resumen estimativo de nómina</h1>
        <p>Residentes IB-Salut ${el.year.value}</p>
      </div>
      <div class="print-meta">
        <span>${generatedAt}</span>
        <strong>Documento no oficial</strong>
        ${uses2027Projection() ? "<span>Estimación 2027 provisional</span>" : ""}
      </div>
    </div>

    <h2>Datos del cálculo</h2>
    <table class="print-data">
      <tbody>
        <tr><th>Mes de nómina</th><td>${payroll}</td><th>Guardias cobradas</th><td>${guardPeriod}</td></tr>
        <tr><th>Año residencia</th><td>${resident}</td><th>Perfil</th><td>${profileLabel}</td></tr>
        ${sortedGuards().some(guard => getGuardResidency(guard, resident) !== resident)
          ? `<tr><th>R guardias</th><td colspan="3">${[...new Set(sortedGuards().map(guard => getGuardResidency(guard, resident)))].join(" / ")}</td></tr>` : ""}
        <tr><th>Isla</th><td>${el.island.value}</td><th>Ámbito</th><td>${scopeLabels[el.scope.value]}</td></tr>
        <tr><th>IRPF</th><td>${formatPercent(result.irpfRate)}</td><th>Seguridad Social</th><td>${ssLabel}</td></tr>
      </tbody>
    </table>

    <h2>Devengos</h2>
    <table class="print-money">
      <thead><tr><th>Concepto</th><th>Detalle</th><th>Importe</th></tr></thead>
      <tbody>
        ${devengos.map(([concept, detail, amount]) => `<tr class="${concept === "Total devengado" ? "print-total" : ""}"><td>${concept}</td><td>${detail}</td><td>${formatCurrency(amount)}</td></tr>`).join("")}
      </tbody>
    </table>

    <p class="print-guard-info"><strong>Guardias:</strong> ${result.guards.count} guardias/turnos · Tramo normal: ${result.guards.normalGuardCount} · 5.ª y siguientes: ${result.guards.fifthGuardCount}<br>Horas laborables: ${formatHours(result.guards.weekdayHours)} · Festivas: ${formatHours(result.guards.holidayHours)} · Especiales: ${formatHours(result.guards.specialHours)}</p>
    <h2>Deducciones</h2>
    <table class="print-money">
      <thead><tr><th>Concepto</th><th>Base o porcentaje</th><th>Importe</th></tr></thead>
      <tbody>
        ${deductions.map(([concept, detail, amount]) => `<tr class="${concept === "Total Seguridad Social" ? "print-subtotal" : ""}"><td>${concept}</td><td>${detail}</td><td>${formatCurrency(amount)}</td></tr>`).join("")}
        <tr class="print-total"><td>Total deducciones</td><td></td><td>${formatCurrency(result.socialSecurity + result.irpf)}</td></tr>
      </tbody>
    </table>

    <div class="print-net">
      <span>Neto estimado / líquido estimado a percibir</span>
      <strong>${formatCurrency(result.net)}</strong>
    </div>
    ${getCalculationNotice() ? `<p class="print-criteria">${getCalculationNotice()}</p>` : ""}
    <footer class="print-footer">
      <p>GuiYo (estimación orientativa, no vinculante)</p>
      <p>Documento orientativo y no vinculante. No sustituye la nómina oficial ni tiene validez administrativa.</p>
    </footer>
  `;
}

async function copySummary() {
  const text = el.summaryText.textContent.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showWarning("Resumen copiado.", false);
  } catch {
    showWarning("No se pudo copiar automáticamente.", true);
  }
}

function validateInputs() {
  const mode = getSSMode();
  const vacationActive = el.hasVacation.checked && el.includeVacationProration.checked;
  const vacationEstimated = vacationActive && ["estimate", "history"].includes(el.prorationMode.value);
  const numericFields = [
    [el.irpf, "IRPF"],
    [el.usualGuards, "Guardias habituales"],
    ...(vacationActive && el.prorationMode.value === "manual" ? [[el.manualProration, "Prorrateo manual"]] : []),
    ...(vacationEstimated ? [[el.vacationDays, "Días vacaciones"]] : []),
    ...(vacationEstimated && el.prorationMode.value === "estimate" ? [[el.averageGuardAmount, "Media guardias"]] : []),
    ...(mode === "percent" ? [[el.socialSecurity, "Seguridad Social"]] : [])
  ];

  for (const [field, label] of numericFields) {
    if (toNumber(field.value) < 0) return { ok: false, message: `${label}: no puede ser negativo.` };
  }

  const days = getDaysInPayrollMonth();
  const vacationDays = vacationActive ? toNumber(el.vacationDays.value) : 0;
  const itDays = el.hasIT.checked ? toNumber(el.itDays.value) : 0;
  if (![vacationDays, itDays].every(n => Number.isInteger(n) && n >= 0 && n <= days) || vacationDays + itDays > days) {
    return { ok: false, message: "Días de vacaciones e IT: no pueden superar los días del mes." };
  }
  if (vacationEstimated && vacationDays > 0 && (el.prorationMode.value === "history"
    ? getSixMonthAverage(el.vacationHistory) === null : el.averageGuardAmount.value === "")) {
    return { ok: false, message: "Introduce la media de guardias o los seis importes anteriores (0 si procede)." };
  }
  if (itDays > 0 && vacationActive && el.prorationMode.value === "manual" && toNumber(el.manualProration.value) > 0 && vacationDays === 0) {
    return { ok: false, message: "Indica días de vacaciones si también hay IT; no dupliques días." };
  }
  if (el.hasIT.checked && itDays > 0 && el.itManualTotal.value === "" && el.itAverage.value === "") {
    return { ok: false, message: "Introduce media de guardias previa a la IT o el bruto conjunto manual." };
  }
  if (mode === "amount" && el.ssAmount.value === "") {
    return { ok: false, message: "Introduce la cuota total de Seguridad Social." };
  }
  if (mode === "percent" && (el.socialSecurity.value === "" || toNumber(el.socialSecurity.value) > 20)) {
    return { ok: false, message: "Seguridad Social: porcentaje entre 0 y 20." };
  }
  if (toNumber(el.priorYearArrears.value) > toNumber(el.arrears.value)) {
    return { ok: false, message: "Los atrasos de ejercicios anteriores no pueden superar los atrasos totales." };
  }
  // Optional monetary fields: blank means use the documented reference.
  const optional = [
    [el.arrears, "Atrasos", 0, Infinity],
    [el.priorYearArrears, "Atrasos anteriores", 0, Infinity],
    [el.irpfBase, "Base IRPF", 0, Infinity],
    ...(mode === "amount" ? [[el.ssAmount, "Cuota SS", 0, Infinity]] : []),
    ...(mode === "bases" ? [
      [el.ssExtraProrata, "Prorrata cotización", 0, Infinity],
      [el.ssBaseCC, "Base CC", 0, getSSRules()?.maxBase || Infinity],
      [el.ssBaseCP, "Base CP", 0, getSSRules()?.maxBase || Infinity],
      [el.ssUncapped, "Base sin tope", 0, Infinity],
      [el.ssAdjustments, "Cuotas adicionales", 0, Infinity]
    ] : []),
    ...(el.hasIT.checked ? [[el.itAverage, "Media IT", 0, Infinity], [el.itManualTotal, "Bruto IT manual", 0, Infinity]] : []),
    ...(uses2027Projection() ? [[el.projectionIncrease, "Subida simulada", 0, 4.5]] : []),
    ...(el.year.value === "2027" ? [[el.projectedBase, "Sueldo base", 0.01, Infinity], [el.projectedIsland, "Insularidad", 0, Infinity]] : []),
    ...(el.includeExtra.checked ? [[el.extraFraction, "Devengo extra", 0, 100], [el.extraManualAmount, "Extra manual", 0, Infinity]] : [])
  ];
  for (const [field, label, min, max] of optional) {
    if (field.value === "") continue;
    const value = Number(String(field.value).replace(",", "."));
    if (!Number.isFinite(value) || value < min || value > max) {
      return { ok: false, message: `${label}: importe o porcentaje no válido.` };
    }
  }

  for (const guard of state.guards.values()) {
    if (toNumber(guard.hours) < 0) return { ok: false, message: "Las horas no pueden ser negativas." };
    if (usesNewGuardWorkingTime(guard.date)) {
      const amountOnly = guard.paymentOverride === "manualAmount" ||
        (guard.paymentOverride === "auto" && guard.paymentType === "manual");
      if (!Number.isFinite(Number(guard.hours)) || (!amountOnly && toNumber(guard.hours) <= 0)) {
        return { ok: false, message: "Desde septiembre de 2027 introduce las horas reales de cada guardia o su importe manual." };
      }
      if (isDec31(guard.date) && !guard.dec31Mode) return { ok: false, message: "31/12: confirma tipo de guardia e importe u horas." };
      if (guard.precedingOrdinaryHours !== "" && guard.precedingOrdinaryHours != null &&
          (!Number.isFinite(Number(guard.precedingOrdinaryHours)) || Number(guard.precedingOrdinaryHours) < 0 || Number(guard.precedingOrdinaryHours) > 24)) {
        return { ok: false, message: "Jornada ordinaria previa: introduce horas entre 0 y 24." };
      }
      if (amountOnly && (guard.paymentOverride === "manualAmount" ? guard.manualTotalAmount : guard.partialManualAmount) === "") {
        return { ok: false, message: "Introduce el importe manual del turno." };
      }
      if ((guard.paymentOverride === "manualRate" && guard.manualHourlyRate === "") ||
          (guard.paymentOverride === "auto" && guard.paymentType === "ordinary" && guard.ordinaryHourlyRate === "")) {
        return { ok: false, message: "Introduce el precio/hora manual del turno." };
      }
    }
    const moneyFields = ["manualHourlyRate", "manualTotalAmount", "ordinaryHourlyRate", "partialManualAmount"];
    for (const field of moneyFields) {
      if (toNumber(guard[field]) < 0) return { ok: false, message: "Los importes no pueden ser negativos." };
    }
  }

  if (el.irpf.value === "" || toNumber(el.irpf.value) > 60) return { ok: false, message: "IRPF: introduce un porcentaje entre 0 y 60." };
  return { ok: true };
}

function getSoftWarning() {
  const guardPeriod = getGuardPeriod();
  if (guardPeriod.year === 2025 && !el.use2026RatesForPastGuards.checked) {
    return "Tarifas 2025 no cargadas. Usa importes manuales o confirma tarifas 2026.";
  }
  for (const guard of state.guards.values()) {
    if (isDec31(guard.date) && !guard.dec31Mode) return "31/12: confirma horas y tarifa.";
    if (guard.paymentOverride === "auto" && guard.paymentType === "ordinary" && !toNumber(guard.ordinaryHourlyRate)) {
      return "Introduce precio/hora ordinaria.";
    }
    if (guard.paymentOverride === "auto" && guard.paymentType === "manual" && !toNumber(guard.partialManualAmount)) {
      return "Introduce importe del turno.";
    }
  }
  return "";
}

function canUseRatesForGuard(guard) {
  return Boolean(getGuardRevision(guard.date)) || guard.paymentOverride !== "auto";
}

function usesNewGuardWorkingTime(key) {
  return key >= guardWorkingTimeRules.effectiveFrom;
}

function isNewGuardPeriod() {
  const period = getGuardPeriod();
  return usesNewGuardWorkingTime(dateKey(period.year, period.month, 1));
}

function getWorkingGuardHours(guards) {
  // Distinct from ordinal pay tier; includes manually priced hours explicitly
  // classified as guardia, excludes ordinary and unclassified manual turns.
  return guards.filter(guard => usesNewGuardWorkingTime(guard.date) &&
    (guard.paymentType || "guard") === "guard").reduce((sum, guard) => sum + safePositive(toNumber(guard.hours)), 0);
}

function getIndividualWorkingTimeWarnings(guard) {
  if (!usesNewGuardWorkingTime(guard.date) || (guard.paymentType || "guard") !== "guard") return [];
  const {maxContinuousHours} = guardWorkingTimeRules;
  const hours = safePositive(toNumber(guard.hours));
  const preceding = guard.precedingOrdinaryHours;
  const messages = [];
  if (!hours) messages.push("Horas reales pendientes.");
  if (hours > maxContinuousHours) messages.push("Guardia superior a 17 h. Revisa jornada; se conserva el importe real.");
  else if (hours && preceding !== "" && preceding != null && Number.isFinite(Number(preceding)) &&
      hours + Number(preceding) > maxContinuousHours) messages.push("Jornada previa + guardia supera 17 h. Revisa horario.");
  return messages;
}

function getWorkingTimeWarnings(guards) {
  const applicable = guards.filter(guard => usesNewGuardWorkingTime(guard.date) && (guard.paymentType || "guard") === "guard");
  const total = getWorkingGuardHours(applicable);
  const {maxContinuousHours, monthlyGeneralHours, maxVoluntaryEquivalentHours} = guardWorkingTimeRules;
  const warnings = [];
  if (applicable.some(guard => guard.hours > maxContinuousHours)) warnings.push("turno >17 h");
  if (applicable.some(guard => guard.hours <= maxContinuousHours && guard.precedingOrdinaryHours !== "" &&
      guard.precedingOrdinaryHours != null && Number(guard.hours) + Number(guard.precedingOrdinaryHours) > maxContinuousHours)) warnings.push("jornada previa + guardia >17 h");
  if (applicable.some(guard => !guard.hours)) warnings.push("horas de guardia sin informar");
  if (total > maxVoluntaryEquivalentHours) warnings.push("excede 119 h equivalentes de siete módulos");
  else if (total > monthlyGeneralHours) warnings.push("excede 68 h; requiere condiciones de ampliación");
  return warnings;
}

function updateGuardWorkingTimeNotice(guards) {
  const active = isNewGuardPeriod();
  el.guardWorkingTimeNotice.classList.toggle("hidden", !active);
  if (!active) return;
  const total = getWorkingGuardHours(guards);
  const warnings = getWorkingTimeWarnings(guards);
  el.guardWorkingTimeTotal.textContent = `${formatHours(total)} de guardia declaradas · referencia general 68 h/mes` +
    (warnings.length ? " · Revisar: " + warnings.join("; ") : "");
}

function defaultHoursForGuard(key, scope) {
  // No local duty schedule confirmed for the new rules. A blank value forces
  // real hours (or a total manual override), not an arbitrary 10/17 h assumption.
  if (usesNewGuardWorkingTime(key)) return 0;
  if (scope === "manual") return 17;
  const type = classifyDate(key);
  if (type === "special" || type === "holiday") return 24;
  const day = parseDateKey(key).getDay();
  if (scope === "primary") return day >= 1 && day <= 4 ? 14.5 : 17;
  return 17;
}

function classifyDate(key) {
  if (specialDays[key]) return "special";
  return getCalendarBaseDayType(key);
}

function getCalendarBaseDayType(key) {
  if (publicHolidays[key]) return "holiday";
  const date = parseDateKey(key);
  const weekday = date.getDay();
  if (weekday === 0 || weekday === 6) return "holiday";
  return "weekday";
}

function getCalendarVisualType(key) {
  if (specialDays[key]) return "special-day";
  const date = parseDateKey(key);
  const weekday = date.getDay();
  if (publicHolidays[key] && weekday !== 0 && weekday !== 6) return "official-holiday";
  if (weekday === 6) return "saturday";
  if (weekday === 0) return "sunday";
  return "workday";
}

function getCalendarAccessibleType(key) {
  if (specialDays[key]) return `Día especial: ${specialDays[key]}`;
  const date = parseDateKey(key);
  const weekday = date.getDay();
  if (publicHolidays[key] && weekday !== 0 && weekday !== 6) return `Festivo oficial: ${publicHolidays[key]}`;
  if (weekday === 6) return publicHolidays[key] ? `Sábado y festivo oficial: ${publicHolidays[key]}` : "Sábado";
  if (weekday === 0) return publicHolidays[key] ? `Domingo y festivo oficial: ${publicHolidays[key]}` : "Domingo";
  return "Laborable";
}

function calculateScheduleHours(start, end) {
  if (!start || !end) return null;
  const startMinutes = timeToMinutes(start);
  let endMinutes = timeToMinutes(end);
  if (endMinutes < startMinutes) endMinutes += 24 * 60;
  return Math.round(((endMinutes - startMinutes) / 60) * 100) / 100;
}

function timeToMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function updateCalendarHint() {
  const text = isNewGuardPeriod() ? "Introduce horas reales" : el.scope.value === "primary" ? "CS: 14,5 h L-J; 17 h V" : el.scope.value === "hospital" ? "Hospital: 17 h laborable" : "Manual editable";
  el.recalculateHoursBtn.disabled = isNewGuardPeriod();
  const notice = getGuardPeriod().year === 2027 ? " · Tarifas y especiales provisionales; festivos locales editables." : "";
  el.calendarHint.textContent = text + notice;
}

function updateMonthLabels() {
  const payrollYear = toNumber(el.year.value);
  const payrollMonth = toNumber(el.month.value);
  const guardPeriod = getGuardPeriod();
  const payrollText = periodLabel(payrollYear, payrollMonth);
  const guardText = periodLabel(guardPeriod.year, guardPeriod.month);
  el.payrollMonthLabel.textContent = payrollText;
  el.paidGuardsLabel.textContent = guardText;
  el.guardPayrollLabel.textContent = payrollText;
  el.guardPaidLabel.textContent = guardText;
  el.use2026RatesWrap.classList.toggle("hidden", guardPeriod.year !== 2025);
  if (guardPeriod.year !== 2025) el.use2026RatesForPastGuards.checked = false;
}

function getGuardPeriod() {
  return {
    year: toNumber(el.guardYear.value),
    month: toNumber(el.guardMonth.value)
  };
}

function previousMonth(year, month) {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}

function periodLabel(year, month) {
  return `${monthNames[month - 1]} ${year}`;
}

function setStep(step) {
  state.currentStep = step;
  el.stepPanels.forEach((panel) => {
    const active = panel.dataset.step === step;
    panel.classList.toggle("active", active);
    if (active) {
      const body = panel.querySelector(".step-body");
      if (body) body.scrollTop = 0;
    }
  });
  document.querySelectorAll(".step-tab").forEach((tab) => {
    const active = tab.dataset.goStep === step;
    tab.classList.toggle("active", active);
    if (active) tab.setAttribute("aria-current", "step"); else tab.removeAttribute("aria-current");
  });
}

function sortedGuards() {
  return [...state.guards.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function getSuggestedIrpf() {
  const key = Math.min(toNumber(el.children.value), 3);
  return irpfSuggestions[key];
}

function showWarning(message, isError) {
  el.warning.textContent = message;
  el.warning.classList.toggle("error", Boolean(isError));
  el.warning.classList.remove("hidden");
}

function hideWarning() {
  el.warning.classList.add("hidden");
  el.warning.classList.remove("error");
}

function dateKey(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isDec31(key) {
  return key.endsWith("-12-31");
}

function formatDateShort(key) {
  const date = parseDateKey(key);
  return new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short" }).format(date);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(value || 0);
}

function formatHours(value) {
  return `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value || 0)} h`;
}

function formatPercent(value) {
  return `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(value || 0)}%`;
}

function formatInputNumber(value) {
  return String(value || 0);
}

function toNumber(value) {
  const number = Number.parseFloat(String(value).replace(",", "."));
  return Number.isFinite(number) ? number : 0;
}

function safePositive(value) {
  return Math.max(0, value || 0);
}

init();
