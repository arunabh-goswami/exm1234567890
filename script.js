// ===== STATE =====
let currentStep = 1;
let formData = {};
let selectedPayment = '';
let uploadedFiles = {};

// Load saved state
try {
  const saved = localStorage.getItem('akash_exam_form');
  if (saved) { formData = JSON.parse(saved); restoreForm(); }
} catch(e) {}

// ===== NAVIGATION =====
function gotoStep(n) {
  if (n > currentStep) { nextStep(); return; }
  currentStep = n;
  renderStep();
}

function nextStep() {
  if (!validateStep(currentStep)) return;
  saveStep(currentStep);
  if (currentStep === 5) { submitForm(); return; }
  currentStep++;
  renderStep();
  window.scrollTo(0,0);
}

function prevStep() {
  if (currentStep <= 1) return;
  saveStep(currentStep);
  currentStep--;
  renderStep();
  window.scrollTo(0,0);
}

function renderStep() {
  document.querySelectorAll('.step-page').forEach(p => p.classList.remove('active'));
  document.getElementById('step'+currentStep).classList.add('active');

  // Progress bar
  const pct = (currentStep / 5) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressLabel').textContent = 'Step ' + currentStep + ' of 5';

  // Sidebar steps
  document.querySelectorAll('.step-item').forEach(item => {
    const s = parseInt(item.dataset.step);
    item.classList.remove('active','done');
    if (s === currentStep) item.classList.add('active');
    else if (s < currentStep) {
      item.classList.add('done');
      item.querySelector('.step-num').textContent = '✓';
    } else {
      item.querySelector('.step-num').textContent = s;
    }
  });

  // Back/Next buttons
  document.getElementById('btnBack').disabled = currentStep === 1;
  const btnNext = document.getElementById('btnNext');
  if (currentStep === 5) {
    btnNext.textContent = '💳 Pay ₹1,500 & Submit';
    btnNext.classList.add('pay');
  } else {
    btnNext.textContent = 'Continue →';
    btnNext.classList.remove('pay');
  }

  if (currentStep === 5) buildReview();
  if (currentStep > 1) {
    document.getElementById('savedBadge').classList.add('show');
  }
}

// ===== VALIDATION =====
function validateStep(step) {
  let valid = true;
  const required = {
    1: ['firstName','lastName','dob','gender','category','email','phone','nationality','aadhaar','address'],
    2: ['board10','school10','year10','marks10','board12','school12','year12','marks12'],
    3: ['city1','examDate','examSlot'],
    4: [],
    5: []
  };

  // Clear errors
  document.querySelectorAll('.finput.error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.ferror.show').forEach(el => el.classList.remove('show'));

  if (required[step]) {
    required[step].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.value.trim()) {
        el.classList.add('error');
        const err = document.getElementById('e-'+id);
        if (err) err.classList.add('show');
        valid = false;
      }
    });
  }

  // Custom validations
  if (step === 1) {
    const email = document.getElementById('email');
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add('error');
      document.getElementById('e-email').classList.add('show');
      valid = false;
    }
    const aadh = document.getElementById('aadhaar');
    if (aadh.value && !/^\d{12}$/.test(aadh.value.replace(/\s/g,''))) {
      aadh.classList.add('error');
      document.getElementById('e-aadhaar').classList.add('show');
      valid = false;
    }
  }

  if (step === 3) {
    if (!getSelectedRadio('stream')) {
      document.getElementById('e-stream').classList.add('show');
      valid = false;
    }
    if (!getSelectedRadio('medium')) {
      document.getElementById('e-medium').classList.add('show');
      valid = false;
    }
  }

  if (step === 4) {
    const required4 = ['photo','sign','ms10','ms12','id'];
    required4.forEach(key => {
      if (!uploadedFiles[key]) {
        document.getElementById('e-'+key).classList.add('show');
        valid = false;
      }
    });
  }

  if (step === 5) {
    if (!selectedPayment) {
      document.getElementById('e-payment').classList.add('show');
      valid = false;
    }
    if (!document.getElementById('termsCheck').checked) {
      document.getElementById('e-terms').classList.add('show');
      valid = false;
    }
  }

  if (!valid) showToast('Please fill in all required fields', 'err');
  return valid;
}

// ===== SAVE =====
function saveStep(step) {
  const fields = {
    1: ['firstName','lastName','dob','gender','category','email','phone','nationality','aadhaar','address'],
    2: ['board10','school10','year10','marks10','roll10','board12','school12','year12','marks12','pcm','jeeScore','jeeRank','otherScore'],
    3: ['city1','city2','examDate','examSlot'],
    4: [],
    5: []
  };
  if (fields[step]) {
    fields[step].forEach(id => {
      const el = document.getElementById(id);
      if (el) formData[id] = el.value;
    });
  }
  if (step === 3) {
    formData.stream = getSelectedRadio('stream');
    formData.medium = getSelectedRadio('medium');
  }
  try { localStorage.setItem('akash_exam_form', JSON.stringify(formData)); } catch(e){}
}

function restoreForm() {
  Object.entries(formData).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
  if (formData.stream) restoreRadio('streamGroup', formData.stream);
  if (formData.medium) restoreRadio('mediumGroup', formData.medium);
}

