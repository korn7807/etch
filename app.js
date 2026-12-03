document.addEventListener('DOMContentLoaded', () => {
  // 1. 모바일 메뉴 토글
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.querySelector('.main-nav');

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. 주요 업무 탭 전환
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach((panel) => panel.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const activePanel = document.getElementById(`panel-${target}`);
      if (activePanel) activePanel.classList.add('active');
    });
  });

  // 3. 간편 우편·소포 요금 계산기
  const mailType = document.getElementById('mailType');
  const weightRange = document.getElementById('weightRange');
  const weightDisplay = document.getElementById('weightDisplay');
  const regionGroup = document.getElementById('regionGroup');
  const regionType = document.getElementById('regionType');
  const feeOutput = document.getElementById('feeOutput');
  const feeNote = document.getElementById('feeNote');

  const weightSteps = [
    { label: '25g 이하', regular: 430, registered: 2530, parcel: 4000 },
    { label: '50g 이하', regular: 520, registered: 2620, parcel: 4000 },
    { label: '100g 이하', regular: 620, registered: 2720, parcel: 4500 },
    { label: '500g 이하', regular: 1020, registered: 3120, parcel: 5000 },
    { label: '1kg 이상', regular: 1500, registered: 3600, parcel: 6000 },
  ];

  function updateFee() {
    const type = mailType.value;
    const stepIndex = Number(weightRange.value) - 1;
    const step = weightSteps[stepIndex];

    weightDisplay.textContent = step.label;
    regionGroup.style.display = type === 'parcel' ? 'block' : 'none';

    let fee = step[type];
    let noteText = '';

    if (type === 'regular') {
      noteText = `일반우편 규격 ${step.label} 기준`;
    } else if (type === 'registered') {
      noteText = `등기우편(등기수수료 포함) ${step.label} 기준`;
    } else {
      const region = regionType.value;
      if (region === 'other') fee += 500;
      if (region === 'jeju') fee += 2500;
      const regionLabel =
        region === 'same' ? '동일 지역' : region === 'other' ? '타 지역' : '제주·도서산간';
      noteText = `창구 소포(${regionLabel}) ${step.label} 기준`;
    }

    feeOutput.textContent = `${fee.toLocaleString('ko-KR')}원`;
    feeNote.textContent = noteText;
  }

  mailType.addEventListener('change', updateFee);
  weightRange.addEventListener('input', updateFee);
  regionType.addEventListener('change', updateFee);
  updateFee();

  // 4. 등기·택배 모의 배송 조회
  const trackingInput = document.getElementById('trackingInput');
  const trackBtn = document.getElementById('trackBtn');
  const trackingResult = document.getElementById('trackingResult');
  const chipBtns = document.querySelectorAll('.chip-btn');

  const sampleTrackingData = {
    '6012345678901': {
      status: '배달완료',
      steps: [
        { time: '12-03 13:40', place: '서울강남우체국', desc: '배달완료 (수령인: 홍*동)' },
        { time: '12-03 08:15', place: '서울강남우체국', desc: '집배원 배달출발' },
        { time: '12-02 22:10', place: '동서울물류센터', desc: '발송 및 운송중' },
        { time: '12-02 15:20', place: '대전둔산우체국', desc: '우체국 창구 접수' },
      ],
    },
    '6098765432109': {
      status: '배달중',
      steps: [
        { time: '12-03 09:05', place: '부산해운대우체국', desc: '집배원 배달출발' },
        { time: '12-03 04:30', place: '부산우편집중국', desc: '도착 및 분류완료' },
        { time: '12-02 17:10', place: '서울중앙우체국', desc: '우체국 창구 접수' },
      ],
    },
  };

  function renderTracking(code) {
    const cleaned = code.trim();
    if (!cleaned) {
      trackingResult.innerHTML = '<div class="tracking-empty">운송장 번호 13자리를 입력해 주세요.</div>';
      return;
    }

    const data = sampleTrackingData[cleaned] || {
      status: '접수확인',
      steps: [
        { time: '오늘 11:20', place: '가까운 우체국', desc: '우편물 접수 완료 (모의 조회 결과)' },
        { time: '오늘 13:00', place: '우편집중국', desc: '지역 분류 이동중' },
      ],
    };

    const listHtml = data.steps
      .map(
        (s) => `
        <li>
          <span><strong>${s.place}</strong> · ${s.desc}</span>
          <span>${s.time}</span>
        </li>`
      )
      .join('');

    trackingResult.innerHTML = `
      <div class="tracking-summary">
        <strong>등기번호: ${cleaned}</strong>
        <span class="status-badge">${data.status}</span>
      </div>
      <ul class="timeline">${listHtml}</ul>
    `;
  }

  trackBtn.addEventListener('click', () => renderTracking(trackingInput.value));
  trackingInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      renderTracking(trackingInput.value);
    }
  });

  chipBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      const code = chip.dataset.code;
      trackingInput.value = code;
      renderTracking(code);
    });
  });

  // 5. FAQ 아코디언
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const qBtn = item.querySelector('.faq-question');
    qBtn.addEventListener('click', () => {
      const isOpen = item.classList.toggle('open');
      qBtn.setAttribute('aria-expanded', String(isOpen));
    });
  });
});
