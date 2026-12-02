/* ============================================
   LEXIA - Interactive scripts
   Kalkulačka odpovídá produktu Jednotlivci a domácnosti
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // FAQ accordion
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => btn.parentElement.classList.toggle('active'));
  });

  // Rozbalovací detail produktu (pro-koho.html) — "Zobrazit detail"
  document.querySelectorAll('[data-detail-toggle]').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('data-detail-toggle'));
    if (!panel) return;

    // Jednorázová úprava struktury panelu: obsah obalíme do __body
    // a nahoru vložíme lepkavou titulní lištu s tlačítkem pro skrytí.
    if (!panel.dataset.enhanced) {
      const card = btn.closest('.product-card');
      const label = card ? (card.querySelector('h2')?.textContent || 'Detail produktu') : 'Detail produktu';

      const body = document.createElement('div');
      body.className = 'product-detail__body';
      while (panel.firstChild) body.appendChild(panel.firstChild);

      const bar = document.createElement('div');
      bar.className = 'product-detail__bar';
      bar.innerHTML =
        '<span class="product-detail__bar-label"><i class="icon" data-icon="document"></i>' + label + '</span>' +
        '<button type="button" class="product-detail__bar-close">' +
        '<span class="product-detail__bar-x" aria-hidden="true">&times;</span> Skrýt detail</button>';

      panel.appendChild(bar);
      panel.appendChild(body);
      panel.dataset.enhanced = '1';

      bar.querySelector('.product-detail__bar-close').addEventListener('click', () => closeDetail(btn, panel));
    }

    btn.addEventListener('click', () => {
      if (panel.hasAttribute('hidden')) {
        openDetail(btn, panel);
      } else {
        closeDetail(btn, panel);
      }
    });
  });

  function openDetail(btn, panel) {
    panel.removeAttribute('hidden');
    btn.setAttribute('aria-expanded', 'true');
    btn.textContent = 'Skrýt detail';
    const card = btn.closest('.product-card');
    if (card) card.classList.add('is-open');
    // Scroll na úplný začátek (úvod) panelu. Odsazení pod lepkavou hlavičku
    // řeší CSS vlastnost scroll-margin-top na .product-detail, aby uživatel
    // vždy viděl úvodní věty detailu.
    requestAnimationFrame(() => {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function closeDetail(btn, panel) {
    panel.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Zobrazit detail';
    const card = btn.closest('.product-card');
    if (card) card.classList.remove('is-open');
    btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Validace povinných polí — zvýraznění a odskok na první nevyplněné
  initFormValidation();

  // Odeslání formulářů z webu.
  //
  // Tom 4. 9. 2026 — do téhle chvíle tady stál handler `form[data-demo]`, který
  // jen zavolal preventDefault(), formulář schoval a napsal „Děkujeme! Vaši
  // poptávku jsme přijali, ozveme se do 24 hodin." Nic nikam neodešlo. Takhle
  // fungovalo všech pět formulářů na ostrém webu včetně oznamovacího kanálu
  // podle zákona 171/2023 Sb.
  //
  // Poděkovat smí jen za podání, které opravdu došlo. Když odeslání selže,
  // formulář zůstane vyplněný, ukáže se chyba i náhradní kontakt a jde to
  // zkusit znovu.
  initWebForms();

  // Scroll reveal animations
  initScrollReveal();

  // Header shadow on scroll
  initHeaderScroll();

  // Subtle parallax on hero dot patterns
  initParallax();

  // Kalkulačku řeší assets/kalkulacka-katalog.js — sama se naváže na DOM.

  // Calculator wizard (multi-step)
  initCalcWizard();

  // Scroll companion - life ring se postupně sestavuje
  initScrollCompanion();

  // Carousel sekce "Lidé Lexia"
  initTestimonialsCarousel();

  // Šipky pro horizontální posouvání tabulek na mobilu (srovnání balíčků)
  initTableScroller();
});

/* ============================================
   TABLE SCROLLER - šipky pro posun široké tabulky
   Aktivuje se jen když tabulka horizontálně přetéká (mobil).
   ============================================ */
function initTableScroller() {
  document.querySelectorAll('.table-wrapper').forEach(wrapper => {
    // obal pro absolutně pozicované šipky
    const shell = document.createElement('div');
    shell.className = 'table-scroller';
    wrapper.parentNode.insertBefore(shell, wrapper);
    shell.appendChild(wrapper);

    const mkBtn = (dir) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'table-scroll-btn table-scroll-btn--' + dir + ' is-hidden';
      b.setAttribute('aria-label', dir === 'left' ? 'Posunout tabulku vlevo' : 'Posunout tabulku vpravo');
      const d = dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6';
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
      return b;
    };
    const left = mkBtn('left');
    const right = mkBtn('right');
    shell.appendChild(left);
    shell.appendChild(right);

    const step = () => Math.max(160, Math.round(wrapper.clientWidth * 0.7));
    const update = () => {
      const max = wrapper.scrollWidth - wrapper.clientWidth;
      const canScroll = max > 4;
      left.classList.toggle('is-hidden', !canScroll || wrapper.scrollLeft <= 4);
      right.classList.toggle('is-hidden', !canScroll || wrapper.scrollLeft >= max - 4);
    };

    const scrollByStep = (delta) => {
      const max = wrapper.scrollWidth - wrapper.clientWidth;
      const target = Math.max(0, Math.min(max, wrapper.scrollLeft + delta));
      // Plynulost řeší CSS (scroll-behavior: smooth na .table-wrapper);
      // přímé nastavení scrollLeft zaručí posun i tam, kde smooth není.
      wrapper.scrollLeft = target;
      update();
    };

    left.addEventListener('click', () => scrollByStep(-step()));
    right.addEventListener('click', () => scrollByStep(step()));
    wrapper.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // přepočet i po načtení fontů/obrázků (mění šířku tabulky) a s drobným zpožděním
    window.addEventListener('load', update);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
    setTimeout(update, 300);
    update();
  });
}

/* ============================================
   CALCULATOR WIZARD - kroky 1-5
   Switching mezi panely, stepper sync, sticky-summary echo
   ============================================ */
