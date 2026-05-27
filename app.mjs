import { rankCandidates, redactContact } from "./matching.mjs";

const jobs = {
  people: {
    title: "Senior People Operations Partner",
    location: "台北 / 混合辦公",
    requiredSkills: ["HRBP", "recruiting", "labor law"],
    seniority: "senior",
    salaryMin: 90000,
    salaryMax: 130000,
  },
  frontend: {
    title: "Frontend Product Engineer",
    location: "台北 / 遠端優先",
    requiredSkills: ["React", "TypeScript", "accessibility"],
    seniority: "senior",
    salaryMin: 100000,
    salaryMax: 160000,
  },
  sales: {
    title: "B2B Sales Lead",
    location: "新竹 / 客戶拜訪",
    requiredSkills: ["enterprise sales", "CRM", "negotiation"],
    seniority: "lead",
    salaryMin: 85000,
    salaryMax: 145000,
  },
};

let candidates = [
  {
    id: "pei",
    name: "Pei",
    title: "Senior HRBP",
    location: "台北",
    skills: ["HRBP", "recruiting", "labor law", "compensation"],
    seniority: "senior",
    expectedSalary: 118000,
    consentForMatching: true,
    candidateApprovedContact: true,
    employerApprovedContact: false,
    email: "pei@example.com",
    phone: "0912-345-678",
  },
  {
    id: "kai",
    name: "Kai",
    title: "Recruiting Operations",
    location: "台中",
    skills: ["recruiting", "onboarding", "ATS"],
    seniority: "mid",
    expectedSalary: 88000,
    consentForMatching: true,
    candidateApprovedContact: true,
    employerApprovedContact: false,
    email: "kai@example.com",
    phone: "0922-456-789",
  },
  {
    id: "nora",
    name: "Nora",
    title: "Frontend Engineer",
    location: "新北",
    skills: ["React", "TypeScript", "accessibility", "design systems"],
    seniority: "senior",
    expectedSalary: 142000,
    consentForMatching: true,
    candidateApprovedContact: true,
    employerApprovedContact: false,
    email: "nora@example.com",
    phone: "0933-567-890",
  },
  {
    id: "vince",
    name: "Vince",
    title: "Enterprise Account Executive",
    location: "台北",
    skills: ["enterprise sales", "CRM", "negotiation", "forecasting"],
    seniority: "lead",
    expectedSalary: 128000,
    consentForMatching: true,
    candidateApprovedContact: false,
    employerApprovedContact: false,
    email: "vince@example.com",
    phone: "0944-678-901",
  },
  {
    id: "lin",
    name: "Lin",
    title: "HR Manager",
    location: "高雄",
    skills: ["HRBP", "labor law", "employee relations"],
    seniority: "senior",
    expectedSalary: 110000,
    consentForMatching: false,
    candidateApprovedContact: false,
    employerApprovedContact: false,
    email: "lin@example.com",
    phone: "0955-789-012",
  },
];

const elements = {
  jobSelect: document.querySelector("#jobSelect"),
  licenseInput: document.querySelector("#licenseInput"),
  salaryMin: document.querySelector("#salaryMin"),
  salaryMax: document.querySelector("#salaryMax"),
  rerankButton: document.querySelector("#rerankButton"),
  resultCount: document.querySelector("#resultCount"),
  jobSummary: document.querySelector("#jobSummary"),
  candidateList: document.querySelector("#candidateList"),
  modePill: document.querySelector("#modePill"),
  candidateForm: document.querySelector("#candidateForm"),
  candidateConsent: document.querySelector("#candidateConsent"),
  candidateMessage: document.querySelector("#candidateMessage"),
  employerForm: document.querySelector("#employerForm"),
  employerDisclosure: document.querySelector("#employerDisclosure"),
  employerMessage: document.querySelector("#employerMessage"),
};

elements.jobSelect.addEventListener("change", syncSelectedJob);
elements.rerankButton.addEventListener("click", renderMatches);
elements.licenseInput.addEventListener("input", updateMode);
elements.salaryMin.addEventListener("input", renderMatches);
elements.salaryMax.addEventListener("input", renderMatches);
elements.candidateForm.addEventListener("submit", handleCandidateSubmit);
elements.employerForm.addEventListener("submit", handleEmployerSubmit);

syncSelectedJob();

function syncSelectedJob() {
  const job = jobs[elements.jobSelect.value];
  elements.salaryMin.value = job.salaryMin;
  elements.salaryMax.value = job.salaryMax;
  renderMatches();
}

