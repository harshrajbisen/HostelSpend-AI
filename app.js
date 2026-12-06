const PERSONAL_API_KEY = ""; // Paste your Gemini API key here

(() => {
  'use strict';

  const LOCAL_API_KEY_STORAGE_KEY = 'hostelspend_api_key';
  const UPI_ID_STORAGE_KEY = 'hostelspend_upi_id';
  const USER_NAME_STORAGE_KEY = 'hostelspend_user_name';

  const MODEL_FALLBACK_ORDER = [
    'gemini-3.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite'
  ];

  const SAMPLE_UDHAAR_CHAT = [
    '[11:12 PM] Harsh: Boys Domino\'s bill 1200 ka maine pay kar diya hai (4 log - main, Aman, Rohit, Kabir)',
    '[11:15 PM] Aman: Bhai maine 240 ki Coke aur Garlic Bread mangwayi thi sabke liye, toh adjust kar lena',
    '[11:18 PM] Rohit: Main toh sirf pizza khaya tha, upar se 150 abhi GPay kar diya Harsh ko',
    '[11:21 PM] Kabir: Bhai mera wallet room pe reh gaya tha, 120 wala hostel gate auto bhi Harsh ne diya tha mere aur Rohit ke liye',
    '[11:25 PM] Harsh: Sab clear likh diya hai, ab hisaab bhejo kal subah tak!'
  ].join('\n');

  const SAMPLE_EXPENSES = [
    'Mon: Morning Chai 20, Mess skip -> Zomato Biryani 280, Auto to lab 60, Evening Samosa & Chai 45',
    'Tue: Maggi 35, Cold Coffee 70, Rapido 95, Printouts & spiral binding 80, Late night Swiggy Momos 190',
    'Wed: Chai x2 40, Canteen Masala Dosa 85, Metro + Auto 110, Blinkit Chips & Coke 140',
    'Thu: Bread Omelette 50, Zomato Pizza split 320, Uber share 130, Iced Tea 60',
    'Fri: Tapri Chai 30, Sutta/Gum/Mint 40, Biryani Party contri 350, Auto back to hostel 90',
    'Sat: Brunch Cafe 290, Movie snacks & Popcorn 260, Cab back 180, Midnight Maggi 40',
    'Sun: Chai & Bun Maska 55, Laundry & Detergent 160, Swiggy Burger + Fries 245, Cold Drink 45'
  ].join('\n');

  const LOADING_MESSAGES = [
    'Scanning expenses...',
    'Detecting money leaks...',
    'Calculating survival days...'
  ];

  const CATEGORY_ORDER = [
    'Food & Delivery',
    'Travel',
    'Chai & Snacks',
    'Other'
  ];

  const CATEGORY_COLORS = {
    'Food & Delivery': '#22d3ee',
    'Travel': '#a855f7',
    'Chai & Snacks': '#f59e0b',
    'Other': '#10b981'
  };

  // DOM Elements — Mode Tabs
  const tabBurnRateBtn = document.getElementById('tabBurnRateBtn');
  const tabUdhaarBtn = document.getElementById('tabUdhaarBtn');
  const burnRateTabPanel = document.getElementById('burnRateTabPanel');
  const udhaarSplitterTabPanel = document.getElementById('udhaarSplitterTabPanel');

  // DOM Elements — Navbar
  const engineReadyBadge = document.getElementById('engineReadyBadge');
  const topApiKeyWrap = document.getElementById('topApiKeyWrap');
  const topApiKeyInput = document.getElementById('topApiKeyInput');
  const toggleTopApiKeyBtn = document.getElementById('toggleTopApiKeyBtn');
  const topEyeOpen = document.getElementById('topEyeOpen');
  const topEyeClosed = document.getElementById('topEyeClosed');
  const loadSampleBtn = document.getElementById('loadSampleBtn');

  // DOM Elements — Input Section
  const fileUploadBtn = document.getElementById('fileUploadBtn');
  const fileUploadInput = document.getElementById('fileUploadInput');
  const imageUploadBtn = document.getElementById('imageUploadBtn');
  const imageUploadInput = document.getElementById('imageUploadInput');
  const imagePreviewBox = document.getElementById('imagePreviewBox');
  const imagePreviewImg = document.getElementById('imagePreviewImg');
  const imagePreviewName = document.getElementById('imagePreviewName');
  const removeImageBtn = document.getElementById('removeImageBtn');
  const expensesInput = document.getElementById('expensesInput');
  const fileStatusText = document.getElementById('fileStatusText');
  const clearInputBtn = document.getElementById('clearInputBtn');
  const budgetInput = document.getElementById('budgetInput');
  const goalInput = document.getElementById('goalInput');
  const analyzeBtn = document.getElementById('analyzeBtn');

  const errorBanner = document.getElementById('errorBanner');
  const errorMessage = document.getElementById('errorMessage');

  // DOM Elements — States & KPIs
  const emptyState = document.getElementById('emptyState');
  const loadingState = document.getElementById('loadingState');
  const loadingStatusText = document.getElementById('loadingStatusText');
  const dashboardContent = document.getElementById('dashboardContent');

  const kpiTotalSpent = document.getElementById('kpiTotalSpent');
  const kpiTopLeak = document.getElementById('kpiTopLeak');
  const kpiSpendStatusPill = document.getElementById('kpiSpendStatusPill');
  const kpiPredictedMonthly = document.getElementById('kpiPredictedMonthly');
  const kpiBudgetDelta = document.getElementById('kpiBudgetDelta');
  const kpiBudgetStatusPill = document.getElementById('kpiBudgetStatusPill');
  const daysBrokeCard = document.getElementById('daysBrokeCard');
  const kpiDaysUntilBroke = document.getElementById('kpiDaysUntilBroke');
  const kpiSurvivalBadge = document.getElementById('kpiSurvivalBadge');
  const kpiRunwayStatusPill = document.getElementById('kpiRunwayStatusPill');

  // DOM Elements — Verdicts, Chart & Action Plan
  const financialGradePill = document.getElementById('financialGradePill');
  const roastVerdictText = document.getElementById('roastVerdictText');
  const voiceRoastBtn = document.getElementById('voiceRoastBtn');
  const voiceBtnLabel = document.getElementById('voiceBtnLabel');
  const voiceWave = document.getElementById('voiceWave');
  const goalTagPill = document.getElementById('goalTagPill');
  const goalVerdictText = document.getElementById('goalVerdictText');
  const actionPlanList = document.getElementById('actionPlanList');
  const actionProgress = document.getElementById('actionProgress');
  const chartToggleBtns = document.querySelectorAll('.toggle-pill');
  const chartCanvas = document.getElementById('categoryChart');

  // DOM Elements — Midnight Impulse Blocker
  const impulseItemInput = document.getElementById('impulseItemInput');
  const impulsePriceInput = document.getElementById('impulsePriceInput');
  const judgeImpulseBtn = document.getElementById('judgeImpulseBtn');
  const impulseVerdictBox = document.getElementById('impulseVerdictBox');
  const impulseStampBadge = document.getElementById('impulseStampBadge');
  const impulseCostText = document.getElementById('impulseCostText');
  const impulseWarningText = document.getElementById('impulseWarningText');
  const impulseAltText = document.getElementById('impulseAltText');

  // DOM Elements — Simulator
  const foodCutSlider = document.getElementById('foodCutSlider');
  const travelCutSlider = document.getElementById('travelCutSlider');
  const foodCutValue = document.getElementById('foodCutValue');
  const travelCutValue = document.getElementById('travelCutValue');
  const simNewMonthlySpend = document.getElementById('simNewMonthlySpend');
  const simMonthlySavings = document.getElementById('simMonthlySavings');
  const simNewDaysUntilBroke = document.getElementById('simNewDaysUntilBroke');
  const simComparisonBadge = document.getElementById('simComparisonBadge');

  // DOM Elements — Receipt & Toast
  const receiptGradeBadge = document.getElementById('receiptGradeBadge');
  const receiptLoggedSpend = document.getElementById('receiptLoggedSpend');
  const receiptPredictedBurn = document.getElementById('receiptPredictedBurn');
  const receiptSurvivalDays = document.getElementById('receiptSurvivalDays');
  const receiptTopLeak = document.getElementById('receiptTopLeak');
  const receiptSavageStamp = document.getElementById('receiptSavageStamp');
  const copyRoastBtn = document.getElementById('copyRoastBtn');
  const toastNotification = document.getElementById('toastNotification');
  const toastMessage = document.getElementById('toastMessage');

  // DOM Elements — Udhaar Splitter
  const udhaarUpiIdInput = document.getElementById('udhaarUpiIdInput');
  const udhaarUserNameInput = document.getElementById('udhaarUserNameInput');
  const udhaarChatInput = document.getElementById('udhaarChatInput');
  const udhaarChatStatus = document.getElementById('udhaarChatStatus');
  const loadSampleChatBtn = document.getElementById('loadSampleChatBtn');
  const clearUdhaarChatBtn = document.getElementById('clearUdhaarChatBtn');
  const calculateSplitBtn = document.getElementById('calculateSplitBtn');
  const udhaarErrorBanner = document.getElementById('udhaarErrorBanner');
  const udhaarErrorMessage = document.getElementById('udhaarErrorMessage');
  const udhaarEmptyState = document.getElementById('udhaarEmptyState');
  const udhaarLoadingState = document.getElementById('udhaarLoadingState');
  const udhaarLoadingStatusText = document.getElementById('udhaarLoadingStatusText');
  const udhaarResultsContent = document.getElementById('udhaarResultsContent');
  const udhaarSummaryText = document.getElementById('udhaarSummaryText');
  const udhaarTotalPool = document.getElementById('udhaarTotalPool');
  const settlementGrid = document.getElementById('settlementGrid');

  let loadingTimer = null;
  let udhaarLoadingTimer = null;
  let toastTimer = null;
  let chartInstance = null;
  let currentChartType = 'doughnut';
  let lastBreakdown = null;
  let lastSimulationContext = null;
  let lastShareSummaryText = '';
  let lastUdhaarResult = null;
  let uploadedImage = null;
  let isSpeakingRoast = false;
  const aiResponseCache = new Map();

  // Helpers
  function formatINR(value) {
    const num = Math.round(Number(value) || 0);
    return '₹' + num.toLocaleString('en-IN');
  }

  function formatDaysLabel(days) {
    if (days >= 999) return '999+ days';
    return `${days} ${days === 1 ? 'day' : 'days'}`;
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorBanner.classList.remove('hidden');
  }

  function hideError() {
    errorBanner.classList.add('hidden');
    errorMessage.textContent = '';
  }

  function showToast(msg) {
    toastMessage.textContent = msg;
    toastNotification.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.add('hidden');
    }, 2400);
  }

  function setViewState(state) {
    emptyState.classList.toggle('hidden', state !== 'empty');
    loadingState.classList.toggle('hidden', state !== 'loading');
    dashboardContent.classList.toggle('hidden', state !== 'dashboard');
  }

  function setStatusPill(element, variantClass, text) {
    element.classList.remove('pill-neutral', 'pill-safe', 'pill-warning', 'pill-critical');
    element.classList.add(variantClass);
    element.textContent = text;
  }

  function startLoadingAnimation() {
    let idx = 0;
    loadingStatusText.textContent = LOADING_MESSAGES[0];
    clearInterval(loadingTimer);
    loadingTimer = setInterval(() => {
      idx = (idx + 1) % LOADING_MESSAGES.length;
      loadingStatusText.textContent = LOADING_MESSAGES[idx];
    }, 1150);
  }

  function stopLoadingAnimation() {
    clearInterval(loadingTimer);
    loadingTimer = null;
  }

  function updateInputLineCount() {
    const text = expensesInput.value.trim();
    if (!text) {
      fileStatusText.textContent = 'Ready for input';
      return;
    }
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
    fileStatusText.textContent = `${lines} ${lines === 1 ? 'line' : 'lines'} loaded`;
  }

  // Load Sample Data
  loadSampleBtn.addEventListener('click', () => {
    hideError();
    expensesInput.value = SAMPLE_EXPENSES;
    budgetInput.value = '6000';
    fileStatusText.textContent = '7 days of sample hostel expenses loaded';
  });

  // Clear Input
  clearInputBtn.addEventListener('click', () => {
    expensesInput.value = '';
    fileStatusText.textContent = 'Ready for input';
    hideError();
  });

  expensesInput.addEventListener('input', () => {
    updateInputLineCount();
    hideError();
  });

  // File Upload (.csv or .txt)
  fileUploadBtn.addEventListener('click', () => {
    fileUploadInput.click();
  });

  fileUploadInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validExtension = /\.(csv|txt)$/i.test(file.name);
    if (!validExtension) {
      showError('Please select a valid .csv or .txt file.');
      fileUploadInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = typeof e.target?.result === 'string' ? e.target.result : '';
      expensesInput.value = content.trim();
      fileStatusText.textContent = `Loaded file: ${file.name}`;
      hideError();
    };
    reader.onerror = () => {
      showError('Could not read the selected file. Please try again.');
    };
    reader.readAsText(file);
    fileUploadInput.value = '';
  });

  // Receipt / UPI Screenshot Upload (.png, .jpg, .jpeg)
  function clearUploadedImage() {
    uploadedImage = null;
    imagePreviewImg.removeAttribute('src');
    imagePreviewName.textContent = '';
    imagePreviewBox.classList.add('hidden');
    imageUploadInput.value = '';
  }

  imageUploadBtn.addEventListener('click', () => {
    imageUploadInput.click();
  });

  removeImageBtn.addEventListener('click', () => {
    clearUploadedImage();
  });

  imageUploadInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validImage = /\.(png|jpe?g)$/i.test(file.name) ||
      file.type === 'image/png' ||
      file.type === 'image/jpeg';

    if (!validImage) {
      showError('Please upload a valid .png, .jpg, or .jpeg image.');
      imageUploadInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = typeof e.target?.result === 'string' ? e.target.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (!dataUrl || commaIdx === -1) {
        showError('Could not process the selected image. Please try another file.');
        return;
      }

      const base64Data = dataUrl.slice(commaIdx + 1);
      const mimeType = file.type === 'image/png' || /\.png$/i.test(file.name)
        ? 'image/png'
        : 'image/jpeg';

      uploadedImage = {
        mimeType,
        data: base64Data,
        name: file.name
      };

      imagePreviewImg.src = dataUrl;
      imagePreviewName.textContent = file.name;
      imagePreviewBox.classList.remove('hidden');
      hideError();
    };
    reader.onerror = () => {
      showError('Could not read the selected image. Please try again.');
    };
    reader.readAsDataURL(file);
    imageUploadInput.value = '';
  });

  // Chart Type Toggle (Donut / Bar)
  chartToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextType = btn.dataset.chartType;
      if (!nextType || nextType === currentChartType) return;
      currentChartType = nextType;
      chartToggleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (lastBreakdown) {
        renderCategoryChart(lastBreakdown);
      }
    });
  });

  // Gemini API Request & JSON Parsing
  function buildPrompt(expensesText, monthlyBudget, hasImage, savingsGoal) {
    const lines = [
      'You are HostelSpend AI, a brutally honest senior hostel student and financial analyst.',
      hasImage
        ? 'Analyze ALL expenses extracted from the attached receipt / UPI screenshot image AND any messy daily expense log below, along with the student\'s monthly pocket money budget in INR (₹).'
        : 'Analyze the messy daily expense log below along with the student\'s monthly pocket money budget in INR (₹).',
      '',
      `Monthly Budget (INR): ${monthlyBudget}`,
      `Savings Goal: ${savingsGoal ? savingsGoal : '(None specified)'}`,
      'Expense Log:',
      '"""',
      expensesText || '(No text log provided — extract all line items and transactions directly from the attached receipt/UPI screenshot image.)',
      '"""',
      '',
      'Rules:'
    ];

    if (hasImage) {
      lines.push('0. Extract every visible transaction, item, or payment amount in INR from the attached receipt or UPI screenshot and include them alongside any text log expenses without double-counting.');
    }

    lines.push(
      '1. Sum all expenses accurately into "totalSpent".',
      '2. Estimate "predictedMonthlySpend" for a 30-day month based on the daily burn rate observed in the expenses.',
      '3. Calculate "daysUntilBroke" as floor(monthlyBudget / dailyBurnRate). If dailyBurnRate is 0, use 999.',
      '4. Categorize every expense into EXACTLY these 4 keys inside "categoryBreakdown": "Food & Delivery", "Travel", "Chai & Snacks", "Other". Ensure the 4 numbers sum close to totalSpent.',
      '5. Set "topLeakCategory" to the highest-spending category name.',
      '6. Write "roastVerdict" as a funny, strict hostel senior style Hinglish roast (2-3 punchy sentences calling out their exact spending habits).',
      '7. Write "actionPlan" as an array of exactly 3 short, specific, actionable survival tips tailored to their actual expenses.',
      '8. Set "financialGrade" to a witty letter grade + title (e.g., "F - Zomato Sponsor", "D - Chai Addict", "C - Canteen Regular", "B - Mess Survivor", "A - Budgeting Pro").',
      '9. Set "goalVerdict": if a Savings Goal was provided above, calculate the exact daily budget limit (in ₹/day) needed to afford that goal within its timeline based on their monthly budget and current spending leaks, and explain what to cut; if no goal was specified, provide a concrete 30-day smart saving challenge tailored to their top leak.',
      '10. Return ONLY a valid raw JSON object (no markdown fences, no commentary, no extra keys) matching this exact structure:',
      '{',
      '  "totalSpent": number,',
      '  "predictedMonthlySpend": number,',
      '  "daysUntilBroke": number,',
      '  "topLeakCategory": "string",',
      '  "categoryBreakdown": { "Food & Delivery": number, "Travel": number, "Chai & Snacks": number, "Other": number },',
      '  "roastVerdict": "string",',
      '  "actionPlan": ["string", "string", "string"],',
      '  "financialGrade": "string",',
      '  "goalVerdict": "string"',
      '}'
    );

    return lines.join('\n');
  }

  function extractJsonPayload(rawText) {
    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1));
      }
      throw new Error('Gemini did not return valid JSON.');
    }
  }

  function normalizeAnalysis(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid JSON structure received from Gemini.');
    }

    const breakdownRaw = data.categoryBreakdown || {};
    const categoryBreakdown = {};
    for (const key of CATEGORY_ORDER) {
      categoryBreakdown[key] = Math.max(0, Number(breakdownRaw[key]) || 0);
    }

    const totalSpent = Math.max(0, Number(data.totalSpent) || 0);
    const predictedMonthlySpend = Math.max(0, Number(data.predictedMonthlySpend) || 0);
    const daysUntilBroke = Math.max(0, Math.round(Number(data.daysUntilBroke) || 0));

    const actionPlan = Array.isArray(data.actionPlan)
      ? data.actionPlan.slice(0, 3).map((item) => String(item).trim()).filter(Boolean)
      : [];

    while (actionPlan.length < 3) {
      actionPlan.push('Cut impulse food deliveries and switch back to hostel mess for 5 days.');
    }

    return {
      totalSpent,
      predictedMonthlySpend,
      daysUntilBroke,
      topLeakCategory: String(data.topLeakCategory || 'Food & Delivery'),
      categoryBreakdown,
      roastVerdict: String(data.roastVerdict || 'Bhai, thoda haath rok ke kharch kar warna mahine ke end mein mess ki roti bhi udhaar pe khaani padegi!'),
      actionPlan,
      financialGrade: String(data.financialGrade || (daysUntilBroke < 15 ? 'F - Zomato Sponsor' : daysUntilBroke < 30 ? 'C - Hostel Hustler' : 'B - Mess Survivor')),
      goalVerdict: String(data.goalVerdict || 'Challenge: Skip 3 impulse deliveries this week and stash ₹600 straight into your emergency fund.')
    };
  }

  const EXPENSE_RESPONSE_SCHEMA = {
    type: 'object',
    properties: {
      totalSpent: { type: 'number' },
      predictedMonthlySpend: { type: 'number' },
      daysUntilBroke: { type: 'number' },
      topLeakCategory: { type: 'string' },
      categoryBreakdown: {
        type: 'object',
        properties: {
          'Food & Delivery': { type: 'number' },
          Travel: { type: 'number' },
          'Chai & Snacks': { type: 'number' },
          Other: { type: 'number' }
        },
        required: ['Food & Delivery', 'Travel', 'Chai & Snacks', 'Other']
      },
      roastVerdict: { type: 'string' },
      actionPlan: {
        type: 'array',
        items: { type: 'string' }
      },
      financialGrade: { type: 'string' },
      goalVerdict: { type: 'string' }
    },
    required: [
      'totalSpent',
      'predictedMonthlySpend',
      'daysUntilBroke',
      'topLeakCategory',
      'categoryBreakdown',
      'roastVerdict',
      'actionPlan',
      'financialGrade',
      'goalVerdict'
    ]
  };

  function extractCandidateText(payload) {
    const parts = payload?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts
      .filter((part) => typeof part?.text === 'string' && !part.thought)
      .map((part) => part.text)
      .join('');
  }

  function getStoredLocalApiKey() {
    try {
      return (localStorage.getItem(LOCAL_API_KEY_STORAGE_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  function setStoredLocalApiKey(key) {
    const cleanKey = String(key || '').trim();
    try {
      if (cleanKey) {
        localStorage.setItem(LOCAL_API_KEY_STORAGE_KEY, cleanKey);
      } else {
        localStorage.removeItem(LOCAL_API_KEY_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function resolveApiKey() {
    const personalKey = String(PERSONAL_API_KEY || '').trim();
    if (personalKey) return personalKey;
    return getStoredLocalApiKey();
  }

  function initNavbarKeyUI() {
    const hasPersonalKey = String(PERSONAL_API_KEY || '').trim().length > 0;
    engineReadyBadge.classList.toggle('hidden', !hasPersonalKey);
    topApiKeyWrap.classList.toggle('hidden', hasPersonalKey);

    if (!hasPersonalKey) {
      topApiKeyInput.value = getStoredLocalApiKey();
    }
  }

  initNavbarKeyUI();

  topApiKeyInput.addEventListener('input', () => {
    setStoredLocalApiKey(topApiKeyInput.value);
    hideError();
  });

  toggleTopApiKeyBtn.addEventListener('click', () => {
    const isPassword = topApiKeyInput.type === 'password';
    topApiKeyInput.type = isPassword ? 'text' : 'password';
    toggleTopApiKeyBtn.setAttribute('aria-pressed', String(isPassword));
    toggleTopApiKeyBtn.setAttribute('aria-label', isPassword ? 'Hide API Key' : 'Show API Key');
    topEyeOpen.classList.toggle('hidden', isPassword);
    topEyeClosed.classList.toggle('hidden', !isPassword);
  });

  function isInvalidApiKeyMessage(msg) {
    return /api\s*key.*(?:not\s*valid|invalid)|(?:invalid|not\s*valid).*api\s*key|API_KEY_INVALID/i.test(String(msg || ''));
  }

  function isFallbackTriggerError(err) {
    const status = err?.status;
    const message = String(err?.message || '');
    return status === 503 || status === 429 || (err?.allowModelFallbackOn404 && status === 404) || /high\s*demand/i.test(message);
  }

  async function postGenerateContent({ endpoint, parts, generationConfig }) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig
      })
    });

    const payload = await response.json().catch(() => ({}));
    return { response, payload };
  }

  async function requestDirectModelJson({ model, apiKey, prompt, imageBase64, mimeType, schema, useVertexExpress }) {
    const cleanKey = apiKey.trim();
    const parts = [{ text: prompt }];
    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType,
          data: imageBase64
        }
      });
    }

    const endpoint = useVertexExpress
      ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`
      : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const generationConfig = {
      responseMimeType: 'application/json'
    };
    if (schema && !useVertexExpress) {
      generationConfig.responseJsonSchema = schema;
    }

    const { response, payload } = await postGenerateContent({ endpoint, parts, generationConfig });

    if (!response.ok) {
      const apiMsg = payload?.error?.message || `Gemini API request failed (${response.status})`;
      const err = new Error(apiMsg);
      err.status = response.status;
      err.allowModelFallbackOn404 = Boolean(useVertexExpress);
      throw err;
    }

    const candidateText = extractCandidateText(payload);
    if (!candidateText) {
      throw new Error(`Empty response received from ${model}.`);
    }

    return extractJsonPayload(candidateText);
  }

  async function callDirectGeminiWithFallback({ apiKey, prompt, imageBase64, mimeType, schema, onFallback }) {
    const cleanKey = apiKey.trim();
    const usingPersonalKey = String(PERSONAL_API_KEY || '').trim().length > 0;
    let useVertexExpress = false;
    let lastError = null;

    const handleInvalidKeyError = () => {
      if (!usingPersonalKey) {
        setStoredLocalApiKey('');
        topApiKeyInput.value = '';
      }
      return new Error(
        'API key not valid. Create a Gemini API key at aistudio.google.com/apikey and paste it in the top bar (or PERSONAL_API_KEY in app.js).'
      );
    };

    for (let attempt = 0; attempt < 2; attempt++) {
      for (let i = 0; i < MODEL_FALLBACK_ORDER.length; i++) {
        const model = MODEL_FALLBACK_ORDER[i];
        const hasNextModel = i < MODEL_FALLBACK_ORDER.length - 1;

        try {
          return await requestDirectModelJson({
            model,
            apiKey: cleanKey,
            prompt,
            imageBase64,
            mimeType,
            schema,
            useVertexExpress
          });
        } catch (err) {
          lastError = err;

          // AQ. keys from Vertex AI Express Mode fail on generativelanguage.googleapis.com
          if (!useVertexExpress && cleanKey.startsWith('AQ.') && isInvalidApiKeyMessage(err.message)) {
            useVertexExpress = true;
            break;
          }

          if (hasNextModel && isFallbackTriggerError(err)) {
            if (typeof onFallback === 'function') {
              onFallback(model, MODEL_FALLBACK_ORDER[i + 1]);
            }
            continue;
          }

          if (isInvalidApiKeyMessage(err.message)) {
            throw handleInvalidKeyError();
          }
          throw err;
        }
      }

      if (!useVertexExpress) {
        break;
      }
    }

    if (lastError && isInvalidApiKeyMessage(lastError.message)) {
      throw handleInvalidKeyError();
    }

    throw lastError || new Error('All AI models failed to respond.');
  }

  function getCachedResponse(cacheKey) {
    if (!cacheKey) return null;
    if (aiResponseCache.has(cacheKey)) {
      return aiResponseCache.get(cacheKey);
    }
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        aiResponseCache.set(cacheKey, parsed);
        return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  }

  function setCachedResponse(cacheKey, data) {
    if (!cacheKey) return;
    aiResponseCache.set(cacheKey, data);
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function callGeminiWithCache({ prompt, imageBase64, mimeType, schema, cacheKey, onFallback }) {
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return cached;
    }

    const apiKey = resolveApiKey();
    if (!apiKey) {
      throw new Error('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
    }

    const parsed = await callDirectGeminiWithFallback({
      apiKey,
      prompt,
      imageBase64,
      mimeType,
      schema,
      onFallback
    });

    setCachedResponse(cacheKey, parsed);
    return parsed;
  }

  async function analyzeWithGemini(expensesText, monthlyBudget, imageAttachment, savingsGoal) {
    const prompt = buildPrompt(expensesText, monthlyBudget, Boolean(imageAttachment), savingsGoal);

    const imageSig = imageAttachment
      ? `${imageAttachment.name}:${imageAttachment.data.length}:${imageAttachment.data.slice(0, 32)}`
      : 'no-img';
    const cacheKey = `hostelspend_burn_v1:${monthlyBudget}:${savingsGoal}:${expensesText}:${imageSig}`;

    const parsed = await callGeminiWithCache({
      prompt,
      imageBase64: imageAttachment ? imageAttachment.data : undefined,
      mimeType: imageAttachment ? imageAttachment.mimeType : undefined,
      schema: EXPENSE_RESPONSE_SCHEMA,
      cacheKey,
      onFallback: () => {
        stopLoadingAnimation();
        loadingStatusText.textContent = 'Switching to backup AI model...';
      }
    });

    return normalizeAnalysis(parsed);
  }

  function buildSavageStamp(result) {
    if (result.daysUntilBroke < 15) {
      return `STAMPED: ${result.topLeakCategory.toUpperCase()} BANKRUPTCY ALERT`;
    }
    if (result.daysUntilBroke < 30) {
      return 'STAMPED: SURVIVING ON MESS ROTI & HOPE';
    }
    return 'STAMPED: CERTIFIED HOSTEL BUDGET SURVIVOR';
  }

  // Dashboard Rendering
  function renderDashboard(result, monthlyBudget, savingsGoal) {
    // KPI 1: Total Spent
    kpiTotalSpent.textContent = formatINR(result.totalSpent);
    kpiTopLeak.textContent = `Top Leak: ${result.topLeakCategory}`;
    setStatusPill(
      kpiSpendStatusPill,
      result.totalSpent > monthlyBudget ? 'pill-critical' : 'pill-neutral',
      result.totalSpent > monthlyBudget ? 'Over Cap' : 'Logged'
    );

    // KPI 2: Predicted Monthly Total
    kpiPredictedMonthly.textContent = formatINR(result.predictedMonthlySpend);
    const diff = result.predictedMonthlySpend - monthlyBudget;
    if (diff > 0) {
      kpiBudgetDelta.textContent = `+${formatINR(diff)} over ₹${monthlyBudget.toLocaleString('en-IN')} budget`;
      setStatusPill(
        kpiBudgetStatusPill,
        diff > monthlyBudget * 0.35 ? 'pill-critical' : 'pill-warning',
        diff > monthlyBudget * 0.35 ? 'High Burn' : 'Over Budget'
      );
    } else if (diff < 0) {
      kpiBudgetDelta.textContent = `${formatINR(Math.abs(diff))} under ₹${monthlyBudget.toLocaleString('en-IN')} budget`;
      setStatusPill(kpiBudgetStatusPill, 'pill-safe', 'On Track');
    } else {
      kpiBudgetDelta.textContent = `Exact match with ₹${monthlyBudget.toLocaleString('en-IN')} budget`;
      setStatusPill(kpiBudgetStatusPill, 'pill-safe', 'Balanced');
    }

    // KPI 3: Days Until Broke + Crimson Pulse (< 15 days) + Danger Alert (< 30 days)
    const days = result.daysUntilBroke;
    kpiDaysUntilBroke.textContent = formatDaysLabel(days);
    daysBrokeCard.classList.remove('danger-alert', 'crimson-pulse', 'safe-status');
    if (days < 15) {
      daysBrokeCard.classList.add('danger-alert', 'crimson-pulse');
      kpiSurvivalBadge.textContent = 'CRITICAL: Emergency Mess Mode NOW!';
      setStatusPill(kpiRunwayStatusPill, 'pill-critical', 'Critical');
    } else if (days < 30) {
      daysBrokeCard.classList.add('danger-alert');
      kpiSurvivalBadge.textContent = 'WARNING: Won\'t survive the month!';
      setStatusPill(kpiRunwayStatusPill, 'pill-warning', 'Warning');
    } else {
      daysBrokeCard.classList.add('safe-status');
      kpiSurvivalBadge.textContent = 'SAFE: Runway covers 30+ days';
      setStatusPill(kpiRunwayStatusPill, 'pill-safe', 'Safe');
    }

    // Verdicts & Goal Feasibility
    financialGradePill.textContent = `Grade: ${result.financialGrade}`;
    roastVerdictText.textContent = result.roastVerdict;
    goalTagPill.textContent = savingsGoal ? 'Target Active' : 'Smart Challenge';
    goalVerdictText.textContent = result.goalVerdict;

    // Thermal Receipt Card
    const stampLine = buildSavageStamp(result);
    receiptGradeBadge.textContent = result.financialGrade.toUpperCase();
    receiptLoggedSpend.textContent = formatINR(result.totalSpent);
    receiptPredictedBurn.textContent = formatINR(result.predictedMonthlySpend);
    receiptSurvivalDays.textContent = formatDaysLabel(days).toUpperCase();
    receiptTopLeak.textContent = result.topLeakCategory.toUpperCase();
    receiptSavageStamp.textContent = stampLine;

    lastShareSummaryText = [
      '🧾 HOSTEL BANKRUPTCY RECEIPT — HostelSpend AI',
      `Grade: ${result.financialGrade}`,
      `Logged Spend: ${formatINR(result.totalSpent)}`,
      `Predicted Monthly Burn: ${formatINR(result.predictedMonthlySpend)} (Budget: ${formatINR(monthlyBudget)})`,
      `Survival Runway: ${formatDaysLabel(days)}`,
      `Top Leak: ${result.topLeakCategory}`,
      '',
      `🔥 Senior's Roast: "${result.roastVerdict}"`,
      `🎯 Goal Verdict: ${result.goalVerdict}`,
      `[${stampLine}]`
    ].join('\n');

    // Simulator Context
    lastBreakdown = result.categoryBreakdown;
    const breakdownTotal = CATEGORY_ORDER.reduce(
      (sum, key) => sum + (result.categoryBreakdown[key] || 0),
      0
    );
    const monthlyScale = breakdownTotal > 0 ? result.predictedMonthlySpend / breakdownTotal : 0;

    lastSimulationContext = {
      predictedMonthlySpend: result.predictedMonthlySpend,
      daysUntilBroke: result.daysUntilBroke,
      monthlyBudget,
      monthlyFood: (result.categoryBreakdown['Food & Delivery'] || 0) * monthlyScale,
      monthlyTravel: (result.categoryBreakdown.Travel || 0) * monthlyScale
    };

    foodCutSlider.value = '0';
    travelCutSlider.value = '0';
    updateSurvivalSimulator();

    if (!resolveApiKey()) {
      showError('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
      if (!topApiKeyWrap.classList.contains('hidden')) {
        topApiKeyInput.focus();
      }
      return;
    }

    stopVoiceRoast();
    impulseVerdictBox.classList.add('hidden');
    impulseVerdictBox.classList.remove('verdict-rejected', 'verdict-approved');

    renderCategoryChart(result.categoryBreakdown);
    renderActionPlan(result.actionPlan);

    setViewState('dashboard');
    dashboardContent.classList.remove('animate-in');
    void dashboardContent.offsetWidth;
    dashboardContent.classList.add('animate-in');
  }

  // Voice Mode: Listen to Senior's Roast
  function setVoiceSpeakingUI(speaking) {
    isSpeakingRoast = speaking;
    voiceRoastBtn.classList.toggle('speaking', speaking);
    voiceRoastBtn.setAttribute('aria-pressed', String(speaking));
    voiceWave.classList.toggle('active', speaking);
    voiceBtnLabel.textContent = speaking ? '⏹ Stop' : '🔊 Play Voice Roast';
  }

  function stopVoiceRoast() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceSpeakingUI(false);
  }

  function pickSeniorVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-in')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi-')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-')) ||
      voices[0]
    );
  }

  voiceRoastBtn.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      showError('Voice Roast is not supported in this browser.');
      return;
    }

    if (isSpeakingRoast) {
      if (!resolveApiKey()) {
      showError('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
      if (!topApiKeyWrap.classList.contains('hidden')) {
        topApiKeyInput.focus();
      }
      return;
    }

    stopVoiceRoast();
      return;
    }

    const text = roastVerdictText.textContent.trim();
    if (!text || text === '—') return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const chosenVoice = pickSeniorVoice();
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = 'en-IN';
    }
    utterance.rate = 1.05;
    utterance.pitch = 1.12;

    utterance.onstart = () => setVoiceSpeakingUI(true);
    utterance.onend = () => setVoiceSpeakingUI(false);
    utterance.onerror = () => setVoiceSpeakingUI(false);

    setVoiceSpeakingUI(true);
    window.speechSynthesis.speak(utterance);
  });

  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', pickSeniorVoice);
  }

  window.addEventListener('beforeunload', stopVoiceRoast);

  // Midnight Impulse Blocker: Should I Buy This?
  function getCheaperAlternative(itemName) {
    const lower = itemName.toLowerCase();
    if (/biryani|pizza|burger|zomato|swiggy|momos|pasta|kfc|mcd|fries|roll|shawarma|meal/.test(lower)) {
      return 'Cheaper alternative: ₹30 hostel Maggi + mess dal, or split a ₹60 canteen thali.';
    }
    if (/coffee|starbucks|cold\s*drink|shake|boba|iced\s*tea|chai|latte/.test(lower)) {
      return 'Cheaper alternative: ₹15 tapri cutting chai or ₹10 kettle Nescafe in your room.';
    }
    if (/uber|ola|rapido|cab|auto|taxi/.test(lower)) {
      return 'Cheaper alternative: ₹20 shared auto, campus shuttle, or borrow your wingmate\'s cycle.';
    }
    if (/shoes|hoodie|shirt|jeans|watch|earbuds|amazon|flipkart|myntra/.test(lower)) {
      return 'Cheaper alternative: Bookmark it for 72 hours or wait till next month\'s pocket money drops.';
    }
    return 'Cheaper alternative: Grab a ₹30–₹50 canteen fix or sleep on it until tomorrow morning.';
  }

  function judgeImpulsePurchase() {
    if (!lastSimulationContext) return;

    const itemName = impulseItemInput.value.trim() || 'This impulse buy';
    const price = Number(impulsePriceInput.value);

    if (!Number.isFinite(price) || price <= 0) {
      showError('Enter a valid positive price in ₹ to judge your impulse buy.');
      impulsePriceInput.focus();
      return;
    }

    hideError();

    const { predictedMonthlySpend, daysUntilBroke, monthlyBudget } = lastSimulationContext;
    const dailyBurn = Math.max(1, predictedMonthlySpend / 30);
    const rawDaysCost = price / dailyBurn;
    const daysCost = rawDaysCost < 0.1 ? 0.1 : Number(rawDaysCost.toFixed(1));
    const projectedDays = Math.max(0, Math.floor(daysUntilBroke - rawDaysCost));

    const isRejected =
      (daysUntilBroke < 10 && price >= 50) ||
      (daysUntilBroke < 30 && (rawDaysCost >= 0.45 || price >= 150)) ||
      rawDaysCost >= 1.0 ||
      price > monthlyBudget * 0.08;

    impulseVerdictBox.classList.remove('hidden', 'verdict-rejected', 'verdict-approved');
    impulseVerdictBox.classList.add(isRejected ? 'verdict-rejected' : 'verdict-approved');

    impulseStampBadge.textContent = isRejected ? 'REJECTED ❌' : 'APPROVED ✅';
    impulseCostText.textContent =
      `Costs ${daysCost} survival ${daysCost === 1 ? 'day' : 'days'} (${formatDaysLabel(daysUntilBroke)} → ${formatDaysLabel(projectedDays)})`;

    if (isRejected) {
      impulseWarningText.textContent =
        `"${itemName}" for ${formatINR(price)} will shave ${daysCost} days off your survival runway—bhai, phone lock kar aur mess mein ja!`;
      impulseAltText.textContent = getCheaperAlternative(itemName);
    } else {
      impulseWarningText.textContent =
        `Fine, "${itemName}" (${formatINR(price)}) fits your current runway—enjoy guilt-free, bas kal extra delivery mat karna.`;
      impulseAltText.textContent =
        `Tip: Even cheaper option — ${getCheaperAlternative(itemName).replace(/^Cheaper alternative:\s*/i, '')}`;
    }
  }

  judgeImpulseBtn.addEventListener('click', judgeImpulsePurchase);
  impulseItemInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') judgeImpulsePurchase();
  });
  impulsePriceInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') judgeImpulsePurchase();
  });

  function updateSurvivalSimulator() {
    if (!lastSimulationContext) return;

    const foodCutPct = Number(foodCutSlider.value) || 0;
    const travelCutPct = Number(travelCutSlider.value) || 0;

    foodCutValue.textContent = `${foodCutPct}%`;
    travelCutValue.textContent = `${travelCutPct}%`;

    const {
      predictedMonthlySpend,
      daysUntilBroke,
      monthlyBudget,
      monthlyFood,
      monthlyTravel
    } = lastSimulationContext;

    const monthlySavings = monthlyFood * (foodCutPct / 100) + monthlyTravel * (travelCutPct / 100);
    const newMonthlySpend = Math.max(0, predictedMonthlySpend - monthlySavings);

    let newDaysUntilBroke = daysUntilBroke;
    if (foodCutPct > 0 || travelCutPct > 0) {
      if (newMonthlySpend <= 0) {
        newDaysUntilBroke = 999;
      } else {
        const newDailyBurn = newMonthlySpend / 30;
        const computedDays = Math.floor(monthlyBudget / newDailyBurn);
        newDaysUntilBroke = Math.max(daysUntilBroke, Math.min(999, computedDays));
      }
    }

    const daysGained = Math.max(0, newDaysUntilBroke - daysUntilBroke);
    const oldDaysLabel = formatDaysLabel(daysUntilBroke);
    const newDaysLabel = formatDaysLabel(newDaysUntilBroke);

    simNewMonthlySpend.textContent = formatINR(newMonthlySpend);
    simMonthlySavings.textContent = formatINR(monthlySavings);
    simNewDaysUntilBroke.textContent = newDaysLabel;

    simComparisonBadge.textContent = daysGained > 0
      ? `${oldDaysLabel} -> ${newDaysLabel} (+${daysGained} ${daysGained === 1 ? 'day' : 'days'} gained!)`
      : `${oldDaysLabel} -> ${newDaysLabel} (+0 days)`;
    simComparisonBadge.classList.toggle('gain-active', daysGained > 0);
  }

  foodCutSlider.addEventListener('input', updateSurvivalSimulator);
  travelCutSlider.addEventListener('input', updateSurvivalSimulator);

  async function copyToClipboard(text, onError) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const tempArea = document.createElement('textarea');
        tempArea.value = text;
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
      }
      showToast('Copied!');
    } catch {
      if (typeof onError === 'function') {
        onError('Could not access clipboard. Please copy manually.');
      } else {
        showError('Could not access clipboard. Please copy manually.');
      }
    }
  }

  // Copy Roast Summary to Clipboard
  copyRoastBtn.addEventListener('click', () => {
    if (!lastShareSummaryText) return;
    copyToClipboard(lastShareSummaryText);
  });

  function renderCategoryChart(breakdown) {
    if (chartInstance) {
      chartInstance.destroy();
    }

    const labels = CATEGORY_ORDER;
    const values = labels.map((label) => breakdown[label] || 0);
    const colors = labels.map((label) => CATEGORY_COLORS[label]);
    const total = values.reduce((sum, val) => sum + val, 0) || 1;

    const isDoughnut = currentChartType === 'doughnut';

    chartInstance = new Chart(chartCanvas, {
      type: currentChartType,
      data: {
        labels,
        datasets: [
          {
            label: 'Spent (₹)',
            data: values,
            backgroundColor: colors.map((c) => `${c}cc`),
            borderColor: colors,
            borderWidth: isDoughnut ? 2 : 1.5,
            borderRadius: isDoughnut ? 0 : 8,
            hoverOffset: isDoughnut ? 8 : 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: isDoughnut ? '64%' : undefined,
        plugins: {
          legend: {
            display: isDoughnut,
            position: 'bottom',
            labels: {
              color: '#cbd5e1',
              padding: 16,
              usePointStyle: true,
              pointStyle: 'circle',
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 }
            }
          },
          tooltip: {
            backgroundColor: '#090a0f',
            borderColor: 'rgba(255, 255, 255, 0.14)',
            borderWidth: 1,
            titleColor: '#f8fafc',
            bodyColor: '#cbd5e1',
            padding: 10,
            callbacks: {
              label(ctx) {
                const rawVal = Number(ctx.raw) || 0;
                const pct = ((rawVal / total) * 100).toFixed(1);
                return ` ${formatINR(rawVal)} (${pct}%)`;
              }
            }
          }
        },
        scales: isDoughnut
          ? {}
          : {
              x: {
                ticks: { color: '#94a3b8', font: { size: 11 } },
                grid: { display: false }
              },
              y: {
                beginAtZero: true,
                ticks: {
                  color: '#94a3b8',
                  callback: (val) => `₹${val}`
                },
                grid: { color: 'rgba(255, 255, 255, 0.06)' }
              }
            }
      }
    });
  }

  function updateActionProgress() {
    const checkboxes = actionPlanList.querySelectorAll('.action-checkbox');
    const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;
    actionProgress.textContent = `${checkedCount} / ${checkboxes.length}`;
  }

  function renderActionPlan(items) {
    actionPlanList.innerHTML = '';
    items.forEach((text, index) => {
      const li = document.createElement('li');
      li.className = 'action-item';

      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'action-checkbox';
      checkbox.id = `action-step-${index + 1}`;

      const span = document.createElement('span');
      span.className = 'action-text';
      span.textContent = text;

      checkbox.addEventListener('change', () => {
        li.classList.toggle('completed', checkbox.checked);
        updateActionProgress();
      });

      label.appendChild(checkbox);
      label.appendChild(span);
      li.appendChild(label);
      actionPlanList.appendChild(li);
    });
    updateActionProgress();
  }

  // Analyze Trigger
  analyzeBtn.addEventListener('click', async () => {
    hideError();

    const expensesText = expensesInput.value.trim();
    const monthlyBudget = Number(budgetInput.value);
    const savingsGoal = goalInput.value.trim();

    if (!expensesText && !uploadedImage) {
      showError('Please paste expenses, click "Load Sample Data", or upload a receipt / UPI screenshot.');
      expensesInput.focus();
      return;
    }

    if (!Number.isFinite(monthlyBudget) || monthlyBudget <= 0) {
      showError('Please enter a valid positive Monthly Pocket Money / Budget in ₹.');
      budgetInput.focus();
      return;
    }

    if (!resolveApiKey()) {
      showError('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
      if (!topApiKeyWrap.classList.contains('hidden')) {
        topApiKeyInput.focus();
      }
      return;
    }

    stopVoiceRoast();
    analyzeBtn.disabled = true;
    setViewState('loading');
    startLoadingAnimation();

    try {
      const result = await analyzeWithGemini(expensesText, monthlyBudget, uploadedImage, savingsGoal);
      stopLoadingAnimation();
      renderDashboard(result, monthlyBudget, savingsGoal);
    } catch (err) {
      stopLoadingAnimation();
      setViewState(lastBreakdown ? 'dashboard' : 'empty');
      showError(err?.message || 'Failed to analyze expenses. Please try again in a moment.');
    } finally {
      analyzeBtn.disabled = false;
    }
  });

  // =========================================================================
  // Mode Tabs & Hostel Udhaar Splitter — WhatsApp to UPI QR
  // =========================================================================
  function switchActiveTab(tabName) {
    const isUdhaar = tabName === 'udhaar';
    tabBurnRateBtn.classList.toggle('active', !isUdhaar);
    tabBurnRateBtn.setAttribute('aria-selected', String(!isUdhaar));
    tabUdhaarBtn.classList.toggle('active', isUdhaar);
    tabUdhaarBtn.setAttribute('aria-selected', String(isUdhaar));

    burnRateTabPanel.classList.toggle('hidden', isUdhaar);
    udhaarSplitterTabPanel.classList.toggle('hidden', !isUdhaar);

    if (isUdhaar) {
      if (!resolveApiKey()) {
      showError('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
      if (!topApiKeyWrap.classList.contains('hidden')) {
        topApiKeyInput.focus();
      }
      return;
    }

    stopVoiceRoast();
    }
  }

  tabBurnRateBtn.addEventListener('click', () => switchActiveTab('burn-rate'));
  tabUdhaarBtn.addEventListener('click', () => switchActiveTab('udhaar'));

  function showUdhaarError(msg) {
    udhaarErrorMessage.textContent = msg;
    udhaarErrorBanner.classList.remove('hidden');
  }

  function hideUdhaarError() {
    udhaarErrorBanner.classList.add('hidden');
    udhaarErrorMessage.textContent = '';
  }

  function setUdhaarViewState(state) {
    udhaarEmptyState.classList.toggle('hidden', state !== 'empty');
    udhaarLoadingState.classList.toggle('hidden', state !== 'loading');
    udhaarResultsContent.classList.toggle('hidden', state !== 'results');
  }

  function startUdhaarLoadingAnimation() {
    const messages = [
      'Decoding WhatsApp chaos...',
      'Tracking who paid & who freeloaded...',
      'Generating scannable UPI QRs...'
    ];
    let idx = 0;
    udhaarLoadingStatusText.textContent = messages[0];
    clearInterval(udhaarLoadingTimer);
    udhaarLoadingTimer = setInterval(() => {
      idx = (idx + 1) % messages.length;
      udhaarLoadingStatusText.textContent = messages[idx];
    }, 1100);
  }

  function stopUdhaarLoadingAnimation() {
    clearInterval(udhaarLoadingTimer);
    udhaarLoadingTimer = null;
  }

  // Persist UPI ID and Name in localStorage
  try {
    const savedUpiId = localStorage.getItem(UPI_ID_STORAGE_KEY);
    const savedUserName = localStorage.getItem(USER_NAME_STORAGE_KEY);
    if (savedUpiId) udhaarUpiIdInput.value = savedUpiId;
    if (savedUserName) udhaarUserNameInput.value = savedUserName;
  } catch {
    // Ignore storage read errors
  }

  udhaarUpiIdInput.addEventListener('input', () => {
    const val = udhaarUpiIdInput.value.trim();
    try {
      if (val) localStorage.setItem(UPI_ID_STORAGE_KEY, val);
      else localStorage.removeItem(UPI_ID_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    hideUdhaarError();
  });

  udhaarUserNameInput.addEventListener('input', () => {
    const val = udhaarUserNameInput.value.trim();
    try {
      if (val) localStorage.setItem(USER_NAME_STORAGE_KEY, val);
      else localStorage.removeItem(USER_NAME_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    hideUdhaarError();
  });

  function updateUdhaarChatStatus() {
    const text = udhaarChatInput.value.trim();
    if (!text) {
      udhaarChatStatus.textContent = 'Ready for WhatsApp chat';
      return;
    }
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
    udhaarChatStatus.textContent = `${lines} ${lines === 1 ? 'message' : 'messages'} ready`;
  }

  udhaarChatInput.addEventListener('input', () => {
    updateUdhaarChatStatus();
    hideUdhaarError();
  });

  clearUdhaarChatBtn.addEventListener('click', () => {
    udhaarChatInput.value = '';
    udhaarChatStatus.textContent = 'Ready for WhatsApp chat';
    hideUdhaarError();
  });

  loadSampleChatBtn.addEventListener('click', () => {
    hideUdhaarError();
    if (!udhaarUpiIdInput.value.trim()) {
      udhaarUpiIdInput.value = 'harsh@okaxis';
      try { localStorage.setItem(UPI_ID_STORAGE_KEY, 'harsh@okaxis'); } catch {}
    }
    if (!udhaarUserNameInput.value.trim()) {
      udhaarUserNameInput.value = 'Harsh';
      try { localStorage.setItem(USER_NAME_STORAGE_KEY, 'Harsh'); } catch {}
    }
    udhaarChatInput.value = SAMPLE_UDHAAR_CHAT;
    udhaarChatStatus.textContent = '4-friend hostel party chat loaded';
  });

  const UDHAAR_RESPONSE_SCHEMA = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      totalPool: { type: 'number' },
      settlements: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            friendName: { type: 'string' },
            amountOwedToUser: { type: 'number' },
            reason: { type: 'string' },
            savageReminder: { type: 'string' }
          },
          required: ['friendName', 'amountOwedToUser', 'reason', 'savageReminder']
        }
      }
    },
    required: ['summary', 'totalPool', 'settlements']
  };

  function buildUdhaarPrompt(chatText, userName) {
    return [
      'You are HostelSpend Udhaar Splitter, an expert at decoding messy Indian hostel WhatsApp group chats and calculating exact net settlements.',
      `The user requesting settlements is named "${userName}" (referred to in first-person words like "main", "maine", "mera", "I", "me", or "${userName}").`,
      '',
      'WhatsApp Group Chat Log:',
      '"""',
      chatText,
      '"""',
      '',
      'Rules:',
      `1. Identify every shared expense, who paid, who participated, and any partial repayments made directly to ${userName} or the group.`,
      '2. Compute "totalPool" as the total sum of all expenses in the chat (in INR).',
      `3. For every friend OTHER than ${userName}, calculate the exact net "amountOwedToUser" (in INR, rounded cleanly to at most 2 decimal places). If someone already paid back more or is owed money, set "amountOwedToUser" to 0 or include only positive amounts owed to ${userName}.`,
      '4. For each friend, write a concise "reason" showing the math breakdown (e.g., "Pizza share ₹200 - Cold drink ₹50").',
      '5. For each friend, write "savageReminder" as a funny 1-line Hinglish WhatsApp vasooli message.',
      '6. Write "summary" as a crisp 1-line summary of the party/expense.',
      '7. Return ONLY a valid raw JSON object (no markdown fences, no commentary) matching this exact structure:',
      '{',
      '  "summary": "string",',
      '  "totalPool": number,',
      '  "settlements": [',
      '    {',
      '      "friendName": "string",',
      '      "amountOwedToUser": number,',
      '      "reason": "string",',
      '      "savageReminder": "string"',
      '    }',
      '  ]',
      '}'
    ].join('\n');
  }

  function normalizeUdhaarResult(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid JSON structure received from Gemini.');
    }

    const rawSettlements = Array.isArray(data.settlements) ? data.settlements : [];
    const settlements = rawSettlements
      .map((item) => {
        const rawAmount = Number(item?.amountOwedToUser) || 0;
        const cleanAmount = Math.max(0, Math.round(rawAmount * 100) / 100);
        return {
          friendName: String(item?.friendName || 'Hostel Friend').trim(),
          amountOwedToUser: cleanAmount,
          reason: String(item?.reason || 'Shared hostel party expense').trim(),
          savageReminder: String(item?.savageReminder || 'Bhai UPI kar de, warna mess ki line mein yaad dilaunga!').trim()
        };
      })
      .filter((item) => item.amountOwedToUser > 0);

    return {
      summary: String(data.summary || 'Hostel group party expense split').trim(),
      totalPool: Math.max(0, Math.round((Number(data.totalPool) || 0) * 100) / 100),
      settlements
    };
  }

  async function splitUdhaarWithGemini(chatText, userName) {
    const prompt = buildUdhaarPrompt(chatText, userName);
    const cacheKey = `hostelspend_udhaar_v1:${userName.toLowerCase()}:${chatText}`;

    const parsed = await callGeminiWithCache({
      prompt,
      schema: UDHAAR_RESPONSE_SCHEMA,
      cacheKey,
      onFallback: () => {
        stopUdhaarLoadingAnimation();
        udhaarLoadingStatusText.textContent = 'Switching to backup AI model...';
      }
    });

    return normalizeUdhaarResult(parsed);
  }

  function renderUdhaarResults(result, upiId, userName) {
    lastUdhaarResult = result;
    udhaarSummaryText.textContent = result.summary;
    udhaarTotalPool.textContent = formatINR(result.totalPool);

    settlementGrid.innerHTML = '';

    if (!result.settlements.length) {
      const emptyCard = document.createElement('article');
      emptyCard.className = 'card settlement-empty-card stagger-card';
      emptyCard.style.setProperty('--stagger', '1');
      emptyCard.textContent = 'Sab hisaab clear hai! Nobody owes you any money from this chat.';
      settlementGrid.appendChild(emptyCard);
    } else {
      result.settlements.forEach((item, idx) => {
        const card = document.createElement('article');
        card.className = 'card settlement-card stagger-card';
        card.style.setProperty('--stagger', String(idx + 1));

        const head = document.createElement('div');
        head.className = 'settlement-head';

        const nameEl = document.createElement('span');
        nameEl.className = 'settlement-friend';
        nameEl.textContent = item.friendName;

        const amountEl = document.createElement('span');
        amountEl.className = 'settlement-amount mono-num';
        amountEl.textContent = formatINR(item.amountOwedToUser);

        head.appendChild(nameEl);
        head.appendChild(amountEl);

        const reasonEl = document.createElement('p');
        reasonEl.className = 'settlement-reason';
        reasonEl.textContent = item.reason;

        const qrBox = document.createElement('div');
        qrBox.className = 'qr-box';

        const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(userName)}&am=${item.amountOwedToUser}&cu=INR&tn=${encodeURIComponent('Hostel Udhaar - ' + item.reason)}`;

        if (typeof window.QRCode === 'function') {
          new window.QRCode(qrBox, {
            text: upiUri,
            width: 148,
            height: 148,
            colorDark: '#090a0f',
            colorLight: '#ffffff',
            correctLevel: window.QRCode.CorrectLevel.M
          });
        } else {
          qrBox.textContent = 'QR library unavailable';
        }

        const upiCaption = document.createElement('span');
        upiCaption.className = 'qr-upi-caption mono-num';
        upiCaption.textContent = `Pay ${upiId} • ${formatINR(item.amountOwedToUser)}`;

        const roastEl = document.createElement('p');
        roastEl.className = 'settlement-roast';
        roastEl.textContent = `"${item.savageReminder}"`;

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn-vasooli';
        copyBtn.textContent = 'Copy WhatsApp Vasooli Msg';

        const vasooliText = [
          `${item.friendName}, ${item.savageReminder}`,
          `Amount Owed: ${formatINR(item.amountOwedToUser)} (${item.reason})`,
          `UPI ID: ${upiId}`
        ].join('\n');

        copyBtn.addEventListener('click', () => {
          copyToClipboard(vasooliText, showUdhaarError);
        });

        card.appendChild(head);
        card.appendChild(reasonEl);
        card.appendChild(qrBox);
        card.appendChild(upiCaption);
        card.appendChild(roastEl);
        card.appendChild(copyBtn);

        settlementGrid.appendChild(card);
      });
    }

    setUdhaarViewState('results');
    udhaarResultsContent.classList.remove('animate-in');
    void udhaarResultsContent.offsetWidth;
    udhaarResultsContent.classList.add('animate-in');
  }

  calculateSplitBtn.addEventListener('click', async () => {
    hideUdhaarError();

    const upiId = udhaarUpiIdInput.value.trim();
    const userName = udhaarUserNameInput.value.trim();
    const chatText = udhaarChatInput.value.trim();

    if (!resolveApiKey()) {
      showUdhaarError('Please enter your Gemini API key in the top bar (or set PERSONAL_API_KEY in app.js).');
      if (!topApiKeyWrap.classList.contains('hidden')) {
        topApiKeyInput.focus();
      }
      return;
    }

    if (!upiId || !upiId.includes('@')) {
      showUdhaarError('Please enter a valid UPI ID (e.g., harsh@okaxis).');
      udhaarUpiIdInput.focus();
      return;
    }

    if (!userName) {
      showUdhaarError('Please enter Your Name so Gemini knows who paid in the chat.');
      udhaarUserNameInput.focus();
      return;
    }

    if (!chatText) {
      showUdhaarError('Please paste a WhatsApp chat log or click "Load Sample Chat".');
      udhaarChatInput.focus();
      return;
    }

    calculateSplitBtn.disabled = true;
    setUdhaarViewState('loading');
    startUdhaarLoadingAnimation();

    try {
      const result = await splitUdhaarWithGemini(chatText, userName);
      stopUdhaarLoadingAnimation();
      renderUdhaarResults(result, upiId, userName);
    } catch (err) {
      stopUdhaarLoadingAnimation();
      setUdhaarViewState(lastUdhaarResult ? 'results' : 'empty');
      showUdhaarError(err?.message || 'Failed to parse WhatsApp splits. Please try again in a moment.');
    } finally {
      calculateSplitBtn.disabled = false;
    }
  });
})();