function initCalcWizard() {
  const stepper = document.querySelector('.calc-stepper');
  const panels = document.querySelectorAll('[data-step-panel]');
  if (!stepper || !panels.length) return;

  const nextBtns = document.querySelectorAll('[data-step-next]');
  const backBtns = document.querySelectorAll('[data-step-back]');
  const stateBtns = document.querySelectorAll('[data-state-show]');

  function showStep(num) {
    num = parseInt(num, 10);
    panels.forEach(p => {
      const panelN = parseInt(p.dataset.stepPanel, 10);
      p.hidden = panelN !== num;
    });
    stepper.querySelectorAll('.step').forEach(s => {
      const stepN = parseInt(s.dataset.step, 10);
      s.classList.toggle('is-active', stepN === num);
      s.classList.toggle('is-completed', stepN < num);
    });
    // Sync echo data from current calc state
    if (typeof updateSubjectBlocks === 'function') updateSubjectBlocks();
    syncEcho();
    // Poslední krok — založ smlouvu (číslo, VS) a vyber stav (platba / individuální nacenění)
    if (num === 4) finalizeContract();
    // Tom 1. 9. 2026: plynulý scroll se v prohlížeči přerušil, jakmile se
    // přepnutím panelu změnila výška stránky, a člověk zůstal u patičky
    // místo u začátku kroku. Skočit hned, až po překreslení layoutu.
    requestAnimationFrame(() => {
      const cil = stepper.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: Math.max(0, cil), behavior: 'auto' });
    });
  }

  // Poslední krok kalkulačky NEZAKLÁDÁ smlouvu — žádný backend za tím zatím
  // není. Dřív se tu číslo smlouvy i variabilní symbol vyráběly `Math.random()`
  // a stránka pak vybírala platbu do 24 hodin na skutečný účet. Peníze tedy
  // mohly dorazit pod symbolem, který neodpovídal žádné smlouvě. Do doby, než
  // sjednání pojede přes API, tu nesmí vzniknout žádné číslo.
  function finalizeContract() {}

  nextBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      showStep(btn.dataset.stepNext);
    });
  });

  backBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      showStep(btn.dataset.stepBack);
    });
  });

  // State switcher in step 5 (success / pending / custom)
  stateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.stateShow;
      document.querySelectorAll('[data-state]').forEach(card => {
        card.hidden = card.dataset.state !== target;
      });
    });
  });

  // Korespondenční adresa toggle
  const diffAddrCheck = document.getElementById('diff-address-check');
  const corrFields = document.getElementById('corr-address-fields');
  if (diffAddrCheck && corrFields) {
    diffAddrCheck.addEventListener('change', () => {
      corrFields.hidden = !diffAddrCheck.checked;
    });
  }

  // DEEP-LINK Z LANDING PAGE — ?varianta=jednotlivec|domacnost
  // Karty produktů v hero sekci na index.html předvolí variantu kalkulačky.
  const variantKey = new URLSearchParams(window.location.search).get('varianta');
  if (variantKey === 'jednotlivec' || variantKey === 'domacnost') {
    const variantRadio = document.querySelector(`input[name="variant"][value="${variantKey}"]`);
    if (variantRadio && !variantRadio.checked) {
      variantRadio.checked = true;
      variantRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  // Domácnost confirm (visible only when variant = domacnost)
  function updateHouseholdConfirm() {
    const variant = document.querySelector('input[name="variant"]:checked');
    const householdBox = document.getElementById('household-confirm');
    if (variant && householdBox) {
      householdBox.hidden = variant.value !== 'domacnost';
    }
  }
  document.querySelectorAll('input[name="variant"]').forEach(r => {
    r.addEventListener('change', updateHouseholdConfirm);
  });
  updateHouseholdConfirm();

  // Adresa nemovitosti shodná s trvalou — schová pole a přebírá adresu pojistníka
  const nemoSame = document.getElementById('nemo-same-address');
  const nemoFields = document.getElementById('nemo-address-fields');
  if (nemoSame && nemoFields) {
    nemoSame.addEventListener('change', () => {
      nemoFields.hidden = nemoSame.checked;
      syncEcho();
    });
  }

  // Adresa pojistníka v jednom řádku — používá se i u předmětu pojištění
  function fullAddressForSubject() {
    const form = document.getElementById('contract-form');
    if (!form) return '—';
    const get = name => form.querySelector(`[name="${name}"]`)?.value.trim() || '';
    const line = [
      get('street'),
      [get('zip'), get('city')].filter(Boolean).join(' ')
    ].filter(Boolean).join(', ');
    return line || '—';
  }

  // Echo: sync všechny [data-echo] elementy s aktuálním stavem kalkulačky
  function syncEcho() {
    const variant = document.querySelector('input[name="variant"]:checked');
    const period = document.querySelector('input[name="period"]:checked');
    const startDate = document.getElementById('start-date');
    const total = document.getElementById('sum-total');
    const sumPillars = document.getElementById('sum-pillars');

    const variantLabel = variant ? (variant.dataset.label || 'Jednotlivec') : 'Jednotlivec';
    const periodValue = period ? period.value : 'mesicni';
    const periodLabel = periodValue === 'rocni' ? 'ročně' : 'měsíčně';
    const totalText = total ? total.textContent : '179 Kč';

    document.querySelectorAll('[data-echo="variant"]').forEach(el => el.textContent = variantLabel);
    document.querySelectorAll('[data-echo="period"]').forEach(el => el.textContent = periodLabel);
    document.querySelectorAll('[data-echo="period-label"]').forEach(el => el.textContent = periodLabel);
    document.querySelectorAll('[data-echo="total"]').forEach(el => el.textContent = totalText);

    if (startDate) {
      const dateText = startDate.value
        ? new Date(startDate.value).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })
        : 'Bude doplněno';
      document.querySelectorAll('[data-echo="startDate"]').forEach(el => el.textContent = dateText);
    }

    // Echo z contact form — osobní údaje
    const contactForm = document.getElementById('contract-form');
    if (contactForm) {
      const get = name => {
        const el = contactForm.querySelector(`[name="${name}"]`);
        return el ? el.value.trim() : '';
      };
      const firstName = get('firstName');
      const lastName = get('lastName');
      const email = get('email');
      const phone = get('phone');
      const birth = get('birthDate');
      const street = get('street');
      const city = get('city');
      const zip = get('zip');

      // U podnikatele jméno a příjmení ve formuláři nejsou (Roman 1. 9. 2026),
      // pojistníka pojmenovává firma. Bez tohohle ukazovala rekapitulace pomlčku.
      const fullName =
        [firstName, lastName].filter(Boolean).join(' ') || get('businessName') || '—';
      const fullAddress = [
        street,
        [zip, city].filter(Boolean).join(' ')
      ].filter(Boolean).join(', ') || '—';
      const birthFormatted = birth
        ? new Date(birth).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })
        : '—';

      document.querySelectorAll('[data-echo="fullName"]').forEach(el => el.textContent = fullName);
      document.querySelectorAll('[data-echo="email"]').forEach(el => el.textContent = email || '—');
      document.querySelectorAll('[data-echo="phone"]').forEach(el => el.textContent = phone || '—');
      document.querySelectorAll('[data-echo="birthDate"]').forEach(el => el.textContent = birthFormatted);
      document.querySelectorAll('[data-echo="fullAddress"]').forEach(el => el.textContent = fullAddress);
    }

    // Rekapitulace předmětu pojištění — jen vyplněné údaje z viditelných bloků
    const subjectCard = document.getElementById('recap-subject');
    const subjectGrid = document.querySelector('[data-echo="subject-grid"]');
    if (subjectCard && subjectGrid) {
      const items = [];
      document.querySelectorAll('#subject-section .subject-block').forEach(block => {
        if (block.hidden) return;
        block.querySelectorAll('[data-subject-label]').forEach(field => {
          // Skryté vnořené bloky přeskoč; hledáme jen po hranici bloku,
          // protože celý panel kroku 2 je při rekapitulaci hidden.
          let node = field;
          while (node && node !== block) {
            if (node.hidden) return;
            node = node.parentElement;
          }
          const value = field.value.trim();
          if (value) items.push({ label: field.dataset.subjectLabel, value });
        });
      });
      // Adresa nemovitosti shodná s trvalou — doplň adresu pojistníka
      const sameAddr = document.getElementById('nemo-same-address');
      const nemoBlock = document.getElementById('subj-nemovitost');
      if (sameAddr?.checked && nemoBlock && !nemoBlock.hidden) {
        items.push({ label: 'Adresa nemovitosti', value: fullAddressForSubject() });
      }
      subjectCard.hidden = items.length === 0;
      subjectGrid.innerHTML = items.map(i => `
        <div class="recap-data-item">
          <span class="label">${i.label}</span>
          <strong>${i.value.replace(/\n/g, ', ')}</strong>
        </div>`).join('');
    }

    // Sync vybraných pilířů do rekapitulace
    if (sumPillars) {
      document.querySelectorAll('[data-echo="pillars-list"]').forEach(el => {
        el.innerHTML = sumPillars.innerHTML;
      });
    }

    // Měsíční a roční částka do rekapitulace.
    //
    // Dopočet „roční = 11× měsíční" platil, dokud byla jediná sleva „měsíc
    // zdarma". Slevový voucher (LEX-38) se u roční a měsíční platby uplatňuje
    // různě — strop celkové slevy ukusuje jen tam, kde je i měsíc zdarma —
    // takže se ta dvě čísla na sebe přepočítat nedají. Když kalkulačka zná
    // obojí ze serveru, bereme je odtud; dopočet zůstává jen jako záloha pro
    // stránky bez katalogu.
    if (total) {
      const YEARLY_MONTHS = 11;
      const num = parseInt(totalText.replace(/\D/g, ''), 10) || 0;
      const q = window.LEXIA_CALC && typeof window.LEXIA_CALC.quote === 'function'
        ? window.LEXIA_CALC.quote()
        : null;
      const monthly = q && typeof q.payableMonthlyCzk === 'number'
        ? q.payableMonthlyCzk
        : (periodValue === 'rocni' ? Math.round(num / YEARLY_MONTHS) : num);
      const yearly = q && typeof q.payableAnnualCzk === 'number'
        ? q.payableAnnualCzk
        : (periodValue === 'rocni' ? num : num * YEARLY_MONTHS);
      document.querySelectorAll('[data-echo="month-total"]').forEach(el => el.textContent = monthly.toLocaleString('cs-CZ') + ' Kč');
      document.querySelectorAll('[data-echo="year-total"]').forEach(el => el.textContent = yearly.toLocaleString('cs-CZ') + ' Kč');
    }
  }

  // Sync při změně v kalkulačce i contact formu
  document.querySelectorAll('#calc-form input, #calc-form select, #contract-form input, #contract-form select, #contract-form textarea').forEach(el => {
    el.addEventListener('change', syncEcho);
    el.addEventListener('input', syncEcho);
  });
  syncEcho();

  // ============================================
  // DEEP-LINK Z LANDING PAGE — ?produkt=...
  // Předvybere pilíře pro daný produkt a skočí rovnou na krok 2 (Vaše údaje).
  // Zákazník už jen vyplní svoje údaje; rozsah a cenu může upravit přes "Zpět ke kalkulaci".
  // ============================================
  const PRODUCTS = {
    vozidlo: {
      name: 'Právní ochrana vozidla',
      title: 'Sjednání právní ochrany vozidla',
      sub: 'Ochrana řidiče i posádky, doplněk k povinnému ručení a havarijnímu pojištění. Vyplňte své údaje a sjednejte si pojištění online. Rozsah krytí i cenu můžete kdykoliv upravit přes <strong>Zpět ke kalkulaci</strong>.',
      pillars: ['pillar_vozidla'],
    },
    bydleni: {
      name: 'Právní ochrana bydlení',
      title: 'Sjednání právní ochrany bydlení',
      sub: 'Doplněk k pojištění domácnosti i nemovitosti. Vyplňte své údaje a sjednejte si pojištění online. Rozsah krytí i cenu můžete kdykoliv upravit přes <strong>Zpět ke kalkulaci</strong>.',
      pillars: ['pillar_nemovitost'],
    },
    balicek: {
      name: 'Kompletní balíček',
      title: 'Sjednání kompletního balíčku',
      sub: 'Základní právní ochrana, bydlení i řidiči v jednom, nejvýhodnější kombinace. Vyplňte své údaje a sjednejte si pojištění online. Rozsah krytí i cenu můžete kdykoliv upravit přes <strong>Zpět ke kalkulaci</strong>.',
      pillars: ['pillar_vozidla', 'pillar_nemovitost'],
    },
  };

  const productKey = new URLSearchParams(window.location.search).get('produkt');
  const product = productKey ? PRODUCTS[productKey] : null;
  if (product) {
    // Předvyber relevantní pilíře (vyvolá přepočet ceny i .selected styly)
    product.pillars.forEach(name => {
      const cb = document.querySelector(`#calc-form input[name="${name}"]`);
      if (cb && !cb.checked) {
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Přepiš název produktu v rekapitulaci, platbě i dokončení
    document.querySelectorAll('[data-echo="product"]').forEach(el => { el.textContent = product.name; });

    // Přizpůsob hero kalkulačky
    const heroTitle = document.querySelector('.page-hero h1');
    const heroSub = document.querySelector('.page-hero p');
    if (heroTitle) heroTitle.textContent = product.title;
    if (heroSub) heroSub.innerHTML = product.sub;

    // Skoč rovnou na krok 2 — Vaše údaje
    showStep(2);
  }
}

/* ============================================
   SCROLL COMPANION — Záchranný kruh
   Postupně se "sestaví" (vyplní brand modrou) podle scroll progress
   Na konci → check + label POJIŠTĚNO
   ============================================ */
function initScrollCompanion() {
  const companion = document.querySelector('.scroll-companion');
  if (!companion) return;

  const progressRing = companion.querySelector('.progress-ring');
  const checkMark = companion.querySelector('.check-mark');
  const CIRCUMFERENCE = 251.3; // 2 * PI * 40 (poloměr 40)

  let ticking = false;

  function update() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / (docHeight * 0.88), 0), 1) : 0;

    // Zobrazit po prvním scrollu
    if (scrollY > 240) {
      companion.classList.add('visible');
    } else {
      companion.classList.remove('visible');
    }

    // Vyplnit ring proporčně k progressu
    if (progressRing) {
      progressRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));
    }

    // Check mark + label na ≥ 90 %
    if (progress >= 0.9) {
      if (checkMark) checkMark.style.strokeDashoffset = '0';
      companion.classList.add('complete');
    } else {
      if (checkMark) checkMark.style.strokeDashoffset = '40';
      companion.classList.remove('complete');
    }

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* ============================================
   TESTIMONIALS CAROUSEL — sekce "Lidé Lexia"
   Proklikávání mezi jednotlivými lidmi
   ============================================ */