function getCurrentJob() {
  const baseJob = jobs[elements.jobSelect.value];

  return {
    ...baseJob,
    salaryMin: Number(elements.salaryMin.value),
    salaryMax: Number(elements.salaryMax.value),
  };
}

function renderMatches() {
  const job = getCurrentJob();
  const rankedCandidates = rankCandidates(job, candidates);

  elements.resultCount.textContent = `${rankedCandidates.length} 人`;
  elements.jobSummary.innerHTML = [
    job.title,
    job.location,
    `${formatMoney(job.salaryMin)} - ${formatMoney(job.salaryMax)}`,
    ...job.requiredSkills,
  ]
    .map((item) => `<span class="summary-chip">${item}</span>`)
    .join("");

  elements.candidateList.innerHTML = rankedCandidates
    .map((candidate) => renderCandidateCard(candidate))
    .join("");

  document.querySelectorAll("[data-approve-contact]").forEach((button) => {
    button.addEventListener("click", () => {
      const candidate = candidates.find((item) => item.id === button.dataset.approveContact);
      candidate.employerApprovedContact = !candidate.employerApprovedContact;
      renderMatches();
    });
  });

  updateMode();
}

function renderCandidateCard(candidate) {
  const contact = redactContact(candidate);
  const contactOpen = candidate.candidateApprovedContact && candidate.employerApprovedContact;
  const skillTags = candidate.matchedSkills.length
    ? candidate.matchedSkills
    : ["待補技能"];
  const actionLabel = candidate.employerApprovedContact ? "撤回企業同意" : "企業同意聯絡";

  return `
    <article class="candidate-card">
      <div class="candidate-topline">
        <div class="candidate-identity">
          <span class="avatar">${candidate.name.slice(0, 1)}</span>
          <div>
            <strong>${candidate.name}</strong>
            <span>${candidate.title}・${candidate.location}</span>
          </div>
        </div>
        <div class="score">
          <strong>${candidate.score}</strong>
          <span>match</span>
        </div>
      </div>

      <div class="scorebar" aria-label="媒合分數 ${candidate.score}">
        <span style="width: ${Math.min(candidate.score, 100)}%"></span>
      </div>

      <div class="skill-row">
        ${skillTags.map((skill) => `<span class="tag">${skill}</span>`).join("")}
      </div>

      <div class="contact-row">
        <span class="contact-pill ${contactOpen ? "open" : ""}">${contact.email}</span>
        <span class="contact-pill ${contactOpen ? "open" : ""}">${contact.phone}</span>
      </div>

      <div class="candidate-actions">
        <span class="consent-state">${getConsentText(candidate)}</span>
        <button class="ghost-button" type="button" data-approve-contact="${candidate.id}">
          ${actionLabel}
        </button>
      </div>
    </article>
  `;
}

function getConsentText(candidate) {
  if (!candidate.candidateApprovedContact) {
    return "候選人尚未同意交換聯絡資料";
  }

  if (!candidate.employerApprovedContact) {
    return "候選人已同意，等待企業確認";
  }

  return "雙方已同意交換聯絡資料";
}

function updateMode() {
  const hasLicense = elements.licenseInput.value.trim().length > 0;
  elements.modePill.textContent = hasLicense ? "許可檢核模式" : "等候名單模式";
}

function handleCandidateSubmit(event) {
  event.preventDefault();

  if (!elements.candidateConsent.checked) {
    elements.candidateMessage.textContent = "未勾選個資同意，不進入媒合。";
    return;
  }

  const formData = new FormData(elements.candidateForm);
  const name = formData.get("candidateName").toString().trim() || "New Talent";
  const skills = formData
    .get("candidateSkills")
    .toString()
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  candidates = [
    ...candidates,
    {
      id: `candidate-${Date.now()}`,
      name,
      title: "Dry Run Talent",
      location: "台灣",
      skills,
      seniority: "senior",
      expectedSalary: 110000,
      consentForMatching: true,
      candidateApprovedContact: false,
      employerApprovedContact: false,
      email: `${name.toLowerCase()}@example.com`,
      phone: "雙方同意後填寫",
    },
  ];

  elements.candidateMessage.textContent = "已加入本機 dry run 清單。";
  elements.candidateConsent.checked = false;
  renderMatches();
}

function handleEmployerSubmit(event) {
  event.preventDefault();

  if (!elements.employerDisclosure.checked) {
    elements.employerMessage.textContent = "職缺揭露未確認，暫不進入媒合。";
    return;
  }

  elements.employerMessage.textContent = "企業需求已通過 dry run 檢核。";
}

function formatMoney(value) {
  return `NT$${Number(value).toLocaleString("zh-TW")}`;
}