function restoreRadio(groupId, value) {
  document.querySelectorAll('#'+groupId+' .radio-pill').forEach(pill => {
    if (pill.querySelector('input').value === value) {
      pill.classList.add('selected');
    }
  });
}

// ===== HELPERS =====
function getSelectedRadio(name) {
  const el = document.querySelector('input[name="'+name+'"]:checked');
  return el ? el.value : '';
}

function selectRadio(pill, groupId, value) {
  document.querySelectorAll('#'+groupId+' .radio-pill').forEach(p => p.classList.remove('selected'));
  pill.classList.add('selected');
  pill.querySelector('input').checked = true;
  const err = document.getElementById('e-' + (groupId.replace('Group','').toLowerCase()));
  if (err) err.classList.remove('show');
}

function selectPayment(el, method) {
  document.querySelectorAll('.pay-method').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  selectedPayment = method;
  document.getElementById('e-payment').classList.remove('show');
}

function handleFile(input, zoneId, nameId, errId) {
  const file = input.files[0];
  if (!file) return;
  const nameEl = document.getElementById(nameId);
  nameEl.textContent = '✓ ' + file.name;
  nameEl.classList.add('show');
  document.getElementById(zoneId).style.borderColor = 'var(--success)';
  document.getElementById(zoneId).style.background = 'var(--success-bg)';
  // Store file key
  const key = zoneId.replace('Zone','');
  uploadedFiles[key] = file.name;
  if (errId) document.getElementById(errId).classList.remove('show');
}

// ===== REVIEW =====
function buildReview() {
  saveStep(3);
  buildReviewGrid('review1', [
    ['Full name', (formData.firstName||'') + ' ' + (formData.lastName||'')],
    ['Date of birth', formData.dob||'—'],
    ['Gender', formData.gender||'—'],
    ['Category', formData.category||'—'],
    ['Email', formData.email||'—'],
    ['Mobile', formData.phone||'—'],
    ['Nationality', formData.nationality||'—'],
    ['Aadhaar', formData.aadhaar||'—'],
    ['Address', formData.address||'—'],
  ]);
  buildReviewGrid('review2', [
    ['Class 10 Board', formData.board10||'—'],
    ['Class 10 School', formData.school10||'—'],
    ['Class 10 Year', formData.year10||'—'],
    ['Class 10 Marks', formData.marks10||'—'],
    ['Class 12 Board', formData.board12||'—'],
    ['Class 12 School', formData.school12||'—'],
    ['Class 12 Year', formData.year12||'—'],
    ['Class 12 Marks', formData.marks12||'—'],
    ['PCM Score', formData.pcm||'—'],
    ['JEE Score', formData.jeeScore||'—'],
  ]);
  buildReviewGrid('review3', [
    ['Stream', formData.stream||'—'],
    ['Exam City 1', formData.city1||'—'],
    ['Exam City 2', formData.city2||'—'],
    ['Exam Date', formData.examDate||'—'],
    ['Exam Slot', formData.examSlot||'—'],
    ['Medium', formData.medium||'—'],
  ]);
  const dateEl = document.getElementById('feeDateDisplay');
  if (dateEl && formData.examDate) {
    dateEl.textContent = formData.examDate.split('(')[0].trim();
  }
}

function buildReviewGrid(id, rows) {
  const el = document.getElementById(id);
  el.innerHTML = rows.map(([k,v]) =>
    `<div class="review-row"><div class="review-key">${k}</div><div class="review-val">${v}</div></div>`
  ).join('');
}

// ===== SUBMIT =====
function submitForm() {
  saveStep(5);
  formData.paymentMethod = selectedPayment;
  formData.submittedAt = new Date().toISOString();
  formData.applicationNumber = 'AKU-2026-' + Math.floor(100000 + Math.random() * 900000);

  // CURRENT LOGIC: Saving to localStorage
  try {
    localStorage.setItem('akash_exam_submission', JSON.stringify(formData));
    localStorage.removeItem('akash_exam_form');
  } catch(e) {}

  showSuccess();
}

function showSuccess() {
  const overlay = document.getElementById('successOverlay');
  overlay.style.display = 'block';
  document.getElementById('appNumber').textContent = formData.applicationNumber;

  document.getElementById('successDetails').innerHTML = [
    ['Applicant', (formData.firstName||'') + ' ' + (formData.lastName||'')],
    ['Stream', formData.stream||'—'],
    ['Exam Date', formData.examDate ? formData.examDate.split('(')[0].trim() : '—'],
    ['Exam City', formData.city1||'—'],
    ['Payment', '₹1,500 via ' + (formData.paymentMethod||'—')],
    ['Submitted', new Date().toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})],
  ].map(([k,v]) => `<div class="sdet"><div class="sdet-key">${k}</div><div class="sdet-val">${v}</div></div>`).join('');
}

function downloadData() {
  const data = JSON.stringify(formData, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (formData.applicationNumber || 'application') + '.json';
  a.click();
  showToast('Confirmation downloaded!', '');
}

function startOver() {
  try { localStorage.removeItem('akash_exam_submission'); localStorage.removeItem('akash_exam_form'); } catch(e){}
  location.reload();
}

// ===== TOAST =====
let toastTimer;
function showToast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + (type||'');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}