function initTestimonialsCarousel() {
  const carousel = document.querySelector('[data-testimonials]');
  if (!carousel) return;

  const track = carousel.querySelector('.testimonials-track');
  const slides = Array.from(carousel.querySelectorAll('.testimonial'));
  const dotsWrap = carousel.querySelector('[data-testimonials-dots]');
  const prevBtn = carousel.querySelector('[data-testimonials-prev]');
  const nextBtn = carousel.querySelector('[data-testimonials-next]');
  if (!track || slides.length === 0) return;

  let index = 0;

  // Vytvoř tečky podle počtu lidí
  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'testimonials-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Osoba ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => {
      const active = di === index;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    slides.forEach((s, si) => s.setAttribute('aria-hidden', si === index ? 'false' : 'true'));
  }

  prevBtn && prevBtn.addEventListener('click', () => goTo(index - 1));
  nextBtn && nextBtn.addEventListener('click', () => goTo(index + 1));

  goTo(0);
}

/* ============================================
   VALIDACE FORMULÁŘŮ
   Prohlížeč sám odeslání zablokuje, my navíc pole zčervenáme
   a odscrollujeme na první nevyplněné.
   ============================================ */
function initFormValidation() {
  // Obal pole, který se má zvýraznit (kvůli radiům a checkboxům v kartách)
  function fieldWrap(el) {
    return el.closest('.form-group, .claim-field, .claim-card, .report-file, .form-row') || el.parentElement;
  }

  function mark(el) {
    el.classList.add('is-invalid');
    const wrap = fieldWrap(el);
    if (wrap) wrap.classList.add('is-invalid');
  }

  function clear(el) {
    if (!el || !el.classList) return;
    el.classList.remove('is-invalid');
    const wrap = fieldWrap(el);
    if (wrap && !wrap.querySelector('.is-invalid')) wrap.classList.remove('is-invalid');
  }

  document.querySelectorAll('form').forEach(form => {
    let first = null;

    // 'invalid' se v prohlížeči spustí pro každé neprošlé pole při odeslání
    form.addEventListener('invalid', e => {
      const el = e.target;
      mark(el);
      if (!first) {
        first = el;
        // Odskok pod sticky hlavičku, ať je pole opravdu vidět
        const header = document.querySelector('.header');
        const offset = (header ? header.offsetHeight : 0) + 24;
        const top = el.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
        setTimeout(() => el.focus({ preventScroll: true }), 320);
      }
      // Po doběhnutí série 'invalid' událostí se počítadlo resetuje
      setTimeout(() => { first = null; }, 0);
    }, true);

    // Jakmile uživatel pole opraví, červená zmizí
    ['input', 'change'].forEach(evt => {
      form.addEventListener(evt, e => {
        const el = e.target;
        if (el.checkValidity && el.checkValidity()) clear(el);
        // radia sdílí jméno — vyčistit celou skupinu
        if (el.type === 'radio' && el.name) {
          form.querySelectorAll(`input[name="${el.name}"]`).forEach(r => clear(r));
        }
      }, true);
    });
  });
}

/* ============================================
   SCROLL REVEAL — IntersectionObserver
   Auto-tagne hlavní bloky a postupně je odhaluje
   ============================================ */
function initScrollReveal() {
  // Selektory které dostanou .reveal automaticky
  const autoSelectors = [
    '.section-header',
    '.card',
    '.target-card',
    '.testimonial',
    '.step',
    '.price-card',
    '.faq-item',
    '.cta-banner',
    '.stat-card',
    '.steps',
    '.hero-stats',
    '.hero-card',
  ];

  autoSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, idx) => {
      if (el.classList.contains('reveal') || el.classList.contains('reveal-left') || el.classList.contains('reveal-right')) return;
      // Workflow steps mají vlastní reveal logiku (step--workflow / steps--workflow)
      if (el.classList.contains('step--workflow') || el.classList.contains('steps--workflow')) return;
      // Carousel slides (Lidé Lexia) jsou off-screen — reveal by je nechal skryté
      if (el.closest('.testimonials-track')) return;
      el.classList.add('reveal');
      // Stagger pro sourozence ve stejném rodiči
      const delayIdx = Math.min((idx % 6) + 1, 6);
      el.classList.add(`reveal-d${delayIdx}`);
    });
  });

  // Hero text - jemný slide z leva, vizuál z prava
  const heroGrid = document.querySelector('.hero-grid');
  if (heroGrid) {
    const cols = heroGrid.children;
    if (cols[0] && !cols[0].classList.contains('reveal-left')) cols[0].classList.add('reveal-left');
    if (cols[1] && !cols[1].classList.contains('reveal-right')) cols[1].classList.add('reveal-right');
  }

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .step--workflow, .steps--workflow').forEach(el => el.classList.add('in-view'));
    return;
  }

  // Triggeruje DŘÍVE — element se zobrazí ještě před tím, než plně najede do viewportu
  // rootMargin: '0px 0px 200px 0px' = trigger 200px PŘED vstupem do viewportu (zdola)
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px 200px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .step--workflow, .steps--workflow').forEach(el => observer.observe(el));
}

/* ============================================
   HEADER SCROLL — shadow & background change
   ============================================ */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (window.scrollY > 8) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ============================================
   PARALLAX — jemný pohyb dot patternu v hero
   ============================================ */
function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = document.querySelector('.hero, .page-hero');
  if (!hero) return;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const heroRect = hero.getBoundingClientRect();
      // Aktivuje se jen dokud je hero viditelné
      if (heroRect.bottom > 0) {
        const offset = y * 0.18;
        hero.style.setProperty('--parallax-y', `${offset}px`);
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ============================================
   KALKULAČKA
   Pilíře i ceny řeší assets/kalkulacka-katalog.js — ptá se katalogu
   a oceňovacího enginu LEXIA. Ceník se sem NEVRACÍ: dokud tu byl,
   rozešel se s tím, co se prodává (vozidla 129 vs 79 Kč, „další
   nemovitost" pevnou sazbou místo slevy 40 %).
   ============================================ */

/* ============================================
   PŘEDMĚT POJIŠTĚNÍ (krok 2)
   Bloky se zobrazují podle pilířů a doplňků vybraných v kroku 1.
   ============================================ */
window.updateSubjectBlocks = updateSubjectBlocks;
function updateSubjectBlocks() {
  // Roman 1. 9. 2026 (LEX-30): krok 2 vykresluje kalkulačka z katalogu —
  // karty objektů podle vybraných pilířů a specifikace polí, ne natvrdo psané
  // bloky. Tady se jen předá slovo; bez katalogové kalkulačky sekce zůstane
  // schovaná a navigace přejde na rekapitulaci rovnou.
  if (window.LEXIA_CALC && typeof window.LEXIA_CALC.renderSubject === 'function') {
    window.LEXIA_CALC.renderSubject();
    return;
  }
  const section = document.getElementById('subject-section');
  if (section) section.hidden = true;
  const fallbackNav = document.getElementById('subject-fallback-nav');
  if (fallbackNav) fallbackNav.hidden = false;
}


/**
 * Cloudflare Turnstile (spam). Skript se načte až u první stránky s formulářem,
 * widget je v režimu `interaction-only` (nevidět, dokud by nebyla potřeba
 * interakce), takže nehýbe rozložením. Token jde na server v hlavičce
 * `X-Turnstile-Token`. Nenačte-li se Cloudflare (blokátor), formulář se odešle
 * bez tokenu s hlavičkou `X-Turnstile-Stav: nenacteno` a server ho propustí.
 */
const TURNSTILE_SITE_KEY = window.LEXIA_TURNSTILE_SITE_KEY || '0x4AAAAAAGchNTBAO6TsodDp';
let turnstileNacteni = null;

function nactiTurnstile() {
  if (turnstileNacteni) return turnstileNacteni;
  turnstileNacteni = new Promise((resolve) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve(window.turnstile || null);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });
  return turnstileNacteni;
}

// Jak dlouho se při odeslání čeká na skript Cloudflare a na token. Když se
// objeví ověření, které musí návštěvník potvrdit sám, čeká se déle.
const TURNSTILE_CEKANI_MS = 10000;
const TURNSTILE_CEKANI_INTERAKCE_MS = 120000;

/**
 * Vrátí { token(), reset(), nacteno(), zviditelni() } pro formulář.
 *
 * `token()` nikdy nezůstane viset: na skript i na token čeká nejvýš ~10 s
 * (při viditelném ověření nejvýš 2 min) a pak vrátí prázdný řetězec.
 */
function initTurnstile(form) {
  // Obal má nulovou výšku, dokud Cloudflare nepotřebuje, aby návštěvník něco
  // potvrdil — pak se roztáhne, ať ověření nepřekrývá okolí a jde vyřešit.
  const misto = document.createElement('div');
  misto.setAttribute('data-no-edit', '');
  const SKRYTE = 'height:0;overflow:visible;margin:0;';
  const VIDITELNE = 'margin:14px 0 0;';
  misto.style.cssText = SKRYTE;
  const napoveda = document.createElement('p');
  napoveda.textContent = 'Potvrďte prosím, že nejste robot.';
  napoveda.style.cssText = 'margin:0 0 8px;font-size:14px;';
  napoveda.hidden = true;
  const cil = document.createElement('div');
  misto.append(napoveda, cil);
  form.appendChild(misto);

  let id = null;
  let hotovo = null;
  let interakce = false;
  let vzdyViditelne = false;

  const ukaz = (ano) => {
    misto.style.cssText = ano || vzdyViditelne ? VIDITELNE : SKRYTE;
    napoveda.hidden = !ano;
    if (ano && hotovo) {
      try { misto.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { /* nic */ }
    }
  };

  const vykresli = (ts) => {
    id = ts.render(cil, {
      sitekey: TURNSTILE_SITE_KEY,
      appearance: vzdyViditelne ? 'always' : 'interaction-only',
      execution: 'render',
      language: 'cs',
      callback: (t) => { if (hotovo) hotovo(t); },
      'before-interactive-callback': () => { interakce = true; ukaz(true); },
      'after-interactive-callback': () => { interakce = false; ukaz(false); },
    });
  };

  const start = nactiTurnstile().then((ts) => {
    if (!ts) return null;
    try { vykresli(ts); } catch (_) { return null; }
    return ts;
  });

  return {
    async token() {
      const ts = await Promise.race([
        start,
        new Promise((r) => setTimeout(() => r(null), TURNSTILE_CEKANI_MS)),
      ]);
      if (!ts || id === null) return '';
      try {
        const propadly = typeof ts.isExpired === 'function' && ts.isExpired(id);
        const hned = propadly ? '' : ts.getResponse(id);
        if (hned) return hned;
        if (propadly) ts.reset(id);
      } catch (_) { return ''; }
      return new Promise((resolve) => {
        const zacatek = Date.now();
        let t = null;
        const konec = (v) => { clearTimeout(t); hotovo = null; resolve(v || ''); };
        const hlidej = () => {
          // Návštěvník právě řeší viditelné ověření: nechat mu čas.
          if (interakce && Date.now() - zacatek < TURNSTILE_CEKANI_INTERAKCE_MS) {
            t = setTimeout(hlidej, 1000);
            return;
          }
          konec('');
        };
        t = setTimeout(hlidej, TURNSTILE_CEKANI_MS);
        hotovo = konec;
        if (interakce) ukaz(true);
      });
    },
    reset() {
      if (window.turnstile && id !== null) { try { window.turnstile.reset(id); } catch (_) { /* nic */ } }
    },
    /** Jestli se skript Cloudflare vůbec načetl (blokátor, firemní síť). */
    nacteno() {
      return !!window.turnstile;
    },
    /** Po zamítnutí serverem: widget ukázat natrvalo, ať je vidět, co se děje. */
    zviditelni() {
      if (vzdyViditelne || !window.turnstile || id === null) return;
      vzdyViditelne = true;
      try {
        window.turnstile.remove(id);
        id = null;
        interakce = false;
        ukaz(false);
        vykresli(window.turnstile);
      } catch (_) { /* nic */ }
    },
  };
}

/**
 * Formuláře na webu: odešle je na náš server, který je předá do drAIve.
 *
 * Přes vlastní server schválně. drAIve pouští přes CORS jen *.lexia.cz, takže
 * přímé volání z prohlížeče by fungovalo na ostrém webu a mlčky padalo na
 * railwayovém náhledu i na localhostu, tedy přesně tam, kde se to před
 * nasazením zkouší.
 */
function initWebForms() {
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const druh = form.getAttribute('data-form');
    const prilohy = initPrilohy(form, druh);
    const turnstile = initTurnstile(form);

    // LEX-76 — pole s termínem se ukáže až u odpovědi „Ano" a je pak povinné.
    // Minulé datum kalendář nenabídne: „do kdy" nikdy neleží za námi.
    const obalTerminu = form.querySelector('[data-deadline-date]');
    const termin = form.querySelector('[name="deadlineDate"]');
    if (obalTerminu && termin) {
      termin.min = new Date().toISOString().slice(0, 10);
      form.querySelectorAll('[name="deadline"]').forEach((radio) => {
        radio.addEventListener('change', () => {
          const ano = radio.value === 'ano' && radio.checked;
          obalTerminu.hidden = !ano;
          termin.required = ano;
          if (!ano) termin.value = '';
        });
      });
    }

    // Hlášení pojistné události má vlastní cestu: v drAIve zakládá případ
    // a bere přílohy, takže jde na `legal-aid-request`, ne na obecný
    // formulářový endpoint. Pole se jmenují podle jeho DTO.
    const jePripad = druh === 'pripad';
    const cil = jePripad ? '/api/zadost-o-pravni-pomoc' : '/api/formular';
    const val = (n) => (form.querySelector('[name="' + n + '"]') || {}).value || '';
    const btn = form.querySelector('button[type="submit"]');
    const puvodniText = btn ? btn.textContent : '';

    function sestavData(bezPriloh) {
      const fd = new FormData();
      if (!jePripad) fd.append('kind', druh);
      fd.append('firstName', val('firstname'));
      fd.append('lastName', val('lastname'));
      if (val('email')) fd.append('email', val('email'));
      fd.append('phone', val('phone'));
      fd.append('website', val('website'));
      if (jePripad) {
        if (val('company')) fd.append('companyName', val('company'));
        fd.append('policyNumber', val('policy'));
        const lhuta = form.querySelector('[name="deadline"]:checked');
        fd.append('deadline', lhuta ? lhuta.value : 'nevim');
        // LEX-76 — termín lhůty posíláme jen u „Ano"; drAIve z něj plní lhůtu
        // na případu a likvidátorovi svítí v přehledu hlášení.
        const termin = form.querySelector('[name="deadlineDate"]');
        if (lhuta && lhuta.value === 'ano' && termin && termin.value) {
          fd.append('deadlineDate', termin.value);
        }
        fd.append('description', val('description'));
      } else {
        if (val('topic')) fd.append('subject', val('topic'));
        fd.append('message', val('message') || val('description'));
      }
      // Posílá se seznam, ne `input.files`: v prohlížeči bez DataTransfer drží
      // pole jen poslední výběr.
      if (!bezPriloh) {
        for (const f of prilohy ? prilohy.soubory() : []) fd.append('files', f, f.name);
      }
      return fd;
    }

    function ukazPodekovani(bezPriloh, odpoved) {
      const wrapper = form.parentElement;
      const success = document.createElement('div');
      success.setAttribute('role', 'status');
      success.tabIndex = -1;
      success.style.cssText = 'background: #D1FAE5; color: #065F46; padding: 18px; border-radius: 12px; text-align: center; font-weight: 600;';
      if (bezPriloh) {
        // Přílohy nedorazily — klient musí vědět, kam je poslat a jak je
        // spárujeme s žádostí. Údaje z formuláře jdou jen přes textContent.
        const cislo = odpoved && (odpoved.referenceNumber || odpoved.reference);
        const odkaz = document.createElement('a');
        odkaz.href = 'mailto:' + EMAIL_PRO_PRILOHY;
        odkaz.textContent = EMAIL_PRO_PRILOHY;
        odkaz.style.cssText = 'color:#065F46;font-weight:700;overflow-wrap:anywhere';
        let pripis = '.';
        if (cislo) pripis = ' a uveďte v něm číslo žádosti ' + String(cislo) + '.';
        else if (jePripad && val('policy')) pripis = ' a uveďte v něm číslo pojistné smlouvy ' + val('policy') + '.';
        success.append(
          'Děkujeme. Vaši žádost jsme přijali, zatím bez příloh. Přílohy nám prosím pošlete e-mailem na ',
          odkaz,
          pripis,
        );
      } else {
        success.textContent = 'Děkujeme. Vaši žádost jsme úspěšně přijali.';
      }
      form.style.display = 'none';
      // LEX-76 (Petra 29. 9. 2026): po odeslání už podnadpis „Online formulář
      // pro nahlášení škodní události" nedává smysl — formulář tam není.
      if (jePripad) {
        const podnadpis = document.querySelector('.claim-head p');
        if (podnadpis) podnadpis.hidden = true;
      }
      wrapper.appendChild(success);
      if (bezPriloh) success.focus();
    }

    async function odeslat(bezPriloh, tlacitko) {
      const puvodni = tlacitko ? tlacitko.textContent : '';
      if (btn) btn.disabled = true;
      // Box s tlačítkem „Odeslat bez příloh" zůstane, dokud není výsledek —
      // jinak by klient přišel o hlášku i o stav „Odesílám…".
      if (tlacitko) { tlacitko.disabled = true; tlacitko.textContent = 'Odesílám…'; } else zrusChybu(form);
      const soubory = bezPriloh || !prilohy ? [] : prilohy.soubory();

      try {
        const vysledek = await odesliSOpakovanim(cil, () => sestavData(bezPriloh), turnstile);
        const res = vysledek.res;
        if (!res.ok) {
          // Náš server označí zamítnutí ověřením Turnstile (`kod`), ať klient
          // dostane srozumitelnou hlášku a ne obecnou chybu.
          const telo = await res.json().catch(() => null);
          const overeni = !!(telo && telo.kod === 'turnstile');
          throw Object.assign(
            new Error(String(res.status) + (overeni ? ' turnstile' : '')),
            { pokus: vysledek.pokus, overeni },
          );
        }
        const odpoved = await res.json().catch(() => null);
        ukazPodekovani(bezPriloh, odpoved);
      } catch (err) {
        nahlasChybuOdeslani(druh, err, soubory, bezPriloh);
        // LEX-147 — dvakrát se nepodařilo ani dostat odpověď a žádost nese
        // přílohy: nabídnout odeslání bez nich, ať případ nepropadne. Jen
        // u hlášení případu — oznamovací kanál (171/2023 Sb.) nesmí posílat
        // důkazy do obecné schránky, tam zůstane jen opakování a hlášení chyby.
        const nabidnout = jePripad && err && err.sitova && soubory.length > 0;
        if (err && err.overeni) turnstile.zviditelni();
        ukazChybu(form, {
          overeni: !!(err && err.overeni),
          sitova: !!(err && err.sitova),
          sondaOk: err ? err.sondaOk : null,
          bezPriloh: nabidnout ? (t) => odeslat(true, t) : null,
        });
        if (btn) { btn.disabled = false; btn.textContent = puvodniText; }
        if (tlacitko && tlacitko.isConnected) { tlacitko.disabled = false; tlacitko.textContent = puvodni; }
      }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // LEX-147 — přílohy se kopírují do paměti hned po výběru; počkat, než
      // se kopírování dokončí, ať neodejde žádost bez poslední přidané přílohy.
      if (prilohy) await prilohy.pripraveno();
      // Přes limit nepouštět: drAIve by žádost odmítl a klient by viděl jen
      // obecnou chybu. U seznamu příloh je napsané, co odebrat.
      if (prilohy && prilohy.prekrocen()) {
        prilohy.ukaz();
        return;
      }
      if (btn) btn.textContent = 'Odesílám…';
      await odeslat(false, null);
    });
  });
}

/**
 * LEX-147 — odeslání s jedním opakováním.
 *
 * Opakuje se jen tehdy, když prohlížeč nedostal žádnou odpověď (`fetch`
 * odmítne, typicky „TypeError: Failed to fetch"). Odpověď serveru — i 4xx
 * nebo 5xx — se vrací hned, bez opakování: druhé odeslání by mohlo založit
 * žádost dvakrát a na chybě ve formuláři nic nezmění.
 *
 * Když selže i druhý pokus, zkusí se malý dotaz bez příloh (`/api/ping`).
 * Projde-li, cesta k serveru funguje a odeslání zastavily přílohy (antivirus,
 * firemní síť, rozšíření prohlížeče); neprojde-li, je venku síť.
 */
const PRODLEVA_OPAKOVANI_MS = 1500;
// Schránka pro hlášení případů (do ní drAIve posílá i žádosti z formuláře).
const EMAIL_PRO_PRILOHY = 'pravnipomoc@lexia.cz';

async function odesliSOpakovanim(cil, sestav, turnstile) {
  // Token je jednorázový: po každém pokusu se widget resetuje a druhý pokus
  // si vyžádá nový.
  const posli = async () => {
    const headers = {};
    const token = turnstile ? await turnstile.token() : '';
    if (token) headers['X-Turnstile-Token'] = token;
    // Skript Cloudflare se nenačetl (blokátor, firemní síť): říct to serveru,
    // ať žádost nezahodí — klient za to nemůže.
    else if (turnstile && !turnstile.nacteno()) headers['X-Turnstile-Stav'] = 'nenacteno';
    try {
      return await fetch(cil, { method: 'POST', body: sestav(), headers });
    } finally {
      if (turnstile) turnstile.reset();
    }
  };
  try {
    return { res: await posli(), pokus: 1 };
  } catch (_) {
    await new Promise((r) => setTimeout(r, PRODLEVA_OPAKOVANI_MS));
  }
  try {
    return { res: await posli(), pokus: 2 };
  } catch (err) {
    const chyba = err instanceof Error ? err : new Error(String(err));
    throw Object.assign(chyba, { sitova: true, pokus: 2, sondaOk: await sondaSpojeni() });
  }
}

async function sondaSpojeni() {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const casovac = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
  try {
    const res = await fetch('/api/ping?t=' + Date.now(), {
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined,
    });
    return res.ok;
  } catch (_) {
    return false;
  } finally {
    if (casovac) clearTimeout(casovac);
  }
}

// Petra 4. 9. 2026 (LEX-60) — po nahrání více souborů byly přílohy „jeden
// balík": nebylo vidět, co je přiložené ani kolik to váží, a omylem vybraný
// soubor šel odebrat jen se všemi ostatními. Každý soubor má teď vlastní řádek
// s názvem, velikostí a tlačítkem Odebrat a další soubory jde přidávat
// postupně. Limity jsou ty, které formuláře uvádějí a drAIve přijme.
const LIMITY_PRILOH = {
  pripad: { maxSouboru: 10, maxBajtu: 20 * 1024 * 1024 },
  oznameni: { maxSouboru: 10, maxBajtu: 7 * 1024 * 1024 },
};

const cisloCz = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1 });

function velikostSouboru(bajty) {
  if (bajty < 1024) return bajty + ' B';
  if (bajty < 1024 * 1024) return Math.round(bajty / 1024) + ' kB';
  return cisloCz.format(bajty / (1024 * 1024)) + ' MB';
}

function pocetSouboru(n) {
  return n + ' ' + (n === 1 ? 'soubor' : n >= 2 && n <= 4 ? 'soubory' : 'souborů');
}

function initPrilohy(form, druh) {
  const input = form.querySelector('input[type="file"]');
  if (!input) return null;
  const limit = LIMITY_PRILOH[druh] || LIMITY_PRILOH.pripad;
  const vybrane = [];

  const seznam = document.createElement('div');
  seznam.className = 'file-list';
  seznam.setAttribute('aria-live', 'polite');
  seznam.setAttribute('data-no-edit', '');
  input.insertAdjacentElement('afterend', seznam);

  const soucet = () => vybrane.reduce((s, f) => s + f.size, 0);
  const prekrocen = () => soucet() > limit.maxBajtu;

  // Nativní pole si pamatuje jen poslední výběr. Přepíšeme mu obsah na celý
  // seznam, ať ukazuje totéž co seznam. Kde to prohlížeč neumí, odesílá se
  // stejně ze seznamu.
  function srovnejPole() {
    try {
      const dt = new DataTransfer();
      vybrane.forEach((f) => dt.items.add(f));
      input.files = dt.files;
    } catch (_) { /* starší prohlížeč */ }
  }

  function radek(text, trida) {
    const p = document.createElement('p');
    p.className = trida;
    p.textContent = text;
    return p;
  }

  function vykresli(hlaska) {
    seznam.textContent = '';
    if (vybrane.length) {
      const ul = document.createElement('ul');
      vybrane.forEach((f, i) => {
        const li = document.createElement('li');
        const nazev = document.createElement('span');
        nazev.className = 'file-name';
        nazev.textContent = f.name;
        nazev.title = f.name;
        const vel = document.createElement('span');
        vel.className = 'file-size';
        vel.textContent = velikostSouboru(f.size);
        const odebrat = document.createElement('button');
        odebrat.type = 'button';
        odebrat.className = 'file-remove';
        odebrat.textContent = 'Odebrat';
        odebrat.setAttribute('aria-label', 'Odebrat soubor ' + f.name);
        odebrat.addEventListener('click', () => {
          vybrane.splice(i, 1);
          srovnejPole();
          vykresli();
          input.focus();
        });
        li.append(nazev, vel, odebrat);
        ul.appendChild(li);
      });
      seznam.appendChild(ul);
      seznam.appendChild(prekrocen()
        ? radek('Celkem ' + velikostSouboru(soucet()) + ', povoleno je nejvýše ' +
            velikostSouboru(limit.maxBajtu) + '. Odeberte prosím některý soubor.', 'file-total is-over')
        : radek('Celkem ' + pocetSouboru(vybrane.length) + ', ' + velikostSouboru(soucet()) +
            ' z ' + velikostSouboru(limit.maxBajtu) + '.', 'file-total'));
    }
    if (hlaska) seznam.appendChild(radek(hlaska, 'file-total is-over'));
  }

  // Výběry se zpracují jeden po druhém: kopie do paměti je asynchronní
  // a dva rychlé výběry za sebou se nesmí předběhnout.
  let nacitani = Promise.resolve();

  async function pridej(nove) {
    let hlaska = '';
    for (const f of nove) {
      const uzJe = vybrane.some((v) =>
        v.name === f.name && v.size === f.size && v.lastModified === f.lastModified);
      if (uzJe) continue;
      if (vybrane.length >= limit.maxSouboru) {
        hlaska = 'Přiložit lze nejvýše ' + pocetSouboru(limit.maxSouboru) + '.';
        break;
      }
      try {
        vybrane.push(await kopieVPameti(f));
      } catch (_) {
        hlaska = 'Soubor „' + f.name + '“ se nepodařilo načíst. Zavřete ho prosím ' +
          'v programu, ve kterém je otevřený, a přiložte ho znovu.';
      }
    }
    srovnejPole();
    vykresli(hlaska);
  }

  input.addEventListener('change', () => {
    const nove = Array.from(input.files || []);
    nacitani = nacitani.then(() => pridej(nove)).catch(() => {});
  });

  return {
    soubory: () => vybrane.slice(),
    pripraveno: () => nacitani,
    prekrocen,
    ukaz: () => seznam.scrollIntoView({ block: 'center', behavior: 'smooth' }),
  };
}

/**
 * LEX-147 (22. 10. 2026) — kopie přílohy v paměti, pořízená hned při výběru.
 *
 * Prohlížeč si u vybraného souboru drží jen odkaz na disk a obsah čte až při
 * odeslání. Když se soubor mezitím změní (klient ho upraví a uloží ve Wordu,
 * přepíše ho synchronizace OneDrivu) nebo zmizí, Chrome celé odeslání zruší
 * ještě před odchodem („TypeError: Failed to fetch") — na server nedorazí nic
 * a klient vidí jen obecnou chybu. Přesně tak 22. 10. nedošlo hlášení s pěti
 * přílohami: v logu Railway po něm není ani jeden POST. Kopie v paměti na
 * pozdější změny na disku nereaguje; limit 20 MB celkem ji drží malou.
 */
async function kopieVPameti(f) {
  if (typeof File !== 'function' || typeof f.arrayBuffer !== 'function') return f;
  const data = await f.arrayBuffer();
  return new File([data], f.name, { type: f.type, lastModified: f.lastModified });
}

/**
 * LEX-147 — když odeslání selže, dá prohlížeč vědět našemu serveru (jen
 * technické údaje, nic z formuláře). Požadavek, který prohlížeč zruší dřív,
 * než odejde, v HTTP logu jinak nezanechá žádnou stopu.
 */
function nahlasChybuOdeslani(druh, err, soubory, bezPriloh) {
  try {
    const data = JSON.stringify({
      druh,
      chyba: (err && err.name) || '',
      zprava: String((err && err.message) || '').slice(0, 200),
      souboru: soubory.length,
      bajtu: soubory.reduce((s, f) => s + f.size, 0),
      online: navigator.onLine,
      // kolikátý pokus selhal a jak dopadl dotaz bez příloh (null = neběžel)
      pokus: (err && err.pokus) || 1,
      sondaOk: err && typeof err.sondaOk === 'boolean' ? err.sondaOk : null,
      bezPriloh: !!bezPriloh,
    });
    navigator.sendBeacon('/api/chyba-formulare', new Blob([data], { type: 'application/json' }));
  } catch (_) { /* hlášení chyby nesmí shodit formulář */ }
}

function zrusChybu(form) {
  const old = form.querySelector('.form-send-error');
  if (old) old.remove();
}

function ukazChybu(form, moznosti) {
  const m = moznosti || {};
  zrusChybu(form);
  const box = document.createElement('div');
  box.className = 'form-send-error';
  box.setAttribute('role', 'alert');
  box.tabIndex = -1;
  box.style.cssText = 'background:#FEE2E2;color:#991B1B;padding:14px;border-radius:12px;margin-top:14px;font-size:14px;line-height:1.5;overflow-wrap:anywhere';
  const mail = '<a href="mailto:info@lexia.cz" style="color:#991B1B;font-weight:600">info@lexia.cz</a>';
  if (m.bezPriloh) {
    // LEX-147 — dvakrát bez odpovědi a s přílohami. Podle sondy rozlišit,
    // jestli vázne síť, nebo jen přílohy, a nabídnout odeslání bez nich.
    box.innerHTML = (m.sondaOk
      ? 'Zprávu se nepodařilo odeslat ani na druhý pokus. Spojení s naším serverem přitom funguje, ' +
        'takže odeslání nejspíš zastavily přílohy – může je blokovat například antivirus nebo firemní síť. '
      : 'Zprávu se nepodařilo odeslat ani na druhý pokus. Vypadá to, že se přerušilo připojení ' +
        'k internetu – zkontrolujte ho prosím a zkuste to znovu. ') +
      'Žádost můžete odeslat také bez příloh a přílohy nám poslat e-mailem na ' +
      '<a href="mailto:' + EMAIL_PRO_PRILOHY + '" style="color:#991B1B;font-weight:600">' + EMAIL_PRO_PRILOHY + '</a>' +
      '. Vyplněné údaje zůstávají ve formuláři.';
    const akce = document.createElement('div');
    akce.style.cssText = 'margin-top:12px';
    const tl = document.createElement('button');
    tl.type = 'button';
    tl.className = 'btn btn-outline btn-sm';
    tl.style.cssText = 'max-width:100%;white-space:normal';
    tl.textContent = 'Odeslat bez příloh';
    tl.addEventListener('click', () => m.bezPriloh(tl));
    akce.appendChild(tl);
    box.appendChild(akce);
  } else if (m.overeni) {
    box.innerHTML = 'Zprávu se nepodařilo odeslat, protože se nezdařilo ověření, že nejste robot. ' +
      'Zkuste ji prosím odeslat znovu – pokud se u formuláře objeví ověřovací pole, nejdřív ho potvrďte. ' +
      'Kdyby to nešlo, napište nám na ' + mail +
      ' nebo zavolejte na +420 465 465 465. Vyplněné údaje zůstávají ve formuláři.';
  } else {
    box.innerHTML = 'Zprávu se nepodařilo odeslat. ' +
      (m.sitova && m.sondaOk === false
        ? 'Vypadá to, že se přerušilo připojení k internetu – zkontrolujte ho prosím a zkuste to znovu, nebo nám napište na '
        : 'Zkuste to prosím znovu, nebo nám napište na ') +
      mail + ' nebo zavolejte na +420 465 465 465. Vyplněné údaje zůstávají ve formuláři.';
  }
  form.appendChild(box);
  // Chyba se objeví pod tlačítkem, často mimo obrazovku — přesunout na ni
  // fokus, ať ji čtečka přečte a klient ji uvidí.
  box.focus({ preventScroll: true });
  box.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
