/**
 * TempahPro — Multi-Business Booking Platform
 * 1. Pemilik Perniagaan (Admin) daftar perniagaan & pakej perkhidmatan.
 * 2. Pelanggan pilih perniagaan berdaftar dalam 1 platform dan buat tempahan terus khusus untuk perniagaan tersebut.
 * 3. Semua data disimpan di awan (Supabase) & boleh diakses dari mana-mana peranti.
 */
(function () {
  'use strict';

  const CATEGORY_META = {
    salon: { label: 'Salon Rambut & Barbershop', icon: 'scissors', noteLabel: 'Pilihan Staf / Nota Gaya Rambut', notePlaceholder: 'Cth: Ruang muslimah, stylist Farah, rambut paras bahu...' },
    kecantikan: { label: 'Pusat Kecantikan & Spa', icon: 'sparkles', noteLabel: 'Jenis Kulit / Permintaan Rawatan', notePlaceholder: 'Cth: Kulit sensitif, terapis wanita, pakej pengantin...' },
    bengkel: { label: 'Bengkel Kenderaan & Auto', icon: 'wrench', noteLabel: 'Model Kereta, No. Plat & Masalah', notePlaceholder: 'Cth: Honda Civic FC (VJK 4421), semak pad brek depan...' },
    homestay: { label: 'Homestay, Chalet & Villa', icon: 'home', noteLabel: 'Bilangan Tetamu & Anggaran Masa Tiba', notePlaceholder: 'Cth: 6 dewasa 2 kanak-kanak, tiba jam 3:30 ptg, perlukan set BBQ...' },
    klinik: { label: 'Klinik Perubatan & Pergigian', icon: 'stethoscope', noteLabel: 'Simptom / Keperluan Pemeriksaan', notePlaceholder: 'Cth: Pemeriksaan berkala, scaling gigi, temujanji doktor wanita...' },
    fisioterapi: { label: 'Fisioterapi, Bekam & Tradisional', icon: 'heart-pulse', noteLabel: 'Bahagian Sakit / Permintaan Terapis', notePlaceholder: 'Cth: Sakit bahu kanan, terapis lelaki/wanita...' },
    fotografi: { label: 'Studio Fotografi & Videografi', icon: 'camera', noteLabel: 'Tema, Bilangan Orang & Keperluan', notePlaceholder: 'Cth: Potret keluarga 5 orang, latar belakang putih/krim...' },
    cuci_kereta: { label: 'Cuci Kereta & Detailing', icon: 'car', noteLabel: 'Jenis Kenderaan & No. Plat', notePlaceholder: 'Cth: Perodua Ativa (VAB 1234), cuci dalaman & wax...' },
    butik_pengantin: { label: 'Butik Pengantin & Andaman', icon: 'crown', noteLabel: 'Tarikh Majlis & Keperluan Fitting', notePlaceholder: 'Cth: Majlis 20 Mei, fitting busana nikah & sanding...' },
    katering: { label: 'Katering, Restoran & Meja', icon: 'utensils', noteLabel: 'Bilangan Pax / Permintaan Menu', notePlaceholder: 'Cth: 8 orang dewasa, kerusi bayi, alahan makanan laut...' },
    tuisyen: { label: 'Pusat Tuisyen, Kelas & Latihan', icon: 'graduation-cap', noteLabel: 'Tahap / Subjek / Nama Pelajar', notePlaceholder: 'Cth: Tingkatan 4 Matematik Tambahan, kelas fizikal/online...' },
    sukan: { label: 'Gelanggang Sukan & Gimnasium', icon: 'dumbbell', noteLabel: 'Gelanggang / Keperluan Peralatan', notePlaceholder: 'Cth: Gelanggang badminton 2, perlukan sewa raket...' },
    haiwan: { label: 'Klinik & Grooming Haiwan', icon: 'paw-print', noteLabel: 'Jenis, Baka & Nama Haiwan', notePlaceholder: 'Cth: Kucing British Shorthair (Mochi), mandi ubat kutu...' },
    pembersihan: { label: 'Servis Pembersihan', icon: 'spray-can', noteLabel: 'Jenis Kediaman / Alamat Servis', notePlaceholder: 'Cth: Rumah teres 2 tingkat, fokus dapur & bilik air...' },
    aircond_elektrik: { label: 'Servis Aircond, Elektrik & Paip', icon: 'zap', noteLabel: 'Bilangan Unit / Masalah & Alamat', notePlaceholder: 'Cth: 2 unit aircond 1.5HP kurang sejuk, chemical wash...' },
    guaman_konsultasi: { label: 'Konsultasi, Guaman & Kewangan', icon: 'briefcase', noteLabel: 'Topik Perbincangan / Kes', notePlaceholder: 'Cth: Semakan perjanjian sewa, konsultasi cukai syarikat...' },
    majlis_dewan: { label: 'Sewaan Dewan, Khemah & Acara', icon: 'party-popper', noteLabel: 'Jenis Majlis & Anggaran Tetamu', notePlaceholder: 'Cth: Majlis hari jadi 100 pax, perlukan PA system & meja...' },
    jahitan: { label: 'Kedai Jahitan & Butik Fesyen', icon: 'shirt', noteLabel: 'Jenis Pakaian & Tarikh Siap', notePlaceholder: 'Cth: Tempah baju melayu & baju kurung moden...' }
  };

  function getCategoryMeta(catVal) {
    const key = String(catVal || '').trim();
    if (CATEGORY_META[key]) return CATEGORY_META[key];
    return {
      label: key || 'Perniagaan',
      icon: 'briefcase',
      noteLabel: 'Catatan Khusus',
      notePlaceholder: 'Masukkan sebarang permintaan atau catatan tambahan...'
    };
  }

  function toggleCustomCategoryInput(selectId, wrapId, inputId, shouldFocus = false) {
    const sel = $(selectId);
    const wrap = $(wrapId);
    const inp = $(inputId);
    if (!sel || !wrap || !inp) return;
    const isOther = sel.value === 'lain_lain';
    wrap.classList.toggle('hidden', !isOther);
    inp.required = isOther;
    if (isOther && shouldFocus) inp.focus();
  }

  function populateCategorySelect(selectId, wrapId, inputId, value) {
    const sel = $(selectId);
    const inp = $(inputId);
    if (!sel) return;
    const clean = String(value || 'salon').trim();
    if (CATEGORY_META[clean]) {
      sel.value = clean;
      if (inp) inp.value = '';
    } else {
      sel.value = 'lain_lain';
      if (inp) inp.value = clean === 'lain_lain' ? '' : clean;
    }
    toggleCustomCategoryInput(selectId, wrapId, inputId, false);
  }

  function resolveCategoryValue(selectId, inputId) {
    const sel = $(selectId);
    const inp = $(inputId);
    if (!sel) return 'salon';
    if (sel.value === 'lain_lain') {
      const custom = (inp?.value || '').trim();
      if (custom.length < 2) {
        throw new Error('Sila masukkan nama kategori perniagaan anda pada ruangan Lain-lain.');
      }
      return custom;
    }
    return sel.value;
  }

  const STATUS_META = {
    menunggu: { label: 'Menunggu', badge: 'badge-amber' },
    disahkan: { label: 'Disahkan', badge: 'badge-green' },
    sedang_berjalan: { label: 'Sedang Berjalan', badge: 'badge-blue' },
    selesai: { label: 'Selesai', badge: 'badge-gradient' },
    dibatalkan: { label: 'Dibatalkan', badge: 'badge-gray' }
  };

  const DEPOSIT_META = {
    belum_bayar: { label: 'Belum Bayar', badge: 'badge-crimson' },
    menunggu_semakan: { label: 'Menunggu Semakan', badge: 'badge-amber' },
    disahkan: { label: 'Deposit Disahkan', badge: 'badge-green' },
    penuh: { label: 'Bayaran Penuh', badge: 'badge-blue' },
    ditolak: { label: 'Deposit Ditolak', badge: 'badge-crimson' }
  };

  const TIME_SLOTS_STANDARD = ['09:30 PG', '10:30 PG', '11:30 PG', '02:00 PTG', '03:30 PTG', '05:00 PTG', '08:00 MLM'];
  const TIME_SLOTS_HOMESTAY = ['Check-in 2:00 PTG', 'Check-in 3:00 PTG', 'Check-in 5:00 PTG'];
  const MONTHS_MS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];

  const DEFAULT_BRAND_SVG = `
    <svg viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="18" fill="url(#berfestBrandGrad)" />
      <path d="M11 14.5C11 12.567 12.567 11 14.5 11H21.5C23.433 11 25 12.567 25 14.5V22.5C25 24.433 23.433 26 21.5 26H14.5C12.567 26 11 24.433 11 22.5V14.5Z" stroke="#111827" stroke-width="2.2"/>
      <path d="M15 9.5V12.5M21 9.5V12.5M14.5 18.5L17 21L22 16" stroke="#111827" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <defs>
        <linearGradient id="berfestBrandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FFD43B"/>
          <stop offset="0.52" stop-color="#FBA229"/>
          <stop offset="1" stop-color="#F36F21"/>
        </linearGradient>
      </defs>
    </svg>`;

  const state = {
    user: null,
    portalMode: 'customer',    // 'customer' | 'admin'
    customerTab: 'entry',      // 'entry' | 'business' | 'bookings' | 'calendar' | 'profile'
    adminTab: 'dashboard',     // 'dashboard' | 'bookings' | 'payments' | 'whatsapp' | 'services' | 'settings'
    lockedSlug: '',            // Set via ?biz=<slug> or js/config.js
    activeBusiness: null,      // The 1 active business loaded for this portal
    businessServices: [],      // Services strictly belonging to activeBusiness
    selectedServiceId: null,   // Selected service inside activeBusiness
    selectedSlot: '',
    bookingStep: 1,            // 1: Tarikh & Masa | 2: Butiran | 3: Deposit & Sahkan
    pendingDirectBooking: false,
    myBookings: [],
    customerStatusFilter: 'semua',
    adminActiveBusinessId: null,
    adminData: { business: null, my_businesses: [], bookings: [], payments: [], services: [], wa_logs: [], customers: [] },
    adminBookingView: 'list',
    adminPaymentStatusFilter: 'semua',
    adminCustomerFilter: 'semua',
    custCalDate: new Date(),
    custCalSelected: formatDateISO(new Date()),
    adminCalDate: new Date(),
    adminCalSelected: formatDateISO(new Date()),
    waTemplate: 'pengesahan',
    chartInstance: null,
    adminSyncTimer: null,
    adminSyncInFlight: false,
    adminLastSig: ''
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatRM(val) {
    return 'RM ' + Number(val || 0).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDateISO(d) {
    const dt = (d instanceof Date) ? d : new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function formatDateMY(iso) {
    if (!iso) return '-';
    const p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return iso;
    return `${Number(p[2])} ${(MONTHS_MS[Number(p[1]) - 1] || p[1]).slice(0, 3)} ${p[0]}`;
  }

  function formatDateTimeMY(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    return isNaN(d.getTime()) ? ts : d.toLocaleString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function normalizeMYPhone(phone) {
    let d = String(phone || '').replace(/[^0-9]/g, '');
    if (d.startsWith('0')) d = '60' + d.slice(1);
    else if (!d.startsWith('60') && d.length >= 9) d = '60' + d;
    return d;
  }

  function getInitials(name) {
    const parts = String(name || 'TP').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'TP';
  }

  function isValidLogoUrl(url) {
    const s = String(url || '').trim();
    return /^https?:\/\//i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s);
  }

  function renderLogoHtml(logoUrl, bizName, catIcon = 'building-2') {
    if (isValidLogoUrl(logoUrl)) {
      return `<img src="${escapeHtml(logoUrl)}" alt="Logo ${escapeHtml(bizName || 'Perniagaan')}" />`;
    }
    return `<span class="biz-logo-fallback"><i data-lucide="${escapeHtml(catIcon)}"></i></span>`;
  }

  function compressLogoFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Sila pilih fail gambar yang sah (PNG, JPG atau WebP).'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error('Saiz fail gambar terlalu besar (maksimum 10MB).'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca fail gambar.'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Fail gambar tidak dapat diproses.'));
        img.onload = () => {
          const maxSide = 320;
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.max(1, Math.round((h * maxSide) / w)); w = maxSide; }
            else { w = Math.max(1, Math.round((w * maxSide) / h)); h = maxSide; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          // Try WebP first (supports transparency & tiny size), then PNG/JPEG fallback
          let dataUrl = canvas.toDataURL('image/webp', 0.86);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = file.type === 'image/png'
              ? canvas.toDataURL('image/png')
              : canvas.toDataURL('image/jpeg', 0.85);
          }
          if (dataUrl.length > 380000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          }
          if (dataUrl.length > 440000) {
            reject(new Error('Gambar masih terlalu besar selepas mampatan. Sila guna fail logo yang lebih ringkas.'));
            return;
          }
          resolve(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setLogoUploaderState({ previewId, removeBtnId, dataInputId, logoUrl, bizName = '', catIcon = 'image' }) {
    const clean = isValidLogoUrl(logoUrl) ? String(logoUrl).trim() : '';
    const dataEl = $(dataInputId);
    const prevEl = $(previewId);
    const remEl = $(removeBtnId);
    if (dataEl) dataEl.value = clean;
    if (prevEl) {
      prevEl.classList.toggle('has-logo', Boolean(clean));
      prevEl.innerHTML = clean
        ? `<img src="${escapeHtml(clean)}" alt="Logo ${escapeHtml(bizName || 'Perniagaan')}" />`
        : `<span class="biz-logo-fallback"><i data-lucide="${escapeHtml(catIcon)}"></i></span>`;
    }
    if (remEl) remEl.classList.toggle('hidden', !clean);
    refreshIcons();
  }

  function compressReceiptImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Sila pilih fail gambar resit yang sah (PNG, JPG atau WebP).'));
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        reject(new Error('Saiz gambar resit terlalu besar (maksimum 12MB).'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca gambar resit.'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Gambar resit tidak dapat diproses.'));
        img.onload = () => {
          const maxSide = 1000;
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.max(1, Math.round((h * maxSide) / w)); w = maxSide; }
            else { w = Math.max(1, Math.round((w * maxSide) / h)); h = maxSide; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          let dataUrl = canvas.toDataURL('image/jpeg', 0.80);
          if (dataUrl.length > 560000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.65);
          }
          if (dataUrl.length > 620000) {
            reject(new Error('Gambar resit masih terlalu besar. Sila ambil tangkap layar yang lebih ringkas.'));
            return;
          }
          resolve(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setProofUploaderState({ boxId, previewId, removeBtnId, dataInputId, proofUrl }) {
    const clean = isValidLogoUrl(proofUrl) ? String(proofUrl).trim() : '';
    const boxEl = $(boxId);
    const prevEl = $(previewId);
    const remEl = $(removeBtnId);
    const dataEl = $(dataInputId);
    if (dataEl) dataEl.value = clean;
    if (boxEl) {
      boxEl.classList.toggle('has-proof', Boolean(clean));
      boxEl.classList.remove('error-pulse');
    }
    if (prevEl) {
      prevEl.innerHTML = clean
        ? `<img src="${escapeHtml(clean)}" alt="Bukti Resit Pembayaran" />`
        : `<i data-lucide="receipt"></i>`;
    }
    if (remEl) remEl.classList.toggle('hidden', !clean);
    refreshIcons();
  }

  function buildBusinessShareUrl(slug) {
    const base = window.location.href.split('?')[0].split('#')[0];
    return `${base}?biz=${encodeURIComponent(slug)}`;
  }

  function syncUrlToBusiness(slug) {
    if (!slug) return;
    try {
      const targetUrl = buildBusinessShareUrl(slug);
      if (window.location.href !== targetUrl) {
        window.history.replaceState(null, '', targetUrl);
      }
    } catch (_) {}
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function showLoader(show, text = 'Menyegerak data awan...') {
    $('loader-text').textContent = text;
    $('global-loader').classList.toggle('hidden', !show);
  }

  function showToast(msg, type = 'info') {
    const wrap = $('toast-container');
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.innerHTML = `<span>${escapeHtml(msg)}</span>`;
    wrap.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transform = 'translateY(-8px)';
      div.style.transition = '0.25s ease';
      setTimeout(() => div.remove(), 260);
    }, 3600);
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    refreshIcons();
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    if (document.querySelectorAll('.modal-backdrop:not(.hidden)').length === 0) {
      document.body.style.overflow = '';
    }
  }

  /* ==================== SINGLE-BUSINESS BRANDING & BOOTSTRAP ==================== */
  function isUserOwnerOf(biz) {
    if (!state.user || !biz) return false;
    return state.user.role === 'admin' && (
      biz.owner_id === state.user.id ||
      (state.user.businesses || []).some(x => x.id === biz.id)
    );
  }

  function updateSiteBranding(biz) {
    const slot = $('brand-mark-slot');
    const titleEl = $('brand-title-text');
    const subEl = $('brand-sub-text');
    const footTitle = $('footer-brand-title');
    const footSub = $('footer-brand-sub');

    if (biz) {
      document.title = `${biz.name} — Sistem Tempahan Rasmi`;
      if ($('brand-home-btn')) $('brand-home-btn').title = biz.name;
      if (titleEl) titleEl.textContent = biz.name;
      if (subEl) subEl.textContent = biz.city ? `Tempahan Rasmi • ${biz.city}` : 'Portal Tempahan Rasmi';
      if (slot) {
        if (isValidLogoUrl(biz.logo_url)) {
          slot.classList.add('has-custom-logo');
          slot.innerHTML = `<img src="${escapeHtml(biz.logo_url)}" alt="Logo ${escapeHtml(biz.name)}" />`;
        } else {
          slot.classList.remove('has-custom-logo');
          slot.innerHTML = DEFAULT_BRAND_SVG;
        }
      }
      if (footTitle) footTitle.textContent = biz.name;
      if (footSub) footSub.textContent = `${biz.city || biz.address || 'Malaysia'} • ${biz.operating_hours || 'Portal Tempahan Rasmi'}`;
    } else {
      document.title = 'TempahPro — Sistem Tempahan 1 Perniagaan';
      if (titleEl) titleEl.textContent = 'TempahPro';
      if (subEl) subEl.textContent = 'Sistem Tempahan 1 Perniagaan';
      if (slot) {
        slot.classList.remove('has-custom-logo');
        slot.innerHTML = DEFAULT_BRAND_SVG;
      }
      if (footTitle) footTitle.textContent = 'TempahPro — Sistem Tempahan 1 Perniagaan';
      if (footSub) footSub.textContent = 'Setiap perniagaan mempunyai halaman & pelanggan terasing.';
    }
  }

  async function loadSingleBusinessBySlug(slug) {
    const res = await window.CloudAPI.fetchBusinessBySlug(slug);
    state.activeBusiness = res.business || null;
    state.businessServices = res.services || [];
    return state.activeBusiness;
  }

  async function loadSingleBusinessById(businessId) {
    const res = await window.CloudAPI.fetchBusinessById(businessId);
    state.activeBusiness = res.business || null;
    state.businessServices = res.services || [];
    return state.activeBusiness;
  }

  async function refreshActiveBusinessData() {
    if (!state.activeBusiness) return;
    await loadSingleBusinessById(state.activeBusiness.id);
    if (state.portalMode === 'customer' && state.customerTab === 'business' && state.activeBusiness) {
      renderBusinessBookingPage(state.activeBusiness, state.businessServices, false);
    }
  }

  async function initApp() {
    bindEvents();
    renderHeaderNav();
    showLoader(true, 'Memuatkan portal tempahan...');
    try {
      const params = new URLSearchParams(window.location.search);
      const urlSlug = (params.get('biz') || '').trim();
      const configSlug = String(window.TEMPAHPRO_CONFIG?.businessSlug || '').trim();
      state.lockedSlug = urlSlug || configSlug;

      const sessionUser = await window.CloudAPI.getSession().catch(() => null);
      state.user = sessionUser;

      if (state.lockedSlug) {
        // STRICT 1-BUSINESS MODE (via ?biz=<slug> or js/config.js)
        const biz = await loadSingleBusinessBySlug(state.lockedSlug);
        if (!biz) {
          state.user = null;
          state.portalMode = 'customer';
          state.customerTab = 'entry';
          updateSiteBranding(null);
          const alertBox = $('entry-not-found-alert');
          const alertTxt = $('entry-not-found-text');
          if (alertBox && alertTxt) {
            alertTxt.textContent = `Perniagaan "${state.lockedSlug}" tidak dijumpai atau tidak aktif.`;
            alertBox.classList.remove('hidden');
          }
          switchPortalView();
          return;
        }

        // Enforce strict session isolation for THIS business only
        if (state.user) {
          const isOwner = isUserOwnerOf(biz);
          const isThisBizCustomer = state.user.role === 'pelanggan' && state.user.business_id === biz.id;
          if (!isOwner && !isThisBizCustomer) {
            // Foreign account from another business — isolate cleanly
            window.CloudAPI.setToken('');
            state.user = null;
          }
        }

        updateSiteBranding(biz);
        state.portalMode = 'customer';
        if (state.user) {
          if (isUserOwnerOf(biz)) {
            state.adminActiveBusinessId = biz.id;
            await loadAdminDashboard(false);
          }
          await loadCustomerBookings(false);
        }
        renderBusinessBookingPage(biz, state.businessServices, true);
        return;
      }

      // NO ?biz= AND NO config.js businessSlug
      if (state.user) {
        if (state.user.role === 'admin' && (state.user.businesses || []).length > 0) {
          state.portalMode = 'admin';
          state.adminActiveBusinessId = state.user.businesses[0].id;
          await loadAdminDashboard(false);
          if (state.adminData.business) {
            state.activeBusiness = state.adminData.business;
            state.businessServices = (state.adminData.services || []).filter(s => s.is_active);
            updateSiteBranding(state.adminData.business);
          }
          switchPortalView();
          return;
        }

        if (state.user.role === 'pelanggan' && state.user.business_id) {
          // Customer belongs to 1 specific business — open ONLY their business!
          const biz = await loadSingleBusinessById(state.user.business_id);
          if (biz && biz.is_active) {
            updateSiteBranding(biz);
            state.portalMode = 'customer';
            await loadCustomerBookings(false);
            renderBusinessBookingPage(biz, state.businessServices, true);
            return;
          }
        }

        // Legacy unlinked customer account without a bound business
        window.CloudAPI.setToken('');
        state.user = null;
      }

      // Guest on root portal without ?biz= -> show clean 1-business setup / login entry (NO marketplace)
      state.portalMode = 'customer';
      state.customerTab = 'entry';
      updateSiteBranding(null);
      switchPortalView();
    } catch (err) {
      console.error(err);
      showToast('Ralat sambungan awan: ' + err.message, 'error');
    } finally {
      showLoader(false);
      refreshIcons();
    }
  }

  /* ==================== NAVIGATION ==================== */
  function renderHeaderNav() {
    const navEl = $('main-nav');
    const actEl = $('header-actions');
    const mobNav = $('mobile-drawer-nav');
    const mobAct = $('mobile-drawer-actions');

    const biz = state.portalMode === 'admin' ? (state.adminData.business || state.activeBusiness) : state.activeBusiness;
    const isAdminOwner = state.user && state.user.role === 'admin' && (
      (state.user.businesses || []).length > 0 && (!biz || isUserOwnerOf(biz))
    );

    let links = [];
    if (state.user && state.portalMode === 'admin' && isAdminOwner) {
      links = [
        { id: 'dashboard', label: 'Utama', icon: 'bar-chart-3' },
        { id: 'bookings', label: 'Tempahan', icon: 'clipboard-list' },
        { id: 'calendar', label: 'Kalendar', icon: 'calendar-days' },
        { id: 'customers', label: 'Pelanggan', icon: 'users' },
        { id: 'payments', label: 'Deposit', icon: 'wallet' },
        { id: 'whatsapp', label: 'WhatsApp', icon: 'message-circle' },
        { id: 'services', label: 'Servis', icon: 'layers' },
        { id: 'settings', label: 'Profil', icon: 'building-2' }
      ];
    } else if (state.activeBusiness && state.user) {
      links = [
        { id: 'business', label: 'Tempah Sekarang', icon: 'calendar-plus' },
        { id: 'bookings', label: 'Tempahan Saya', icon: 'clipboard-list' },
        { id: 'calendar', label: 'Jadual Kalendar', icon: 'calendar' },
        { id: 'profile', label: 'Profil Saya', icon: 'user' }
      ];
    } else if (state.activeBusiness) {
      links = [
        { id: 'business', label: 'Tempah Sekarang', icon: 'calendar-plus' }
      ];
    } else {
      links = [
        { id: 'entry', label: 'Utama', icon: 'home' }
      ];
    }

    const activeKey = state.portalMode === 'admin' ? state.adminTab : state.customerTab;

    const navHtml = links.map(l => `
      <button class="nav-link ${activeKey === l.id ? 'active' : ''}" data-nav-target="${l.id}">
        <i data-lucide="${l.icon}"></i>
        <span>${l.label}</span>
      </button>
    `).join('');

    navEl.innerHTML = navHtml;
    mobNav.innerHTML = navHtml;

    let actionsHtml = '';
    if (!state.user) {
      if (state.activeBusiness) {
        actionsHtml = `
          <button class="btn btn-outline btn-sm" data-action="open-login">
            <i data-lucide="log-in"></i><span>Log Masuk</span>
          </button>
          <button class="btn btn-gradient btn-sm" data-action="open-register-customer">
            <i data-lucide="user-plus"></i><span>Daftar Pelanggan</span>
          </button>
        `;
      } else {
        actionsHtml = `
          <button class="btn btn-outline btn-sm" data-action="open-login">
            <i data-lucide="log-in"></i><span>Log Masuk</span>
          </button>
          <button class="btn btn-gradient btn-sm" data-action="open-register-business">
            <i data-lucide="building-2"></i><span>Daftar Perniagaan</span>
          </button>
        `;
      }
    } else {
      const roleLabel = isAdminOwner ? 'Admin' : 'Pelanggan';
      const switchBtn = isAdminOwner
        ? `<button class="btn btn-outline btn-sm" data-action="toggle-portal-mode" title="${state.portalMode === 'admin' ? 'Lihat Halaman Pelanggan' : 'Kembali ke Panel Admin'}">
             <i data-lucide="${state.portalMode === 'admin' ? 'external-link' : 'shield'}"></i>
             <span>${state.portalMode === 'admin' ? 'Kedai' : 'Admin'}</span>
           </button>`
        : '';

      actionsHtml = `
        ${switchBtn}
        <div class="user-chip">
          <div class="user-chip-avatar">${escapeHtml(getInitials(state.user.full_name))}</div>
          <div class="user-chip-meta">
            <strong>${escapeHtml(state.user.full_name)}</strong>
            <span>${roleLabel}</span>
          </div>
        </div>
        <button class="icon-btn" data-action="logout" title="Log Keluar">
          <i data-lucide="log-out"></i>
        </button>
      `;
    }

    actEl.innerHTML = actionsHtml;
    mobAct.innerHTML = actionsHtml;

    document.querySelectorAll('[data-nav-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.navTarget;
        $('mobile-drawer').classList.add('hidden');
        if (state.portalMode === 'admin') {
          state.adminTab = target;
        } else {
          state.customerTab = target;
          if (target === 'business' && state.activeBusiness) {
            renderBusinessBookingPage(state.activeBusiness, state.businessServices, false);
          }
        }
        switchPortalView();
      });
    });

    document.querySelectorAll('[data-action="open-login"]').forEach(b => b.addEventListener('click', () => openAuthModal('login')));
    document.querySelectorAll('[data-action="open-register-customer"]').forEach(b => b.addEventListener('click', () => openAuthModal('register-customer')));
    document.querySelectorAll('[data-action="open-register-business"]').forEach(b => b.addEventListener('click', () => openAuthModal('register-business')));
    document.querySelectorAll('[data-action="logout"]').forEach(b => b.addEventListener('click', handleLogout));
    document.querySelectorAll('[data-action="toggle-portal-mode"]').forEach(b => b.addEventListener('click', async () => {
      if (state.portalMode === 'admin') {
        await openAdminStorefrontPreview();
      } else {
        state.portalMode = 'admin';
        if (state.activeBusiness) state.adminActiveBusinessId = state.activeBusiness.id;
        await loadAdminDashboard(true);
        switchPortalView();
      }
    }));

    refreshIcons();
  }

  async function openAdminStorefrontPreview() {
    const biz = state.adminData.business || state.activeBusiness;
    if (!biz) return;
    showLoader(true, 'Membuka halaman pelanggan...');
    try {
      await loadSingleBusinessById(biz.id);
      if (state.activeBusiness) {
        state.lockedSlug = state.activeBusiness.slug;
        syncUrlToBusiness(state.activeBusiness.slug);
      }
      await loadCustomerBookings(false);
      state.portalMode = 'customer';
      renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      showLoader(false);
    }
  }

  function switchPortalView() {
    const custPortal = $('customer-portal');
    const admPortal = $('admin-portal');
    const hasBiz = state.user && state.user.role === 'admin' && (state.user.businesses || []).length > 0;

    if (state.portalMode === 'admin' && hasBiz) {
      custPortal.classList.add('hidden');
      admPortal.classList.remove('hidden');
      document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
      const activeSec = $(`admin-sec-${state.adminTab}`);
      if (activeSec) activeSec.classList.remove('hidden');
      renderAdminHeaderAndTab();
      startAdminAutoSync();
    } else {
      stopAdminAutoSync();
      admPortal.classList.add('hidden');
      custPortal.classList.remove('hidden');
      const map = {
        entry: 'sec-portal-entry',
        business: 'sec-business-booking',
        bookings: 'sec-my-bookings',
        calendar: 'sec-my-calendar',
        profile: 'sec-my-profile'
      };
      document.querySelectorAll('.customer-section').forEach(s => s.classList.add('hidden'));
      const targetKey = state.activeBusiness ? (state.customerTab === 'entry' ? 'business' : state.customerTab) : 'entry';
      state.customerTab = targetKey;
      $(map[targetKey] || 'sec-portal-entry').classList.remove('hidden');

      if (targetKey === 'bookings') renderCustomerBookings();
      if (targetKey === 'calendar') renderCustomerCalendar();
      if (targetKey === 'profile') renderProfileSection();
    }

    renderHeaderNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ==================== DEDICATED SINGLE-PAGE BUSINESS BOOKING ==================== */
  function renderBusinessBookingPage(biz, bizSvcs, shouldSwitch = true) {
    if (!biz) {
      showToast('Perniagaan tidak dijumpai.', 'error');
      return;
    }

    state.activeBusiness = biz;
    state.businessServices = Array.isArray(bizSvcs) ? bizSvcs : [];
    state.customerTab = 'business';
    state.portalMode = 'customer';
    state.selectedSlot = '';
    updateSiteBranding(biz);

    const cat = getCategoryMeta(biz.category);
    const svcs = state.businessServices;
    if (!svcs.some(s => s.id === state.selectedServiceId)) {
      state.selectedServiceId = svcs[0]?.id || null;
    }

    // Populate business hero
    const bizLogoEl = $('biz-view-logo');
    if (bizLogoEl) {
      bizLogoEl.classList.toggle('has-logo', isValidLogoUrl(biz.logo_url));
      bizLogoEl.innerHTML = renderLogoHtml(biz.logo_url, biz.name, cat.icon || 'store');
    }
    $('biz-view-cat-badge').textContent = cat.label.toUpperCase();
    $('biz-view-city-badge').innerHTML = `<i data-lucide="map-pin" style="width:12px;height:12px;vertical-align:-2px;"></i> ${escapeHtml(biz.city || 'Malaysia')}`;
    $('biz-view-name').textContent = biz.name;
    $('biz-view-desc').textContent = biz.description || biz.tagline || '';
    $('biz-view-hours').textContent = biz.operating_hours || '-';
    $('biz-view-address').textContent = biz.address || biz.city || '-';
    $('biz-svc-count-badge').textContent = `${svcs.length} Pakej`;

    const waHello = encodeURIComponent(`Salam ${biz.name}, saya berminat untuk membuat tempahan dalam talian.`);
    $('btn-biz-direct-wa').href = `https://wa.me/${normalizeMYPhone(biz.phone_whatsapp)}?text=${waHello}`;

    // Business bank deposit details
    $('biz-bank-details-box').innerHTML = `
      <div>Bank: <strong>${escapeHtml(biz.bank_name || '-')}</strong></div>
      <div>No. Akaun: <strong>${escapeHtml(biz.bank_account_no || 'Sila hubungi peniaga')}</strong></div>
      <div>Penama: <strong>${escapeHtml(biz.bank_account_name || biz.name)}</strong></div>
      ${biz.duitnow_id ? `<div>ID DuitNow QR: <strong>${escapeHtml(biz.duitnow_id)}</strong></div>` : ''}
    `;

    // Category-tailored notes label
    $('dir-notes-label').textContent = cat.noteLabel;
    $('dir-notes').placeholder = cat.notePlaceholder;

    // Default date = tomorrow
    const todayISO = formatDateISO(new Date());
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    $('dir-date').min = todayISO;
    if (!$('dir-date').value) $('dir-date').value = formatDateISO(tmr);
    $('dir-qty').value = 1;

    // Auto-fill customer info if signed in
    if (state.user) {
      $('dir-cust-name').value = state.user.full_name || '';
      $('dir-cust-phone').value = state.user.phone || '';
      $('dir-cust-email').value = state.user.email || '';
      $('dir-auth-hint').textContent = `Log masuk sebagai ${state.user.full_name} (${state.user.email}) — Pelanggan ${biz.name}.`;
    } else {
      $('dir-auth-hint').textContent = `Belum log masuk? Isi maklumat dahulu — anda akan diminta daftar atau log masuk sebagai pelanggan ${biz.name} sebelum tempahan dihantar.`;
    }

    $('dir-pay-ref').value = '';
    $('dir-notes').value = '';
    setProofUploaderState({
      boxId: 'dir-proof-box',
      previewId: 'dir-proof-preview',
      removeBtnId: 'btn-dir-proof-remove',
      dataInputId: 'dir-proof-data',
      proofUrl: ''
    });

    renderQuickDateStrip();
    setBookingStep(1, false);
    renderBusinessServicesSelector(svcs);
    updateDirectBookingSummary();
    loadDirectSlots();

    if (shouldSwitch) switchPortalView();
  }

  function renderQuickDateStrip() {
    const strip = $('dir-quick-dates');
    if (!strip) return;
    const selectedISO = $('dir-date').value;
    const daysMs = ['Aha', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
    const base = new Date();
    const cards = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = formatDateISO(d);
      const dayLabel = i === 0 ? 'Hari Ini' : (i === 1 ? 'Esok' : daysMs[d.getDay()]);
      const num = String(d.getDate()).padStart(2, '0');
      const mon = (MONTHS_MS[d.getMonth()] || '').slice(0, 3);
      cards.push(`
        <button type="button" class="qdate-chip ${iso === selectedISO ? 'active' : ''}" data-qdate="${iso}">
          <span class="qd-day">${dayLabel}</span>
          <strong class="qd-num">${num}</strong>
          <span class="qd-mon">${mon}</span>
        </button>
      `);
    }
    strip.innerHTML = cards.join('');
    strip.querySelectorAll('[data-qdate]').forEach(btn => {
      btn.addEventListener('click', () => {
        $('dir-date').value = btn.dataset.qdate;
        renderQuickDateStrip();
        updateDirectBookingSummary();
        loadDirectSlots();
      });
    });
  }

  function validateBookingStep(stepNum) {
    if (stepNum === 1) {
      if (!getSelectedBusinessService()) {
        showToast('Sila pilih satu pakej di sebelah kiri dahulu.', 'error');
        return false;
      }
      if (!$('dir-date').value) {
        showToast('Sila pilih tarikh tempahan.', 'error');
        return false;
      }
      if (!state.selectedSlot) {
        showToast('Sila pilih satu slot masa yang tersedia.', 'error');
        return false;
      }
    } else if (stepNum === 2) {
      const name = $('dir-cust-name').value.trim();
      const phone = $('dir-cust-phone').value.trim();
      const email = $('dir-cust-email').value.trim();
      if (name.length < 2) {
        showToast('Sila masukkan nama penuh pelanggan.', 'error');
        $('dir-cust-name').focus();
        return false;
      }
      if (phone.replace(/[^0-9]/g, '').length < 9) {
        showToast('Sila masukkan nombor WhatsApp yang sah.', 'error');
        $('dir-cust-phone').focus();
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Sila masukkan alamat emel yang sah.', 'error');
        $('dir-cust-email').focus();
        return false;
      }
    }
    return true;
  }

  function setBookingStep(nextStep, validatePrev = true) {
    const target = Math.max(1, Math.min(3, Number(nextStep) || 1));
    if (validatePrev && target > state.bookingStep) {
      for (let s = state.bookingStep; s < target; s++) {
        if (!validateBookingStep(s)) return;
      }
    }
    state.bookingStep = target;
    [1, 2, 3].forEach(n => {
      const pane = $(`bk-step-${n}`);
      if (pane) {
        pane.classList.toggle('hidden', n !== target);
        pane.classList.toggle('active', n === target);
      }
    });
    document.querySelectorAll('#studio-stepper .studio-step').forEach(btn => {
      const n = Number(btn.dataset.goStep);
      btn.classList.toggle('active', n === target);
      btn.classList.toggle('done', n < target);
    });
    const fill = $('studio-stepper-fill');
    if (fill) fill.style.width = `${(target / 3) * 100}%`;
    updateDirectBookingSummary();
    refreshIcons();
  }

  function renderBusinessServicesSelector(bizSvcs) {
    const listEl = $('biz-services-list');
    if (bizSvcs.length === 0) {
      listEl.innerHTML = '<p class="muted small">Perniagaan ini belum menambah pakej perkhidmatan buat masa ini.</p>';
      return;
    }

    listEl.innerHTML = bizSvcs.map(s => {
      const selected = s.id === state.selectedServiceId;
      const unitLbl = s.unit_type === 'malam' ? '/ malam' : '/ sesi';
      return `
        <button type="button" class="biz-svc-option ${selected ? 'selected' : ''}" data-select-svc="${s.id}">
          <div class="biz-svc-opt-top">
            <div>
              <h4>
                ${escapeHtml(s.name)}
                ${s.badge ? `<span class="badge badge-gradient" style="margin-left:5px;">${escapeHtml(s.badge)}</span>` : ''}
              </h4>
            </div>
            <span class="biz-svc-opt-price tabular">${formatRM(s.price)} <small style="font-weight:600;color:#52525B;">${unitLbl}</small></span>
          </div>
          <p class="small muted">${escapeHtml(s.description)}</p>
          <div class="biz-svc-opt-meta">
            <span>⏱ ${escapeHtml(s.duration_label)} • ${escapeHtml(s.staff_or_unit)}</span>
            <span class="svc-right-tags">
              <span class="text-crimson">Deposit ${formatRM(s.deposit_amount)}</span>
              ${selected ? '<span class="svc-selected-pill">✓ Dipilih</span>' : ''}
            </span>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('[data-select-svc]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedServiceId = btn.dataset.selectSvc;
        state.selectedSlot = '';
        renderBusinessServicesSelector(bizSvcs);
        updateDirectBookingSummary();
        loadDirectSlots();
      });
    });
  }

  function getSelectedBusinessService() {
    return state.businessServices.find(s => s.id === state.selectedServiceId) || null;
  }

  function updateDirectBookingSummary() {
    const s = getSelectedBusinessService();
    if (!s) {
      $('direct-svc-summary').innerHTML = '<p class="muted small">Tiada perkhidmatan dipilih.</p>';
      $('biz-form-selected-badge').textContent = 'Belum Pilih';
      return;
    }

    const qty = Math.max(1, parseInt($('dir-qty').value, 10) || 1);
    const total = Number(s.price) * qty;
    const dep = Math.min(Number(s.deposit_amount) * qty, total);
    const bal = Math.max(total - dep, 0);
    const dateTxt = $('dir-date').value ? formatDateMY($('dir-date').value) : 'Pilih tarikh';
    const slotTxt = state.selectedSlot || 'Pilih slot';

    $('biz-form-selected-badge').textContent = `${qty} ${s.unit_type} • Deposit ${formatRM(dep)}`;
    $('dir-date-label').textContent = s.unit_type === 'malam' ? 'Pilih Tarikh Daftar Masuk' : 'Pilih Tarikh Temujanji';
    $('dir-qty-label').textContent = s.unit_type === 'malam' ? 'Malam' : 'Sesi / Pax';
    if ($('step1-live-total')) $('step1-live-total').textContent = formatRM(total);

    $('direct-svc-summary').innerHTML = `
      <div class="live-bar-main">
        <div class="live-bar-title">
          <strong>${escapeHtml(s.name)}</strong>
          <div class="live-bar-pills">
            <span class="live-chip"><i data-lucide="calendar"></i> ${escapeHtml(dateTxt)}</span>
            <span class="live-chip ${state.selectedSlot ? 'ok' : ''}"><i data-lucide="clock"></i> ${escapeHtml(slotTxt)}</span>
            <span class="live-chip"><i data-lucide="hash"></i> ${qty} ${escapeHtml(s.unit_type)}</span>
          </div>
        </div>
        <div class="live-bar-price">
          <small>Jumlah</small>
          <strong class="tabular">${formatRM(total)}</strong>
        </div>
      </div>
    `;

    const revEl = $('step3-review-strip');
    if (revEl) {
      const custName = $('dir-cust-name').value.trim() || '-';
      const custPhone = $('dir-cust-phone').value.trim() || '-';
      revEl.innerHTML = `
        <div><span>Pakej</span><strong>${escapeHtml(s.name)} (x${qty})</strong></div>
        <div><span>Jadual</span><strong>${escapeHtml(dateTxt)} • ${escapeHtml(slotTxt)}</strong></div>
        <div><span>Pelanggan</span><strong>${escapeHtml(custName)} (${escapeHtml(custPhone)})</strong></div>
      `;
    }

    $('dir-total').textContent = formatRM(total);
    $('dir-deposit').textContent = formatRM(dep);
    $('dir-balance').textContent = formatRM(bal);
    $('dir-pay-amount').value = dep.toFixed(2);
    refreshIcons();
  }

  async function loadDirectSlots() {
    const s = getSelectedBusinessService();
    const dateVal = $('dir-date').value;
    const grid = $('dir-slots-grid');
    if (!s || !dateVal) {
      grid.innerHTML = '<p class="muted small">Pilih perkhidmatan & tarikh dahulu.</p>';
      return;
    }

    const slots = s.unit_type === 'malam' ? TIME_SLOTS_HOMESTAY : TIME_SLOTS_STANDARD;
    $('dir-slot-status').textContent = 'Menyemak slot kosong di awan...';
    grid.innerHTML = '<p class="muted small">Memuatkan ketersediaan...</p>';

    try {
      const avail = await window.CloudAPI.getSlotAvailability(s.id, dateVal);
      const cap = Number(avail.capacity || s.capacity || 1);
      const bookedMap = avail.slots || {};
      $('dir-slot-status').textContent = `Kapasiti: ${cap} ${s.unit_type === 'malam' ? 'unit' : 'slot'} / masa`;

      grid.innerHTML = slots.map(slot => {
        const used = Number(bookedMap[slot] || 0);
        const left = Math.max(cap - used, 0);
        const isFull = left <= 0;
        const isSel = !isFull && state.selectedSlot === slot;
        return `
          <button type="button" class="slot-btn ${isSel ? 'selected' : ''}" data-dir-slot="${escapeHtml(slot)}" ${isFull ? 'disabled' : ''}>
            <strong>${escapeHtml(slot)}</strong>
            <small>${isFull ? 'Penuh' : `${left}/${cap} kosong`}</small>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.slot-btn:not(:disabled)').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedSlot = btn.dataset.dirSlot;
          grid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          updateDirectBookingSummary();
        });
      });

      if (!state.selectedSlot || !slots.includes(state.selectedSlot) || Number(bookedMap[state.selectedSlot] || 0) >= cap) {
        const first = grid.querySelector('.slot-btn:not(:disabled)');
        if (first) first.click();
        else state.selectedSlot = '';
      }
    } catch (err) {
      grid.innerHTML = `<p class="text-crimson small">Ralat memuatkan slot: ${escapeHtml(err.message)}</p>`;
    }
  }

  async function handleDirectBookingSubmit(e) {
    if (e) e.preventDefault();
    if (e && state.bookingStep < 3) {
      setBookingStep(state.bookingStep + 1, true);
      return;
    }
    if (!validateBookingStep(1)) { setBookingStep(1, false); return; }
    if (!validateBookingStep(2)) { setBookingStep(2, false); return; }
    const biz = state.activeBusiness;
    const svc = getSelectedBusinessService();
    if (!biz || !svc) {
      showToast('Sila pilih satu perkhidmatan dahulu.', 'error');
      return;
    }
    if (!state.selectedSlot) {
      showToast('Sila pilih satu slot masa yang tersedia.', 'error');
      return;
    }

    const payRef = $('dir-pay-ref').value.trim();
    const payAmt = Number($('dir-pay-amount').value || 0);
    const proofUrl = ($('dir-proof-data').value || '').trim();

    if (payAmt <= 0) {
      showToast('Sila masukkan amaun bayaran deposit yang sah.', 'error');
      $('dir-pay-amount').focus();
      return;
    }

    if (!proofUrl) {
      const box = $('dir-proof-box');
      if (box) {
        box.classList.remove('error-pulse');
        void box.offsetWidth;
        box.classList.add('error-pulse');
      }
      showToast('Wajib muat naik gambar resit pembayaran sebelum menghantar tempahan.', 'error');
      return;
    }

    // If guest hasn't registered/logged in yet, prompt quick register/login & auto-submit right after!
    if (!state.user) {
      state.pendingDirectBooking = true;
      $('rc-name').value = $('dir-cust-name').value.trim();
      $('rc-phone').value = $('dir-cust-phone').value.trim();
      $('rc-email').value = $('dir-cust-email').value.trim();
      showToast('Daftar akaun pelanggan ringkas (atau log masuk) supaya tempahan anda boleh dilihat di semua peranti.', 'info');
      openAuthModal('register-customer');
      return;
    }

    showLoader(true, `Menghantar tempahan & bukti bayaran ke ${biz.name}...`);
    try {
      const created = await window.CloudAPI.createBooking({
        businessId: biz.id,
        serviceId: svc.id,
        bookingDate: $('dir-date').value,
        timeSlot: state.selectedSlot,
        quantity: Math.max(1, parseInt($('dir-qty').value, 10) || 1),
        customerName: $('dir-cust-name').value.trim(),
        customerPhone: $('dir-cust-phone').value.trim(),
        customerEmail: $('dir-cust-email').value.trim(),
        notes: $('dir-notes').value.trim(),
        payNow: true,
        paymentMethod: $('dir-pay-method').value,
        paymentRef: payRef,
        paymentAmount: payAmt,
        proofImageUrl: proofUrl
      });

      state.pendingDirectBooking = false;
      setProofUploaderState({
        boxId: 'dir-proof-box',
        previewId: 'dir-proof-preview',
        removeBtnId: 'btn-dir-proof-remove',
        dataInputId: 'dir-proof-data',
        proofUrl: ''
      });
      const rcptLabel = created.receipt_no ? ` (No. Resit: ${created.receipt_no})` : '';
      showToast(`Tempahan ${created.booking_code}${rcptLabel} & gambar resit berjaya dihantar! Menunggu pengesahan Admin.`, 'success');
      await loadCustomerBookings(false);
      if (isUserOwnerOf(biz)) {
        await loadAdminDashboard(false);
      }
      state.customerTab = 'bookings';
      switchPortalView();
      openReceiptModal(created, true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      showLoader(false);
    }
  }

  /* ==================== AUTH & BUSINESS REGISTRATION ==================== */
  function openAuthModal(mode = 'login') {
    const biz = state.activeBusiness;
    const isStorefront = Boolean(biz && state.portalMode === 'customer');
    const logoEl = $('auth-modal-logo');
    const kickerEl = $('auth-modal-kicker');
    const descEl = $('auth-modal-desc');
    const tabCust = $('auth-tab-reg-cust');
    const tabBiz = $('auth-tab-reg-biz');
    const hintEl = $('login-scope-hint');

    if (isStorefront) {
      // STRICT 1-BUSINESS CUSTOMER PORTAL AUTH (no "Daftar Perniagaan" exposed to customers)
      if (logoEl) {
        logoEl.classList.remove('hidden');
        const cat = getCategoryMeta(biz.category);
        logoEl.innerHTML = renderLogoHtml(biz.logo_url, biz.name, cat.icon);
      }
      if (kickerEl) kickerEl.textContent = `PORTAL PELANGGAN • ${biz.name.toUpperCase()}`;
      if (descEl) descEl.textContent = `Akaun ini khusus untuk pelanggan ${biz.name} sahaja.`;
      if (tabCust) tabCust.classList.remove('hidden');
      if (tabBiz) tabBiz.classList.add('hidden');
      if (hintEl) hintEl.textContent = `Log masuk sebagai pelanggan berdaftar ${biz.name} (atau pemilik kedai ini).`;
      if (mode === 'register-business') mode = 'login';
    } else {
      // ROOT OWNER ENTRY AUTH (Admin login / Register 1 new business / Existing customer direct login)
      if (logoEl) logoEl.classList.add('hidden');
      if (kickerEl) kickerEl.textContent = 'SISTEM TEMPAHAN 1 PERNIAGAAN';
      if (descEl) descEl.textContent = 'Log masuk ke perniagaan anda atau daftarkan 1 perniagaan baharu sebagai Admin.';
      if (tabCust) tabCust.classList.add('hidden');
      if (tabBiz) tabBiz.classList.remove('hidden');
      if (hintEl) hintEl.textContent = 'Pemilik (Admin) dan pelanggan berdaftar boleh log masuk di sini.';
      if (mode === 'register-customer') mode = 'login';
    }

    setAuthMode(mode);
    openModal('modal-auth');
  }

  function setAuthMode(mode) {
    const biz = state.activeBusiness;
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.authMode === mode));
    $('form-login').classList.toggle('hidden', mode !== 'login');
    $('form-register-customer').classList.toggle('hidden', mode !== 'register-customer');
    $('form-register-business').classList.toggle('hidden', mode !== 'register-business');

    if (mode === 'login') {
      $('auth-modal-title').textContent = biz ? `Log Masuk — ${biz.name}` : 'Log Masuk Akaun Anda';
    } else if (mode === 'register-customer') {
      $('auth-modal-title').textContent = biz ? `Daftar Pelanggan — ${biz.name}` : 'Daftar Akaun Pelanggan';
    } else {
      const alreadyLoggedIn = Boolean(state.user);
      $('auth-modal-title').textContent = alreadyLoggedIn ? 'Daftar Perniagaan Baharu Anda' : 'Daftar Perniagaan & Akaun Admin';
      $('rb-owner-heading').classList.toggle('hidden', alreadyLoggedIn);
      $('rb-owner-fields').classList.toggle('hidden', alreadyLoggedIn);
      $('rb-owner-name').required = !alreadyLoggedIn;
      $('rb-owner-email').required = !alreadyLoggedIn;
      $('rb-owner-phone').required = !alreadyLoggedIn;
      $('rb-owner-pass').required = !alreadyLoggedIn;
      $('rb-submit-btn-text').textContent = alreadyLoggedIn ? 'Simpan & Aktifkan Perniagaan Baharu' : 'Daftar Perniagaan & Buka Panel Admin';
      if (alreadyLoggedIn && !$('rb-biz-wa').value) {
        $('rb-biz-wa').value = state.user.phone || '';
      }
      if (!$('rb-logo-data').value) {
        setLogoUploaderState({
          previewId: 'rb-logo-preview',
          removeBtnId: 'btn-rb-logo-remove',
          dataInputId: 'rb-logo-data',
          logoUrl: '',
          catIcon: 'image'
        });
      }
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    showLoader(true, 'Mengesahkan akaun...');
    try {
      const scopedBizId = state.activeBusiness ? state.activeBusiness.id : null;
      const res = await window.CloudAPI.login(
        $('login-email').value.trim(),
        $('login-password').value,
        scopedBizId
      );
      state.user = res.user;
      closeModal('modal-auth');
      $('form-login').reset();
      showToast(`Selamat kembali, ${state.user.full_name}!`, 'success');
      await afterAuthSuccess();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      showLoader(false);
    }
  }

  async function handleRegisterCustomerSubmit(e) {
    e.preventDefault();
    if (!state.activeBusiness) {
      showToast('Sila buka pautan rasmi perniagaan untuk mendaftar sebagai pelanggan.', 'error');
      return;
    }
    showLoader(true, `Mendaftarkan akaun pelanggan ${state.activeBusiness.name}...`);
    try {
      const res = await window.CloudAPI.registerCustomer({
        fullName: $('rc-name').value.trim(),
        email: $('rc-email').value.trim(),
        phone: $('rc-phone').value.trim(),
        password: $('rc-password').value,
        businessId: state.activeBusiness.id
      });
      state.user = res.user;
      closeModal('modal-auth');
      $('form-register-customer').reset();
      showToast(`Akaun pelanggan ${state.activeBusiness.name} berjaya didaftarkan!`, 'success');
      await afterAuthSuccess();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      showLoader(false);
    }
  }

  async function handleRegisterBusinessSubmit(e) {
    e.preventDefault();
    let resolvedCategory = 'salon';
    try {
      resolvedCategory = resolveCategoryValue('rb-biz-cat', 'rb-biz-cat-custom');
    } catch (err) {
      showToast(err.message, 'error');
      if ($('rb-biz-cat-custom')) $('rb-biz-cat-custom').focus();
      return;
    }
    const payload = {
      fullName: $('rb-owner-name').value.trim(),
      email: $('rb-owner-email').value.trim(),
      phone: $('rb-owner-phone').value.trim(),
      password: $('rb-owner-pass').value,
      bizName: $('rb-biz-name').value.trim(),
      category: resolvedCategory,
      city: $('rb-biz-city').value.trim(),
      address: $('rb-biz-address').value.trim(),
      bizWhatsapp: $('rb-biz-wa').value.trim(),
      operatingHours: $('rb-biz-hours').value.trim(),
      bankName: $('rb-bank-name').value.trim(),
      bankAccountNo: $('rb-bank-no').value.trim(),
      bankAccountName: $('rb-biz-name').value.trim(),
      duitnowId: $('rb-duitnow').value.trim(),
      description: $('rb-biz-desc').value.trim(),
      createStarterServices: $('rb-starter-svc').checked,
      logoUrl: $('rb-logo-data').value || ''
    };

    showLoader(true, 'Mendaftarkan perniagaan anda ke awan...');
    try {
      let res;
      if (state.user) {
        res = await window.CloudAPI.adminCreateBusiness(payload);
        state.user = res.user;
      } else {
        res = await window.CloudAPI.registerBusinessAdmin(payload);
        state.user = res.user;
      }

      closeModal('modal-auth');
      $('form-register-business').reset();
      toggleCustomCategoryInput('rb-biz-cat', 'rb-biz-cat-custom-wrap', 'rb-biz-cat-custom', false);
      setLogoUploaderState({
        previewId: 'rb-logo-preview',
        removeBtnId: 'btn-rb-logo-remove',
        dataInputId: 'rb-logo-data',
        logoUrl: '',
        catIcon: 'image'
      });

      state.portalMode = 'admin';
      state.adminTab = 'dashboard';
      state.adminActiveBusinessId = res.business.id;
      await loadAdminDashboard(false);
      if (state.adminData.business) {
        state.activeBusiness = state.adminData.business;
        state.businessServices = (state.adminData.services || []).filter(s => s.is_active);
        updateSiteBranding(state.adminData.business);
      }
      switchPortalView();

      showToast(`Tahniah! Portal "${res.business.name}" kini aktif. Kongsikan pautan pelanggan anda di tab Profil Perniagaan.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      showLoader(false);
    }
  }

  async function afterAuthSuccess() {
    if (state.pendingDirectBooking && state.activeBusiness) {
      if (!$('dir-cust-name').value) $('dir-cust-name').value = state.user.full_name || '';
      if (!$('dir-cust-phone').value) $('dir-cust-phone').value = state.user.phone || '';
      if (!$('dir-cust-email').value) $('dir-cust-email').value = state.user.email || '';
      await handleDirectBookingSubmit(null);
      return;
    }

    const hasBiz = state.user.role === 'admin' && (state.user.businesses || []).length > 0;
    if (hasBiz) {
      const targetBizId = (state.activeBusiness && isUserOwnerOf(state.activeBusiness))
        ? state.activeBusiness.id
        : state.user.businesses[0].id;
      state.portalMode = 'admin';
      state.adminTab = 'dashboard';
      state.adminActiveBusinessId = targetBizId;
      await loadAdminDashboard(false);
      if (state.adminData.business) {
        state.activeBusiness = state.adminData.business;
        state.businessServices = (state.adminData.services || []).filter(s => s.is_active);
        updateSiteBranding(state.adminData.business);
      }
      switchPortalView();
      return;
    }

    // Customer login: bind strictly to their registered 1 business
    state.portalMode = 'customer';
    if (!state.activeBusiness && state.user.business_id) {
      await loadSingleBusinessById(state.user.business_id);
    }
    if (!state.activeBusiness) {
      showToast('Akaun pelanggan ini belum dipautkan ke mana-mana perniagaan. Sila buka pautan rasmi perniagaan anda.', 'error');
      await window.CloudAPI.logout();
      state.user = null;
      state.customerTab = 'entry';
      switchPortalView();
      return;
    }

    updateSiteBranding(state.activeBusiness);
    await loadCustomerBookings(false);
    renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
  }

  async function handleLogout() {
    showLoader(true, 'Log keluar...');
    stopAdminAutoSync();
    await window.CloudAPI.logout();
    state.user = null;
    state.myBookings = [];
    state.portalMode = 'customer';
    state.pendingDirectBooking = false;

    const configSlug = String(window.TEMPAHPRO_CONFIG?.businessSlug || '').trim();
    if (configSlug && state.activeBusiness) {
      // Jika folder dikunci tetap melalui js/config.js, kekal pada halaman utama kedai tersebut
      state.lockedSlug = configSlug;
      renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
    } else {
      // Kembali ke Menu Utama (bersihkan ?biz= daripada URL)
      state.lockedSlug = '';
      state.activeBusiness = null;
      state.businessServices = [];
      state.customerTab = 'entry';
      try {
        const baseUrl = window.location.href.split('?')[0].split('#')[0];
        if (window.location.href !== baseUrl) {
          window.history.replaceState(null, '', baseUrl);
        }
      } catch (_) {}
      updateSiteBranding(null);
      switchPortalView();
    }
    showLoader(false);
    showToast('Anda telah berjaya log keluar.', 'info');
  }

  /* ==================== CUSTOMER BOOKINGS & CALENDAR ==================== */
  async function loadCustomerBookings(showSpin = false) {
    if (!state.user) return;
    if (showSpin) showLoader(true, 'Menyegerak tempahan anda...');
    try {
      const bizId = state.activeBusiness?.id || state.user.business_id || null;
      const rows = await window.CloudAPI.getMyBookings(bizId);
      state.myBookings = Array.isArray(rows) ? rows : [];
      if (state.portalMode === 'customer') {
        if (state.customerTab === 'bookings') renderCustomerBookings();
        if (state.customerTab === 'calendar') renderCustomerCalendar();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (showSpin) showLoader(false);
    }
  }

  function renderCustomerBookings() {
    const all = state.myBookings;
    const activeCount = all.filter(b => ['menunggu', 'disahkan', 'sedang_berjalan'].includes(b.status)).length;
    const totalPaid = all.reduce((s, b) => s + Number(b.deposit_paid || 0), 0);
    const totalBal = all.filter(b => b.status !== 'dibatalkan').reduce((s, b) => s + Number(b.balance_due || 0), 0);

    const bizName = state.activeBusiness?.name || 'perniagaan ini';
    if ($('my-bookings-subtitle')) {
      $('my-bookings-subtitle').textContent = `Pantau semua tempahan anda di ${bizName}, hantar rujukan deposit atau cetak resit rasmi.`;
    }
    $('customer-kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon"><i data-lucide="calendar-check"></i></div>
        <div class="kpi-meta"><small>Jumlah Tempahan</small><strong>${all.length}</strong><span>Di ${escapeHtml(bizName)}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon amber"><i data-lucide="clock"></i></div>
        <div class="kpi-meta"><small>Akan Datang</small><strong>${activeCount}</strong><span>Tempahan aktif</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon green"><i data-lucide="check-circle-2"></i></div>
        <div class="kpi-meta"><small>Deposit Disahkan</small><strong>${formatRM(totalPaid)}</strong><span>Telah dibayar</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon blue"><i data-lucide="wallet"></i></div>
        <div class="kpi-meta"><small>Baki Belum Selesai</small><strong>${formatRM(totalBal)}</strong><span>Bayar semasa hadir</span></div>
      </div>
    `;

    const filtered = state.customerStatusFilter === 'semua'
      ? all
      : all.filter(b => b.status === state.customerStatusFilter);

    const listEl = $('my-bookings-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="cat-medallion sm" style="margin:0 auto 12px;"><i data-lucide="calendar-plus"></i></div>
          <h4>Belum ada rekod tempahan</h4>
          <p class="muted small mb-16">Pilih pakej dan slot masa di ${escapeHtml(bizName)} untuk membuat tempahan pertama anda.</p>
          <button class="btn btn-gradient" id="btn-empty-book-now"><i data-lucide="calendar-plus"></i> Buat Tempahan Sekarang</button>
        </div>
      `;
      const eb = $('btn-empty-book-now');
      if (eb) eb.addEventListener('click', () => {
        if (state.activeBusiness) renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
      });
      refreshIcons();
      return;
    }

    listEl.innerHTML = filtered.map(b => {
      const cat = CATEGORY_META[b.category] || { label: b.category };
      const st = STATUS_META[b.status] || { label: b.status, badge: 'badge-gray' };
      const dp = DEPOSIT_META[b.deposit_status] || { label: b.deposit_status, badge: 'badge-gray' };

      const stageIdx = b.status === 'selesai' ? 4
        : b.status === 'disahkan' || b.status === 'sedang_berjalan' ? 3
        : b.deposit_status === 'menunggu_semakan' || b.deposit_status === 'disahkan' ? 2 : 1;

      const canPay = b.status !== 'dibatalkan' && Number(b.balance_due) > 0;
      const canModify = ['menunggu', 'disahkan'].includes(b.status);
      const waText = encodeURIComponent(
        `Salam ${b.business_name}, saya ${b.customer_name} ingin bertanya tentang tempahan kod *${b.booking_code}* (${b.service_name} pada ${formatDateMY(b.booking_date)}, ${b.time_slot}).`
      );
      const waUrl = `https://wa.me/${normalizeMYPhone(b.business_whatsapp)}?text=${waText}`;

      return `
        <article class="booking-item-card status-${b.status}">
          <div class="bk-card-top">
            <div>
              <div class="bk-code-row">
                <span class="bk-code">${escapeHtml(b.booking_code)}</span>
                ${b.receipt_no ? `<span class="badge badge-orange">Resit: ${escapeHtml(b.receipt_no)}</span>` : ''}
                <span class="badge ${st.badge}">${st.label}</span>
                <span class="badge ${dp.badge}">${dp.label}</span>
              </div>
              <h3>${escapeHtml(b.service_name)}</h3>
            </div>
            <div style="text-align:right;">
              <div class="small muted">Jumlah</div>
              <strong style="font-size:1.15rem;" class="tabular">${formatRM(b.total_amount)}</strong>
            </div>
          </div>

          <div class="bk-info-grid">
            <div class="bk-info-cell"><small>Tarikh &amp; Slot</small><strong>${formatDateMY(b.booking_date)} • ${escapeHtml(b.time_slot)}</strong></div>
            <div class="bk-info-cell"><small>Kuantiti</small><strong>${b.quantity} ${escapeHtml(b.unit_type || 'sesi')}</strong></div>
            <div class="bk-info-cell"><small>Deposit Disahkan</small><strong class="text-green">${formatRM(b.deposit_paid)} / ${formatRM(b.deposit_required)}</strong></div>
            <div class="bk-info-cell"><small>Baki Bayaran</small><strong class="text-crimson">${formatRM(b.balance_due)}</strong></div>
          </div>

          ${b.status !== 'dibatalkan' ? `
          <div class="bk-progress-track">
            <div class="bk-stage ${stageIdx > 1 ? 'done' : 'current'}">1. Ditempah</div>
            <div class="bk-stage ${stageIdx > 2 ? 'done' : stageIdx === 2 ? 'current' : ''}">2. Semakan Deposit</div>
            <div class="bk-stage ${stageIdx > 3 ? 'done' : stageIdx === 3 ? 'current' : ''}">3. Disahkan</div>
            <div class="bk-stage ${stageIdx === 4 ? 'current' : ''}">4. Selesai</div>
          </div>` : ''}

          ${b.notes ? `<p class="small muted mb-16"><strong>Catatan:</strong> ${escapeHtml(b.notes)}</p>` : ''}

          <div class="bk-card-actions">
            <div class="bk-btn-row">
              ${canPay ? `<button class="btn btn-gradient btn-sm" data-cust-pay="${b.id}"><i data-lucide="credit-card"></i> Bayar Baki (${formatRM(b.balance_due)})</button>` : ''}
              <button class="btn btn-outline btn-sm" data-cust-receipt="${b.id}"><i data-lucide="file-text"></i> Resit Digital</button>
              <a class="btn btn-wa-green btn-sm" href="${waUrl}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i> WhatsApp ${escapeHtml(b.business_name)}</a>
            </div>
            ${canModify ? `
            <div class="bk-btn-row">
              <button class="btn btn-outline btn-xs" data-cust-reschedule="${b.id}"><i data-lucide="calendar-sync"></i> Tukar Jadual</button>
              <button class="btn btn-danger-outline btn-xs" data-cust-cancel="${b.id}"><i data-lucide="x-circle"></i> Batal</button>
            </div>` : ''}
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('[data-cust-pay]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = state.myBookings.find(x => x.id === btn.dataset.custPay);
        if (bk) openPaymentModal(bk, 'customer');
      });
    });
    listEl.querySelectorAll('[data-cust-receipt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = state.myBookings.find(x => x.id === btn.dataset.custReceipt);
        if (bk) openReceiptModal(bk, false);
      });
    });
    listEl.querySelectorAll('[data-cust-reschedule]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = state.myBookings.find(x => x.id === btn.dataset.custReschedule);
        if (bk) openEditBookingModal(bk, false);
      });
    });
    listEl.querySelectorAll('[data-cust-cancel]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Batalkan tempahan ini?')) return;
        showLoader(true, 'Membatalkan tempahan...');
        try {
          await window.CloudAPI.customerUpdateBooking({ bookingId: btn.dataset.custCancel, action: 'batal' });
          showToast('Tempahan telah dibatalkan.', 'info');
          await loadCustomerBookings(false);
        } catch (err) { showToast(err.message, 'error'); }
        finally { showLoader(false); }
      });
    });

    refreshIcons();
  }

  function renderProfileSection() {
    if (!state.user) return;
    const biz = state.activeBusiness;
    $('profile-avatar-initials').textContent = getInitials(state.user.full_name);
    $('profile-display-name').textContent = state.user.full_name;
    $('profile-display-email').textContent = state.user.email;
    $('profile-role-badge').textContent = biz ? `Pelanggan ${biz.name}` : 'Pelanggan Berdaftar';
    $('prof-name').value = state.user.full_name || '';
    $('prof-phone').value = state.user.phone || '';
    $('prof-address').value = state.user.address || '';

    if (biz) {
      const cat = CATEGORY_META[biz.category] || { icon: 'store' };
      const pLogo = $('profile-biz-logo');
      if (pLogo) pLogo.innerHTML = renderLogoHtml(biz.logo_url, biz.name, cat.icon);
      if ($('profile-biz-name')) $('profile-biz-name').textContent = biz.name;
      if ($('profile-biz-meta')) $('profile-biz-meta').textContent = `${biz.address || biz.city || ''} • ${biz.operating_hours || ''}`;
      if ($('btn-profile-biz-wa')) {
        const msg = encodeURIComponent(`Salam ${biz.name}, saya ${state.user.full_name}.`);
        $('btn-profile-biz-wa').href = `https://wa.me/${normalizeMYPhone(biz.phone_whatsapp)}?text=${msg}`;
      }
      refreshIcons();
    }
  }

  /* ==================== INTERACTIVE CALENDAR ENGINE ==================== */
  function renderCalendarWidget({ bookings, viewDate, selectedISO, titleId, daysId, selTitleId, selCountId, listId, onSelectDate, isAdmin }) {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    $(titleId).textContent = `${MONTHS_MS[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = formatDateISO(new Date());

    const byDate = {};
    bookings.filter(b => b.status !== 'dibatalkan').forEach(b => {
      const k = String(b.booking_date).slice(0, 10);
      if (!byDate[k]) byDate[k] = [];
      byDate[k].push(b);
    });

    let html = '';
    for (let i = 0; i < startOffset; i++) html += '<div class="cal-day empty"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const list = byDate[iso] || [];
      const dots = list.slice(0, 4).map(b => `<i class="dot dot-${b.category}"></i>`).join('');
      const cls = ['cal-day', iso === todayISO ? 'today' : '', iso === selectedISO ? 'selected' : ''].filter(Boolean).join(' ');
      html += `
        <button type="button" class="${cls}" data-cal-iso="${iso}">
          <span class="cal-day-num">${d}</span>
          <div class="cal-dots">${dots}${list.length ? `<span class="cal-count-pill">${list.length}</span>` : ''}</div>
        </button>
      `;
    }

    const daysEl = $(daysId);
    daysEl.innerHTML = html;
    daysEl.querySelectorAll('[data-cal-iso]').forEach(btn => {
      btn.addEventListener('click', () => onSelectDate(btn.dataset.calIso));
    });

    const dayItems = byDate[selectedISO] || [];
    $(selTitleId).textContent = `Jadual ${formatDateMY(selectedISO)}`;
    $(selCountId).textContent = `${dayItems.length} Tempahan`;

    const listEl = $(listId);
    if (dayItems.length === 0) {
      listEl.innerHTML = `<p class="muted small">Tiada tempahan pada ${formatDateMY(selectedISO)}.</p>`;
    } else {
      listEl.innerHTML = dayItems.map(b => {
        const st = STATUS_META[b.status] || { label: b.status, badge: 'badge-gray' };
        return `
          <div class="agenda-item">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <strong class="small text-crimson">${escapeHtml(b.time_slot)}</strong>
              <span class="badge ${st.badge}">${st.label}</span>
            </div>
            <h4>${escapeHtml(b.service_name)}</h4>
            <p><strong>${escapeHtml(b.business_name)}</strong> • ${escapeHtml(b.customer_name)}</p>
            <p class="small">Deposit: ${formatRM(b.deposit_paid)} • Baki: ${formatRM(b.balance_due)}</p>
            ${isAdmin ? `
              <div class="mt-12" style="display:flex;gap:6px;">
                <button class="btn btn-outline btn-xs" data-cal-edit="${b.id}">Urus</button>
                <button class="btn btn-wa-green btn-xs" data-cal-wa="${b.id}">WhatsApp</button>
              </div>` : ''}
          </div>
        `;
      }).join('');

      if (isAdmin) {
        listEl.querySelectorAll('[data-cal-edit]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bk = state.adminData.bookings.find(x => x.id === btn.dataset.calEdit);
            if (bk) openEditBookingModal(bk, true);
          });
        });
        listEl.querySelectorAll('[data-cal-wa]').forEach(btn => {
          btn.addEventListener('click', () => jumpToWhatsAppForBooking(btn.dataset.calWa));
        });
      }
    }
    refreshIcons();
  }

  function renderCustomerCalendar() {
    renderCalendarWidget({
      bookings: state.myBookings,
      viewDate: state.custCalDate,
      selectedISO: state.custCalSelected,
      titleId: 'cust-cal-title',
      daysId: 'cust-cal-days',
      selTitleId: 'cust-cal-selected-title',
      selCountId: 'cust-cal-selected-count',
      listId: 'cust-cal-day-list',
      isAdmin: false,
      onSelectDate: (iso) => { state.custCalSelected = iso; renderCustomerCalendar(); }
    });
  }

  /* ==================== ADMIN PORTAL (LIVE AUTO-SYNC) ==================== */
  function buildAdminDataSignature(data) {
    const bks = data?.bookings || [];
    const pays = data?.payments || [];
    const custs = data?.customers || [];
    const bkKey = bks.map(b => `${b.id}:${b.status}:${b.deposit_status}:${b.updated_at || ''}`).join('|');
    const payKey = pays.map(p => `${p.id}:${p.status}`).join('|');
    return `${bks.length}#${pays.length}#${custs.length}#${bkKey}#${payKey}`;
  }

  async function loadAdminDashboard(showSpin = false) {
    if (!state.user) return;
    if (showSpin) showLoader(true, 'Memuatkan data perniagaan anda...');
    try {
      const data = await window.CloudAPI.getAdminDashboard(state.adminActiveBusinessId);
      state.adminData = data;
      state.adminLastSig = buildAdminDataSignature(data);
      if (data.business) state.adminActiveBusinessId = data.business.id;
      if (Array.isArray(data.my_businesses)) state.user.businesses = data.my_businesses;
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (showSpin) showLoader(false);
    }
  }

  async function syncAdminSilently() {
    if (state.adminSyncInFlight || !state.user || state.portalMode !== 'admin' || document.hidden) return;
    if (document.querySelectorAll('.modal-backdrop:not(.hidden)').length > 0) return;
    state.adminSyncInFlight = true;
    try {
      const prevIds = new Set((state.adminData.bookings || []).map(b => b.id));
      const prevPayIds = new Set((state.adminData.payments || []).map(p => p.id));
      const data = await window.CloudAPI.getAdminDashboard(state.adminActiveBusinessId);
      const nextSig = buildAdminDataSignature(data);
      if (nextSig !== state.adminLastSig) {
        const newBookings = (data.bookings || []).filter(b => !prevIds.has(b.id));
        const newPayments = (data.payments || []).filter(p => !prevPayIds.has(p.id) && p.status === 'menunggu_semakan');
        state.adminData = data;
        state.adminLastSig = nextSig;
        if (data.business) state.adminActiveBusinessId = data.business.id;
        // Avoid resetting user typing inside settings or WhatsApp editor
        if (state.adminTab !== 'settings' && state.adminTab !== 'whatsapp') {
          renderAdminHeaderAndTab();
        }
        if (prevIds.size > 0 || newBookings.length > 0) {
          if (newBookings.length > 0) {
            const latest = newBookings[0];
            showToast(`🔔 Tempahan baharu diterima: ${latest.customer_name} (${latest.service_name})`, 'success');
          } else if (newPayments.length > 0) {
            showToast(`🔔 Resit bayaran baharu diterima (${newPayments[0].receipt_no || newPayments[0].booking_code})`, 'info');
          }
        }
      }
    } catch (_) {
      // Silent background sync — ignore transient network hiccups
    } finally {
      state.adminSyncInFlight = false;
    }
  }

  function startAdminAutoSync() {
    stopAdminAutoSync();
    state.adminSyncTimer = setInterval(syncAdminSilently, 6000);
  }

  function stopAdminAutoSync() {
    if (state.adminSyncTimer) {
      clearInterval(state.adminSyncTimer);
      state.adminSyncTimer = null;
    }
  }

  function renderAdminHeaderAndTab() {
    const biz = state.adminData.business;
    const myBizs = state.adminData.my_businesses || [];

    const switcher = $('admin-biz-switcher');
    switcher.innerHTML = myBizs.map(b => `<option value="${b.id}" ${biz && b.id === biz.id ? 'selected' : ''}>🏢 ${escapeHtml(b.name)}</option>`).join('');
    switcher.classList.toggle('hidden', myBizs.length <= 1);

    if (biz) {
      updateSiteBranding(biz);
      const cat = getCategoryMeta(biz.category);
      const adminLogoEl = $('admin-active-biz-logo');
      if (adminLogoEl) {
        adminLogoEl.classList.toggle('has-logo', isValidLogoUrl(biz.logo_url));
        adminLogoEl.innerHTML = renderLogoHtml(biz.logo_url, biz.name, cat.icon || 'building-2');
      }
      $('admin-active-biz-cat').textContent = cat.label.toUpperCase();
      $('admin-page-title').textContent = biz.name;
      $('admin-page-subtitle').textContent = `${biz.city || biz.address || ''} • ${biz.operating_hours || ''}`;
    }

    if (state.adminTab === 'dashboard') renderAdminOverview();
    else if (state.adminTab === 'bookings') renderAdminBookingsTab();
    else if (state.adminTab === 'calendar') renderAdminCalendarTab();
    else if (state.adminTab === 'customers') renderAdminCustomersTab();
    else if (state.adminTab === 'payments') renderAdminPaymentsTab();
    else if (state.adminTab === 'whatsapp') renderAdminWhatsAppTab();
    else if (state.adminTab === 'services') renderAdminServicesTab();
    else if (state.adminTab === 'settings') renderAdminSettingsTab();

    refreshIcons();
  }

  function renderAdminOverview() {
    const bookings = state.adminData.bookings || [];
    const payments = state.adminData.payments || [];
    const validBk = bookings.filter(b => b.status !== 'dibatalkan');

    const pendingBk = bookings.filter(b => b.status === 'menunggu').length;
    const pendingPay = payments.filter(p => p.status === 'menunggu_semakan').length;
    const totalCollected = payments.filter(p => p.status === 'disahkan').reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalSales = validBk.reduce((s, b) => s + Number(b.total_amount || 0), 0);
    const depReq = validBk.reduce((s, b) => s + Number(b.deposit_required || 0), 0);
    const depPaid = validBk.reduce((s, b) => s + Math.min(Number(b.deposit_paid || 0), Number(b.deposit_required || 0)), 0);

    $('admin-kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon"><i data-lucide="calendar-days"></i></div>
        <div class="kpi-meta"><small>Tempahan Perniagaan</small><strong>${bookings.length}</strong><span>${validBk.length} aktif &amp; selesai</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon amber"><i data-lucide="alert-circle"></i></div>
        <div class="kpi-meta"><small>Menunggu Tindakan</small><strong>${pendingBk + pendingPay}</strong><span>${pendingBk} slot • ${pendingPay} resit</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon green"><i data-lucide="banknote"></i></div>
        <div class="kpi-meta"><small>Kutipan Disahkan</small><strong>${formatRM(totalCollected)}</strong><span>Deposit &amp; baki sah</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon blue"><i data-lucide="trending-up"></i></div>
        <div class="kpi-meta"><small>Jumlah Nilai Tempahan</small><strong>${formatRM(totalSales)}</strong><span>Perniagaan aktif ini</span></div>
      </div>
    `;

    const pct = depReq > 0 ? Math.min(100, Math.round((depPaid / depReq) * 100)) : 0;
    $('admin-donut-pct').textContent = `${pct}%`;
    $('admin-donut-circle').setAttribute('stroke-dashoffset', String(251.2 - (251.2 * pct) / 100));

    // Status bars
    const stCounts = { menunggu: 0, disahkan: 0, selesai: 0, dibatalkan: 0 };
    bookings.forEach(b => { if (stCounts[b.status] !== undefined) stCounts[b.status]++; });
    const maxSt = Math.max(1, ...Object.values(stCounts));
    $('admin-status-bars').innerHTML = Object.keys(stCounts).map(k => `
      <div class="mini-bar-item">
        <div class="mini-bar-top"><span>${STATUS_META[k].label}</span><strong>${stCounts[k]}</strong></div>
        <div class="berfest-progress"><div class="berfest-progress-fill" style="width:${Math.max(8, Math.round((stCounts[k] / maxSt) * 100))}%"></div></div>
      </div>
    `).join('');

    // Chart.js by service in this business
    const svcRev = {};
    (state.adminData.services || []).forEach(s => { svcRev[s.name] = 0; });
    validBk.forEach(b => { svcRev[b.service_name] = (svcRev[b.service_name] || 0) + Number(b.total_amount || 0); });
    const labels = Object.keys(svcRev);
    const values = labels.map(l => svcRev[l]);

    const canvas = $('admin-category-chart');
    if (canvas && window.Chart) {
      if (state.chartInstance) state.chartInstance.destroy();
      state.chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
          labels: labels.length ? labels.map(l => l.length > 22 ? l.slice(0, 22) + '…' : l) : ['Tiada Data'],
          datasets: [{
            label: 'Jualan (RM)',
            data: values.length ? values : [0],
            backgroundColor: ['#FFD43B', '#FBA229', '#F36F21', '#EA580C', '#C9200C'],
            borderRadius: 10,
            maxBarThickness: 44
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, grid: { color: '#F1F5F9' } }, x: { grid: { display: false } } }
        }
      });
    }

    // Urgent Pending
    const urgentPays = payments.filter(p => p.status === 'menunggu_semakan');
    const urgentBks = bookings.filter(b => b.status === 'menunggu');
    $('urgent-pending-count').textContent = urgentPays.length + urgentBks.length;

    let urgentHtml = '';
    urgentPays.slice(0, 4).forEach(p => {
      const hasProof = isValidLogoUrl(p.proof_image_url);
      urgentHtml += `
        <div class="urgent-item">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            ${hasProof ? `<button type="button" class="proof-mini-thumb-btn" data-view-proof="${p.id}" title="Lihat Gambar Resit"><img src="${escapeHtml(p.proof_image_url)}" alt="Resit" /></button>` : ''}
            <div style="min-width:0;">
              <h4>Semak Bayaran: ${escapeHtml(p.booking_code)} (${formatRM(p.amount)})</h4>
              <p>${escapeHtml(p.customer_name || '-')} • ${escapeHtml(p.method)} • ${escapeHtml(p.receipt_no || p.reference_no || '-')}</p>
            </div>
          </div>
          <div class="table-actions">
            ${hasProof ? `<button class="btn btn-outline btn-xs" data-view-proof="${p.id}"><i data-lucide="image"></i> Resit</button>` : ''}
            <button class="btn btn-gradient btn-xs" data-quick-verify="${p.id}">Sahkan</button>
          </div>
        </div>
      `;
    });
    urgentBks.slice(0, 4).forEach(b => {
      const bkProof = payments.find(p => p.booking_id === b.id && isValidLogoUrl(p.proof_image_url));
      urgentHtml += `
        <div class="urgent-item">
          <div>
            <h4>Tempahan Menunggu: ${escapeHtml(b.service_name)}</h4>
            <p>${escapeHtml(b.customer_name)} • ${formatDateMY(b.booking_date)} (${escapeHtml(b.time_slot)})</p>
          </div>
          <div class="table-actions">
            ${bkProof ? `<button class="btn btn-outline btn-xs" data-view-proof="${bkProof.id}"><i data-lucide="image"></i> Resit</button>` : ''}
            <button class="btn btn-outline btn-xs" data-quick-approve="${b.id}">Sahkan Slot</button>
          </div>
        </div>
      `;
    });
    $('admin-urgent-list').innerHTML = urgentHtml || '<p class="muted small">Tiada tindakan tertunggak bagi perniagaan ini.</p>';

    $('admin-urgent-list').querySelectorAll('[data-view-proof]').forEach(btn => btn.addEventListener('click', () => {
      const pay = payments.find(x => x.id === btn.dataset.viewProof);
      if (pay) openProofViewerModal(pay);
    }));
    $('admin-urgent-list').querySelectorAll('[data-quick-verify]').forEach(btn => btn.addEventListener('click', () => handleVerifyPayment(btn.dataset.quickVerify, 'disahkan')));
    $('admin-urgent-list').querySelectorAll('[data-quick-approve]').forEach(btn => btn.addEventListener('click', () => handleQuickStatusChange(btn.dataset.quickApprove, 'disahkan')));

    // Upcoming WA reminders
    const todayISO = formatDateISO(new Date());
    const upcoming = bookings
      .filter(b => !['dibatalkan', 'selesai'].includes(b.status) && String(b.booking_date).slice(0, 10) >= todayISO)
      .sort((a, b) => String(a.booking_date).localeCompare(String(b.booking_date)));

    $('urgent-wa-count').textContent = upcoming.length;
    $('admin-upcoming-wa-list').innerHTML = upcoming.slice(0, 5).map(b => `
      <div class="urgent-item">
        <div>
          <h4>${escapeHtml(b.customer_name)} • ${formatDateMY(b.booking_date)}</h4>
          <p>${escapeHtml(b.service_name)} (${escapeHtml(b.time_slot)}) ${b.wa_reminded_at ? '• ✅ Sudah diingatkan' : '• ⏳ Belum dihantar'}</p>
        </div>
        <button class="btn btn-wa-green btn-xs" data-jump-wa="${b.id}"><i data-lucide="send"></i> WA</button>
      </div>
    `).join('') || '<p class="muted small">Tiada jadual akan datang buat masa ini.</p>';

    $('admin-upcoming-wa-list').querySelectorAll('[data-jump-wa]').forEach(btn => btn.addEventListener('click', () => jumpToWhatsAppForBooking(btn.dataset.jumpWa)));
  }

  /* ---------- ADMIN VISUAL CALENDAR TAB ---------- */
  function renderAdminCalendarTab() {
    const statusFilter = $('admin-cal-status-filter')?.value || 'semua';
    const allBookings = (state.adminData.bookings || []).filter(b => b.status !== 'dibatalkan');
    const filtered = statusFilter === 'semua'
      ? allBookings
      : allBookings.filter(b => b.status === statusFilter);
    const allPays = state.adminData.payments || [];

    const year = state.adminCalDate.getFullYear();
    const month = state.adminCalDate.getMonth();
    const ymPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    $('admin-main-cal-title').textContent = `${MONTHS_MS[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = formatDateISO(new Date());

    const byDate = {};
    filtered.forEach(b => {
      const k = String(b.booking_date).slice(0, 10);
      if (!byDate[k]) byDate[k] = [];
      byDate[k].push(b);
    });

    // Monthly stats pills
    const monthBookings = filtered.filter(b => String(b.booking_date).startsWith(ymPrefix));
    const mPending = monthBookings.filter(b => b.status === 'menunggu').length;
    const mConfirmed = monthBookings.filter(b => b.status === 'disahkan' || b.status === 'sedang_berjalan').length;
    const statsEl = $('admin-cal-month-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <span class="badge badge-orange">${monthBookings.length} Tempahan</span>
        ${mPending > 0 ? `<span class="badge badge-amber">${mPending} Menunggu</span>` : ''}
        ${mConfirmed > 0 ? `<span class="badge badge-green">${mConfirmed} Disahkan</span>` : ''}
      `;
    }

    // Show quick jump button if this month has 0 bookings but there are bookings in another month
    const jumpBtn = $('admin-main-cal-jump');
    if (jumpBtn) {
      const nearest = filtered
        .map(b => String(b.booking_date).slice(0, 10))
        .sort()
        .find(d => d >= todayISO) || filtered.map(b => String(b.booking_date).slice(0, 10)).sort().pop();
      const showJump = monthBookings.length === 0 && Boolean(nearest);
      jumpBtn.classList.toggle('hidden', !showJump);
      if (showJump) jumpBtn.dataset.jumpIso = nearest;
    }

    // Build rich monthly calendar cells with booking event pills
    let html = '';
    for (let i = 0; i < startOffset; i++) html += '<div class="acal-cell empty"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const list = (byDate[iso] || []).slice().sort((a, b) => String(a.time_slot).localeCompare(String(b.time_slot)));
      const cls = [
        'acal-cell',
        iso === todayISO ? 'today' : '',
        iso === state.adminCalSelected ? 'selected' : '',
        list.length > 0 ? 'has-events' : ''
      ].filter(Boolean).join(' ');

      const pillsHtml = list.slice(0, 3).map(b => {
        const shortTime = String(b.time_slot || '').replace(/^Check-in\s*/i, '').slice(0, 8);
        const shortName = String(b.customer_name || '').split(' ')[0];
        const tip = `${b.time_slot} — ${b.customer_name} (${b.service_name})`;
        return `<div class="acal-event st-${escapeHtml(b.status)}" title="${escapeHtml(tip)}">
          <span class="acal-ev-time">${escapeHtml(shortTime)}</span>
          <span class="acal-ev-name">${escapeHtml(shortName)}</span>
        </div>`;
      }).join('');
      const moreHtml = list.length > 3 ? `<div class="acal-more">+${list.length - 3} lagi</div>` : '';

      html += `
        <button type="button" class="${cls}" data-acal-iso="${iso}">
          <div class="acal-cell-top">
            <span class="acal-day-num">${d}</span>
            ${list.length > 0 ? `<span class="acal-badge">${list.length}</span>` : ''}
          </div>
          <div class="acal-events">${pillsHtml}${moreHtml}</div>
        </button>
      `;
    }

    const daysEl = $('admin-main-cal-days');
    daysEl.innerHTML = html;
    daysEl.querySelectorAll('[data-acal-iso]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.adminCalSelected = btn.dataset.acalIso;
        renderAdminCalendarTab();
      });
    });

    // Side daily agenda
    const dayItems = (byDate[state.adminCalSelected] || []).slice().sort((a, b) => String(a.time_slot).localeCompare(String(b.time_slot)));
    $('admin-main-cal-sel-title').textContent = formatDateMY(state.adminCalSelected);
    $('admin-main-cal-sel-count').textContent = `${dayItems.length} Tempahan`;

    const daySum = dayItems.reduce((s, b) => s + Number(b.total_amount || 0), 0);
    const totalEl = $('admin-main-cal-sel-total');
    if (totalEl) {
      totalEl.innerHTML = dayItems.length > 0
        ? `<span>Jumlah Jualan Hari Ini</span><strong class="tabular">${formatRM(daySum)}</strong>`
        : '';
      totalEl.classList.toggle('hidden', dayItems.length === 0);
    }

    const listEl = $('admin-main-cal-day-list');
    if (dayItems.length === 0) {
      listEl.innerHTML = `
        <div class="acal-empty-day">
          <p class="muted small mb-16">Tiada tempahan pada ${formatDateMY(state.adminCalSelected)}.</p>
          <button type="button" class="btn btn-outline btn-xs" id="btn-acal-walkin-day">
            <i data-lucide="plus"></i> Tambah Walk-In Tarikh Ini
          </button>
        </div>
      `;
      const wb = $('btn-acal-walkin-day');
      if (wb) wb.addEventListener('click', () => openWalkinModal(state.adminCalSelected));
      refreshIcons();
      return;
    }

    listEl.innerHTML = dayItems.map(b => {
      const st = STATUS_META[b.status] || { label: b.status, badge: 'badge-gray' };
      const dp = DEPOSIT_META[b.deposit_status] || { label: b.deposit_status, badge: 'badge-gray' };
      const proofPay = allPays.find(p => p.booking_id === b.id && isValidLogoUrl(p.proof_image_url));
      return `
        <div class="agenda-item acal-agenda-card st-border-${escapeHtml(b.status)}">
          <div class="acal-agenda-top">
            <strong class="acal-agenda-time"><i data-lucide="clock"></i> ${escapeHtml(b.time_slot)}</strong>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <span class="badge ${st.badge}">${st.label}</span>
              <span class="badge ${dp.badge}">${dp.label}</span>
            </div>
          </div>
          <h4>${escapeHtml(b.service_name)} <span class="small muted">(x${b.quantity})</span></h4>
          <p class="small"><strong>${escapeHtml(b.customer_name)}</strong> • ${escapeHtml(b.customer_phone)}</p>
          <p class="small muted tabular">Jumlah: <strong>${formatRM(b.total_amount)}</strong> • Dibayar: <span class="text-green">${formatRM(b.deposit_paid)}</span> • Baki: <span class="text-crimson">${formatRM(b.balance_due)}</span></p>
          ${b.notes ? `<p class="small muted">📝 ${escapeHtml(b.notes)}</p>` : ''}
          <div class="acal-agenda-actions">
            ${b.status === 'menunggu' ? `<button class="btn btn-gradient btn-xs" data-acal-approve="${b.id}"><i data-lucide="check"></i> Sahkan</button>` : ''}
            ${proofPay ? `<button class="btn btn-outline btn-xs" data-acal-proof="${proofPay.id}"><i data-lucide="image"></i> Resit Bayaran</button>` : ''}
            <button class="btn btn-outline btn-xs" data-acal-edit="${b.id}"><i data-lucide="edit-3"></i> Urus</button>
            <button class="btn btn-wa-green btn-xs" data-acal-wa="${b.id}"><i data-lucide="message-circle"></i> WA</button>
            <button class="btn btn-outline btn-xs" data-acal-rcpt="${b.id}" title="Resit Rasmi"><i data-lucide="printer"></i></button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-acal-approve]').forEach(btn => btn.addEventListener('click', () => handleQuickStatusChange(btn.dataset.acalApprove, 'disahkan')));
    listEl.querySelectorAll('[data-acal-proof]').forEach(btn => btn.addEventListener('click', () => {
      const pay = allPays.find(x => x.id === btn.dataset.acalProof);
      if (pay) openProofViewerModal(pay);
    }));
    listEl.querySelectorAll('[data-acal-edit]').forEach(btn => btn.addEventListener('click', () => {
      const bk = (state.adminData.bookings || []).find(x => x.id === btn.dataset.acalEdit);
      if (bk) openEditBookingModal(bk, true);
    }));
    listEl.querySelectorAll('[data-acal-wa]').forEach(btn => btn.addEventListener('click', () => jumpToWhatsAppForBooking(btn.dataset.acalWa)));
    listEl.querySelectorAll('[data-acal-rcpt]').forEach(btn => btn.addEventListener('click', () => {
      const bk = (state.adminData.bookings || []).find(x => x.id === btn.dataset.acalRcpt);
      if (bk) openReceiptModal(bk, false);
    }));

    refreshIcons();
  }

  /* ---------- ADMIN CUSTOMERS CRM & FOLLOW-UP TAB ---------- */
  function renderAdminCustomersTab() {
    const customers = state.adminData.customers || [];
    const biz = state.adminData.business || {};
    const repeatCount = customers.filter(c => Number(c.total_bookings || 0) >= 2).length;
    const totalSpentAll = customers.reduce((s, c) => s + Number(c.total_spent || 0), 0);
    const withBalanceCount = customers.filter(c => Number(c.unpaid_balance || 0) > 0).length;

    $('admin-cust-kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon"><i data-lucide="users"></i></div>
        <div class="kpi-meta"><small>Jumlah Pelanggan</small><strong>${customers.length}</strong><span>Berdaftar &amp; tempahan</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon green"><i data-lucide="repeat"></i></div>
        <div class="kpi-meta"><small>Pelanggan Berulang</small><strong>${repeatCount}</strong><span>≥ 2 tempahan</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon blue"><i data-lucide="banknote"></i></div>
        <div class="kpi-meta"><small>Jumlah Nilai Belian</small><strong>${formatRM(totalSpentAll)}</strong><span>Keseluruhan pelanggan</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon amber"><i data-lucide="bell-ring"></i></div>
        <div class="kpi-meta"><small>Ada Baki / Follow-Up</small><strong>${withBalanceCount}</strong><span>Perlu peringatan</span></div>
      </div>
    `;

    const q = ($('admin-customer-search')?.value || '').trim().toLowerCase();
    const flt = state.adminCustomerFilter || 'semua';

    const filtered = customers.filter(c => {
      const mQ = !q ||
        String(c.full_name || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.last_service_name || '').toLowerCase().includes(q);
      if (!mQ) return false;
      if (flt === 'berulang') return Number(c.total_bookings || 0) >= 2;
      if (flt === 'ada_baki') return Number(c.unpaid_balance || 0) > 0;
      if (flt === 'baru') return Number(c.total_bookings || 0) === 0;
      return true;
    });

    const tbody = $('admin-customers-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:34px;" class="muted">Tiada maklumat pelanggan ditemui.</td></tr>';
      refreshIcons();
      return;
    }

    const shopUrl = biz.slug ? buildBusinessShareUrl(biz.slug) : '';
    tbody.innerHTML = filtered.map((c, idx) => {
      const bkCnt = Number(c.total_bookings || 0);
      const doneCnt = Number(c.completed_bookings || 0);
      const bal = Number(c.unpaid_balance || 0);
      const lastSvc = c.last_service_name || '';
      const followMsg = bal > 0
        ? `Assalamualaikum / Salam Sejahtera *${c.full_name}* 👋\n\nKami dari *${biz.name || 'kedai kami'}* ingin membuat susulan mesra mengenai tempahan anda (${lastSvc || 'perkhidmatan kami'}). Terdapat baki sebanyak *${formatRM(bal)}* yang belum diselesaikan.\n\nJika ada sebarang pertanyaan atau ingin mengesahkan jadual, sila balas mesej ini ya. Terima kasih! 😊`
        : (lastSvc
          ? `Assalamualaikum / Salam Sejahtera *${c.full_name}* 👋\n\nApa khabar? Kami dari *${biz.name || 'kedai kami'}* ingin bertanya khabar selepas sesi *${lastSvc}* anda sebelum ini.\n\nJika ingin menempah sesi seterusnya, boleh buat tempahan pantas di sini:\n${shopUrl}\n\nTerima kasih atas sokongan anda! ✨`
          : `Assalamualaikum / Salam Sejahtera *${c.full_name}* 👋\n\nTerima kasih kerana mendaftar sebagai pelanggan *${biz.name || 'kami'}*! Jika ingin membuat tempahan pertama anda, boleh pilih pakej dan slot masa terus di sini:\n${shopUrl}\n\nKami sedia membantu! 😊`);
      const waUrl = `https://wa.me/${normalizeMYPhone(c.phone)}?text=${encodeURIComponent(followMsg)}`;

      return `
        <tr>
          <td>
            <div class="cust-cell-profile">
              <div class="cust-avatar-sm">${escapeHtml(getInitials(c.full_name))}</div>
              <div>
                <strong>${escapeHtml(c.full_name)}</strong>
                <div class="small muted">
                  <span class="badge ${c.is_registered ? 'badge-green' : 'badge-gray'}" style="font-size:0.65rem;padding:2px 7px;">${c.is_registered ? 'Berdaftar' : 'Walk-In'}</span>
                  ${c.registered_at ? ` • Daftar ${formatDateMY(c.registered_at)}` : ''}
                </div>
                ${c.address ? `<div class="small muted">📍 ${escapeHtml(c.address)}</div>` : ''}
              </div>
            </div>
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <strong>${escapeHtml(c.phone || '-')}</strong>
              ${c.phone ? `<button type="button" class="cust-copy-btn" data-copy-phone="${escapeHtml(c.phone)}" title="Salin No. Telefon"><i data-lucide="copy"></i></button>` : ''}
            </div>
            <div class="small muted">${escapeHtml(c.email || '-')}</div>
          </td>
          <td>
            <div><strong>${bkCnt} Tempahan</strong> <span class="small muted">(${doneCnt} selesai)</span></div>
            ${lastSvc ? `<div class="small muted">Terakhir: <strong>${escapeHtml(lastSvc)}</strong></div>` : '<div class="small muted">Belum membuat tempahan</div>'}
            ${c.last_booking_date ? `<div class="small muted">Tarikh: ${formatDateMY(c.last_booking_date)}</div>` : ''}
          </td>
          <td class="tabular">
            <div>Jumlah: <strong>${formatRM(c.total_spent)}</strong></div>
            ${bal > 0
              ? `<div class="small text-crimson">Baki: <strong>${formatRM(bal)}</strong></div>`
              : `<div class="small text-green">Tiada baki tertunggak</div>`}
          </td>
          <td>
            <div class="table-actions">
              ${c.phone ? `<a class="btn btn-wa-green btn-xs" href="${waUrl}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i> Follow-Up WA</a>` : ''}
              ${bkCnt > 0 ? `<button type="button" class="btn btn-outline btn-xs" data-cust-history="${escapeHtml(c.full_name)}" title="Lihat Sejarah Tempahan"><i data-lucide="history"></i> Rekod</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-copy-phone]').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copyPhone);
          showToast(`No. telefon ${btn.dataset.copyPhone} disalin!`, 'success');
        } catch (_) {
          showToast(`No. telefon: ${btn.dataset.copyPhone}`, 'info');
        }
      });
    });
    tbody.querySelectorAll('[data-cust-history]').forEach(btn => {
      btn.addEventListener('click', () => {
        $('admin-booking-search').value = btn.dataset.custHistory;
        $('admin-filter-status').value = 'semua';
        $('admin-filter-date').value = '';
        state.adminTab = 'bookings';
        state.adminBookingView = 'list';
        switchPortalView();
      });
    });

    refreshIcons();
  }

  function exportCustomersCSV() {
    const customers = state.adminData.customers || [];
    if (!customers.length) { showToast('Tiada maklumat pelanggan untuk dieksport.', 'info'); return; }
    const headers = ['Nama Penuh', 'No WhatsApp', 'Emel', 'Alamat', 'Status Akaun', 'Jumlah Tempahan', 'Selesai', 'Servis Terakhir', 'Tarikh Terakhir', 'Jumlah Belanja (RM)', 'Baki (RM)'];
    const rows = customers.map(c => [
      c.full_name || '',
      c.phone || '',
      c.email || '',
      c.address || '',
      c.is_registered ? 'Berdaftar' : 'Walk-In',
      Number(c.total_bookings || 0),
      Number(c.completed_bookings || 0),
      c.last_service_name || '',
      c.last_booking_date ? formatDateMY(c.last_booking_date) : '',
      Number(c.total_spent || 0).toFixed(2),
      Number(c.unpaid_balance || 0).toFixed(2)
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Pelanggan-${state.adminData.business?.slug || 'perniagaan'}-${formatDateISO(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Senarai pelanggan CSV berjaya dimuat turun!', 'success');
  }

  function renderAdminBookingsTab() {
    const q = ($('admin-booking-search').value || '').trim().toLowerCase();
    const st = $('admin-filter-status').value;
    const dt = $('admin-filter-date').value;

    const list = (state.adminData.bookings || []).filter(b => {
      const mQ = !q || b.booking_code.toLowerCase().includes(q) || b.customer_name.toLowerCase().includes(q) || b.customer_phone.toLowerCase().includes(q) || b.service_name.toLowerCase().includes(q);
      const mSt = st === 'semua' || b.status === st;
      const mDt = !dt || String(b.booking_date).slice(0, 10) === dt;
      return mQ && mSt && mDt;
    });

    $('admin-bookings-list-wrap').classList.toggle('hidden', state.adminBookingView !== 'list');
    $('admin-bookings-cal-wrap').classList.toggle('hidden', state.adminBookingView !== 'calendar');

    if (state.adminBookingView === 'calendar') {
      renderCalendarWidget({
        bookings: list,
        viewDate: state.adminCalDate,
        selectedISO: state.adminCalSelected,
        titleId: 'admin-cal-title',
        daysId: 'admin-cal-days',
        selTitleId: 'admin-cal-selected-title',
        selCountId: 'admin-cal-selected-count',
        listId: 'admin-cal-day-list',
        isAdmin: true,
        onSelectDate: (iso) => { state.adminCalSelected = iso; renderAdminBookingsTab(); }
      });
      return;
    }

    const tbody = $('admin-bookings-tbody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:34px;" class="muted">Tiada tempahan ditemui bagi perniagaan ini.</td></tr>';
      return;
    }

    const allPays = state.adminData.payments || [];
    tbody.innerHTML = list.map(b => {
      const dpMeta = DEPOSIT_META[b.deposit_status] || { label: b.deposit_status, badge: 'badge-gray' };
      const proofPay = allPays.find(p => p.booking_id === b.id && isValidLogoUrl(p.proof_image_url));
      return `
        <tr>
          <td>
            <div class="bk-code" style="display:inline-block;margin-bottom:3px;">${escapeHtml(b.booking_code)}</div>
            ${b.receipt_no ? `<div class="small muted" style="font-family:monospace;font-weight:700;">${escapeHtml(b.receipt_no)}</div>` : ''}
            <div class="small"><strong>${formatDateMY(b.booking_date)}</strong></div>
            <div class="small muted">${escapeHtml(b.time_slot)}</div>
          </td>
          <td>
            <strong>${escapeHtml(b.customer_name)}</strong>
            <div class="small muted">${escapeHtml(b.customer_phone)}</div>
            ${b.notes ? `<div class="small muted">📝 ${escapeHtml(b.notes)}</div>` : ''}
          </td>
          <td>
            <strong>${escapeHtml(b.service_name)}</strong>
            <div class="small muted">${b.quantity} ${escapeHtml(b.unit_type || 'sesi')}</div>
          </td>
          <td class="tabular">
            <div>Jumlah: <strong>${formatRM(b.total_amount)}</strong></div>
            <div class="small text-green">Dibayar: <strong>${formatRM(b.deposit_paid)}</strong></div>
            <div class="small text-crimson">Baki: <strong>${formatRM(b.balance_due)}</strong></div>
            <span class="badge ${dpMeta.badge}" style="margin-top:4px;">${dpMeta.label}</span>
          </td>
          <td>
            <select class="select-input" style="padding:6px 10px;font-size:0.8rem;" data-inline-status="${b.id}">
              ${Object.keys(STATUS_META).map(k => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${STATUS_META[k].label}</option>`).join('')}
            </select>
          </td>
          <td>
            <div class="table-actions">
              ${proofPay ? `<button class="btn btn-gradient btn-xs" data-adm-proof="${proofPay.id}" title="Lihat Bukti Resit Bayaran"><i data-lucide="image"></i></button>` : ''}
              <button class="btn btn-outline btn-xs" data-adm-edit="${b.id}" title="Urus Jadual"><i data-lucide="edit-3"></i></button>
              <button class="btn btn-outline btn-xs" data-adm-pay="${b.id}" title="Rekod Bayaran"><i data-lucide="wallet"></i></button>
              <button class="btn btn-wa-green btn-xs" data-adm-wa="${b.id}" title="WhatsApp"><i data-lucide="message-circle"></i></button>
              <button class="btn btn-outline btn-xs" data-adm-rcpt="${b.id}" title="Resit"><i data-lucide="printer"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-adm-proof]').forEach(btn => btn.addEventListener('click', () => {
      const pay = allPays.find(x => x.id === btn.dataset.admProof);
      if (pay) openProofViewerModal(pay);
    }));
    tbody.querySelectorAll('[data-inline-status]').forEach(sel => sel.addEventListener('change', () => handleQuickStatusChange(sel.dataset.inlineStatus, sel.value)));
    tbody.querySelectorAll('[data-adm-edit]').forEach(btn => btn.addEventListener('click', () => { const bk = state.adminData.bookings.find(x => x.id === btn.dataset.admEdit); if (bk) openEditBookingModal(bk, true); }));
    tbody.querySelectorAll('[data-adm-pay]').forEach(btn => btn.addEventListener('click', () => { const bk = state.adminData.bookings.find(x => x.id === btn.dataset.admPay); if (bk) openPaymentModal(bk, 'admin'); }));
    tbody.querySelectorAll('[data-adm-wa]').forEach(btn => btn.addEventListener('click', () => jumpToWhatsAppForBooking(btn.dataset.admWa)));
    tbody.querySelectorAll('[data-adm-rcpt]').forEach(btn => btn.addEventListener('click', () => { const bk = state.adminData.bookings.find(x => x.id === btn.dataset.admRcpt); if (bk) openReceiptModal(bk, false); }));
    refreshIcons();
  }

  async function handleQuickStatusChange(bookingId, newStatus) {
    showLoader(true, 'Mengemaskini status...');
    try {
      await window.CloudAPI.adminUpdateBooking({ bookingId, status: newStatus });
      showToast(`Status dikemaskini kepada "${STATUS_META[newStatus]?.label || newStatus}".`, 'success');
      await loadAdminDashboard(false);
      renderAdminHeaderAndTab();
    } catch (err) { showToast(err.message, 'error'); }
    finally { showLoader(false); }
  }

  function renderAdminPaymentsTab() {
    const payments = state.adminData.payments || [];
    const bookings = state.adminData.bookings || [];
    const verifiedDep = payments.filter(p => p.status === 'disahkan' && p.payment_type === 'deposit').reduce((s, p) => s + Number(p.amount), 0);
    const pendingSum = payments.filter(p => p.status === 'menunggu_semakan').reduce((s, p) => s + Number(p.amount), 0);
    const totalCol = payments.filter(p => p.status === 'disahkan').reduce((s, p) => s + Number(p.amount), 0);
    const unpaidBal = bookings.filter(b => b.status !== 'dibatalkan').reduce((s, b) => s + Number(b.balance_due), 0);

    $('admin-payment-kpi-grid').innerHTML = `
      <div class="kpi-card"><div class="kpi-icon green"><i data-lucide="shield-check"></i></div><div class="kpi-meta"><small>Deposit Disahkan</small><strong>${formatRM(verifiedDep)}</strong><span>Deposit sah</span></div></div>
      <div class="kpi-card"><div class="kpi-icon amber"><i data-lucide="hourglass"></i></div><div class="kpi-meta"><small>Menunggu Semakan</small><strong>${formatRM(pendingSum)}</strong><span>Perlu pengesahan</span></div></div>
      <div class="kpi-card"><div class="kpi-icon"><i data-lucide="receipt"></i></div><div class="kpi-meta"><small>Baki Belum Kutip</small><strong>${formatRM(unpaidBal)}</strong><span>Tempahan aktif</span></div></div>
      <div class="kpi-card"><div class="kpi-icon blue"><i data-lucide="coins"></i></div><div class="kpi-meta"><small>Jumlah Kutipan</small><strong>${formatRM(totalCol)}</strong><span>Deposit + Baki</span></div></div>
    `;

    const filtered = state.adminPaymentStatusFilter === 'semua' ? payments : payments.filter(p => p.status === state.adminPaymentStatusFilter);
    const tbody = $('admin-payments-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:34px;" class="muted">Tiada rekod bayaran.</td></tr>';
      refreshIcons();
      return;
    }

    const pMap = { menunggu_semakan: ['Menunggu Semakan', 'badge-amber'], disahkan: ['Disahkan', 'badge-green'], ditolak: ['Ditolak', 'badge-crimson'] };
    tbody.innerHTML = filtered.map(p => {
      const [lbl, cls] = pMap[p.status] || [p.status, 'badge-gray'];
      const hasProof = isValidLogoUrl(p.proof_image_url);
      return `
        <tr>
          <td><div class="bk-code" style="display:inline-block;">${escapeHtml(p.booking_code)}</div><div class="small muted">${formatDateTimeMY(p.created_at)}</div></td>
          <td><strong>${escapeHtml(p.customer_name || '-')}</strong><div class="small muted">${escapeHtml(p.service_name || '-')}</div></td>
          <td><span class="badge badge-orange" style="text-transform:uppercase;">${escapeHtml(p.payment_type)}</span><div class="small muted" style="margin-top:4px;">${escapeHtml(p.method)}</div></td>
          <td><strong>${escapeHtml(p.receipt_no || p.reference_no || '-')}</strong>${p.reference_no && p.receipt_no && p.reference_no !== p.receipt_no ? `<div class="small muted">Ruj: ${escapeHtml(p.reference_no)}</div>` : ''}${p.notes ? `<div class="small muted">${escapeHtml(p.notes)}</div>` : ''}</td>
          <td>
            ${hasProof ? `
              <button type="button" class="proof-table-btn" data-pay-proof="${p.id}" title="Klik untuk lihat gambar resit penuh">
                <img src="${escapeHtml(p.proof_image_url)}" alt="Bukti Resit" />
                <span>Lihat</span>
              </button>` : '<span class="small muted">Tiada gambar</span>'}
          </td>
          <td class="tabular"><strong>${formatRM(p.amount)}</strong></td>
          <td><span class="badge ${cls}">${lbl}</span></td>
          <td>
            ${p.status === 'menunggu_semakan' ? `
              <div class="table-actions">
                <button class="btn btn-gradient btn-xs" data-verify-ok="${p.id}">Sahkan</button>
                <button class="btn btn-danger-outline btn-xs" data-verify-no="${p.id}">Tolak</button>
              </div>` : `<span class="small muted">${p.verified_at ? formatDateTimeMY(p.verified_at) : 'Selesai'}</span>`}
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-pay-proof]').forEach(btn => btn.addEventListener('click', () => {
      const pay = payments.find(x => x.id === btn.dataset.payProof);
      if (pay) openProofViewerModal(pay);
    }));
    tbody.querySelectorAll('[data-verify-ok]').forEach(btn => btn.addEventListener('click', () => handleVerifyPayment(btn.dataset.verifyOk, 'disahkan')));
    tbody.querySelectorAll('[data-verify-no]').forEach(btn => btn.addEventListener('click', () => handleVerifyPayment(btn.dataset.verifyNo, 'ditolak')));
    refreshIcons();
  }

  function openProofViewerModal(p) {
    if (!p) return;
    const pMap = { menunggu_semakan: ['Menunggu Semakan', 'badge-amber'], disahkan: ['Disahkan', 'badge-green'], ditolak: ['Ditolak', 'badge-crimson'] };
    const [lbl, cls] = pMap[p.status] || [p.status, 'badge-gray'];
    $('proof-viewer-title').textContent = `Bukti Bayaran • ${p.booking_code}`;
    $('proof-viewer-body').innerHTML = `
      <div class="proof-viewer-meta">
        <div><span>Pelanggan</span><strong>${escapeHtml(p.customer_name || '-')}</strong></div>
        <div><span>Pakej</span><strong>${escapeHtml(p.service_name || '-')}</strong></div>
        <div><span>Amaun</span><strong class="text-crimson tabular">${formatRM(p.amount)}</strong></div>
        <div><span>Kaedah &amp; Status</span><strong>${escapeHtml(p.method)}</strong> <span class="badge ${cls}" style="margin-left:4px;">${lbl}</span></div>
        <div><span>No. Resit / Rujukan</span><strong style="font-family:monospace;">${escapeHtml(p.receipt_no || p.reference_no || '-')}</strong></div>
        <div><span>Masa Hantar</span><strong>${formatDateTimeMY(p.created_at)}</strong></div>
      </div>
      <div class="proof-viewer-stage">
        ${isValidLogoUrl(p.proof_image_url)
          ? `<img class="proof-viewer-img" src="${escapeHtml(p.proof_image_url)}" alt="Gambar Resit Pembayaran" />`
          : '<p class="muted small">Tiada gambar resit dimuat naik.</p>'}
      </div>
      <div class="bk-btn-row mt-16" style="justify-content:space-between;">
        <button type="button" class="btn btn-outline btn-sm" data-close-proof-modal>Tutup</button>
        ${p.status === 'menunggu_semakan' ? `
          <div class="bk-btn-row">
            <button type="button" class="btn btn-danger-outline btn-sm" id="btn-proof-reject"><i data-lucide="x-circle"></i> Tolak</button>
            <button type="button" class="btn btn-gradient btn-sm" id="btn-proof-approve"><i data-lucide="check-circle"></i> Sahkan Bayaran</button>
          </div>` : ''}
      </div>
    `;
    const body = $('proof-viewer-body');
    const closeBtn = body.querySelector('[data-close-proof-modal]');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal('modal-proof-viewer'));
    const appBtn = $('btn-proof-approve');
    if (appBtn) appBtn.addEventListener('click', async () => {
      closeModal('modal-proof-viewer');
      await handleVerifyPayment(p.id, 'disahkan');
    });
    const rejBtn = $('btn-proof-reject');
    if (rejBtn) rejBtn.addEventListener('click', async () => {
      closeModal('modal-proof-viewer');
      await handleVerifyPayment(p.id, 'ditolak');
    });
    openModal('modal-proof-viewer');
  }

  async function handleVerifyPayment(paymentId, decision) {
    showLoader(true, decision === 'disahkan' ? 'Mengesahkan deposit...' : 'Menolak rekod...');
    try {
      await window.CloudAPI.adminVerifyPayment({ paymentId, decision });
      showToast(decision === 'disahkan' ? 'Bayaran deposit disahkan & baki dikemaskini!' : 'Rekod bayaran ditolak.', decision === 'disahkan' ? 'success' : 'info');
      await loadAdminDashboard(false);
      renderAdminHeaderAndTab();
    } catch (err) { showToast(err.message, 'error'); }
    finally { showLoader(false); }
  }

  function exportPaymentsCSV() {
    const payments = state.adminData.payments || [];
    if (!payments.length) { showToast('Tiada rekod untuk dieksport.', 'info'); return; }
    const headers = ['Tarikh', 'Kod Tempahan', 'Pelanggan', 'Servis', 'Jenis', 'Kaedah', 'No Rujukan', 'Amaun (RM)', 'Status'];
    const rows = payments.map(p => [
      formatDateTimeMY(p.created_at), p.booking_code, p.customer_name || '', p.service_name || '',
      p.payment_type, p.method, p.reference_no || '', Number(p.amount || 0).toFixed(2), p.status
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Deposit-${state.adminData.business?.slug || 'perniagaan'}-${formatDateISO(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berjaya dimuat turun.', 'success');
  }

  /* ---------- ADMIN WHATSAPP ---------- */
  function renderAdminWhatsAppTab(preselectId = null) {
    const bookings = (state.adminData.bookings || []).filter(b => b.status !== 'dibatalkan');
    const sel = $('wa-booking-select');
    const prev = preselectId || sel.value;
    sel.innerHTML = bookings.length
      ? bookings.map(b => `<option value="${b.id}">${b.wa_reminded_at ? '✅' : '⏳'} [${b.booking_code}] ${escapeHtml(b.customer_name)} — ${escapeHtml(b.service_name)} (${formatDateMY(b.booking_date)})</option>`).join('')
      : '<option value="">Tiada tempahan aktif bagi perniagaan ini</option>';
    if (prev && bookings.some(b => b.id === prev)) sel.value = prev;
    generateWhatsAppMessage();

    const logs = state.adminData.wa_logs || [];
    $('wa-log-count-badge').textContent = `${logs.length} Rekod`;
    $('admin-wa-logs-tbody').innerHTML = logs.length === 0
      ? '<tr><td colspan="5" style="text-align:center;padding:28px;" class="muted">Belum ada log peringatan WhatsApp.</td></tr>'
      : logs.map(l => `
        <tr>
          <td class="small">${formatDateTimeMY(l.sent_at)}</td>
          <td><span class="bk-code">${escapeHtml(l.booking_code)}</span></td>
          <td><strong>${escapeHtml(l.recipient_name)}</strong><div class="small muted">${escapeHtml(l.recipient_phone)}</div></td>
          <td><span class="badge badge-green">${escapeHtml(l.template_type)}</span></td>
          <td class="small muted" style="max-width:340px;">${escapeHtml(l.message_preview.slice(0, 140))}${l.message_preview.length > 140 ? '…' : ''}</td>
        </tr>
      `).join('');
  }

  function generateWhatsAppMessage() {
    const b = (state.adminData.bookings || []).find(x => x.id === $('wa-booking-select').value);
    const biz = state.adminData.business || {};
    if (!b) {
      $('wa-message-editor').value = '';
      $('wa-preview-bubble').textContent = 'Tiada tempahan dipilih.';
      return;
    }

    const bizName = biz.name || b.business_name;
    const bankLine = `${biz.bank_name || '-'} (${biz.bank_account_no || '-'}) a/n ${biz.bank_account_name || bizName}`;
    let msg = '';

    if (state.waTemplate === 'pengesahan') {
      msg = `Assalamualaikum / Salam Sejahtera *${b.customer_name}* 👋\n\nTempahan anda di *${bizName}* telah *DISAHKAN*! ✅\n\n📋 *Kod:* ${b.booking_code}\n✨ *Pakej:* ${b.service_name} (${b.quantity} ${b.unit_type || 'sesi'})\n📅 *Tarikh:* ${formatDateMY(b.booking_date)}\n⏰ *Masa:* ${b.time_slot}\n💳 *Deposit Sah:* ${formatRM(b.deposit_paid)}\n💰 *Baki:* ${formatRM(b.balance_due)}\n\n📍 ${biz.address || biz.city || ''}\nJumpa anda nanti! 😊`;
    } else if (state.waTemplate === 'peringatan_24j') {
      msg = `Peringatan Mesra Temujanji ⏰\n\nHai *${b.customer_name}*, ini peringatan bagi tempahan anda di *${bizName}* tidak lama lagi:\n\n📋 *Kod:* ${b.booking_code}\n✨ *Pakej:* ${b.service_name}\n📅 *Tarikh:* ${formatDateMY(b.booking_date)}\n⏰ *Slot:* ${b.time_slot}\n💰 *Baki:* ${formatRM(b.balance_due)}\n\nSila maklumkan jika perlu ubah jadual. Terima kasih! 🙏`;
    } else if (state.waTemplate === 'deposit') {
      msg = `Peringatan Bayaran Deposit 💳\n\nHai *${b.customer_name}*, tempahan *${b.booking_code}* di *${bizName}* (${b.service_name} pada ${formatDateMY(b.booking_date)}) memerlukan bayaran deposit *${formatRM(b.deposit_required)}* untuk pengesahan penuh.\n\n🏦 *Akaun Deposit:*\n${bankLine}\n${biz.duitnow_id ? 'DuitNow ID: ' + biz.duitnow_id + '\n' : ''}\nSetelah selesai, sila muat naik no. rujukan di portal pelanggan atau balas mesej ini. Terima kasih! ✨`;
    } else {
      msg = `Terima Kasih Kerana Memilih *${bizName}*! 🌟\n\nHai *${b.customer_name}*, terima kasih kerana menggunakan perkhidmatan *${b.service_name}* (${b.booking_code}). Kami nantikan kunjungan anda lagi! 💛🧡`;
    }

    $('wa-message-editor').value = msg;
    $('wa-preview-avatar').textContent = getInitials(b.customer_name);
    $('wa-preview-name').textContent = b.customer_name;
    $('wa-preview-phone').textContent = `${b.customer_phone} • WhatsApp`;
    $('wa-preview-bubble').textContent = msg;
  }

  function jumpToWhatsAppForBooking(bookingId) {
    state.adminTab = 'whatsapp';
    switchPortalView();
    renderAdminWhatsAppTab(bookingId);
  }

  async function handleSendWhatsAppAndLog() {
    const b = (state.adminData.bookings || []).find(x => x.id === $('wa-booking-select').value);
    const msg = $('wa-message-editor').value.trim();
    if (!b || !msg) { showToast('Sila pilih tempahan dan pastikan mesej diisi.', 'error'); return; }

    window.open(`https://wa.me/${normalizeMYPhone(b.customer_phone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    showLoader(true, 'Menyimpan log WhatsApp...');
    try {
      await window.CloudAPI.adminLogWhatsApp({ bookingId: b.id, templateType: state.waTemplate, messagePreview: msg });
      showToast(`WhatsApp dibuka & log disimpan untuk ${b.customer_name}!`, 'success');
      await loadAdminDashboard(false);
      renderAdminWhatsAppTab(b.id);
    } catch (err) { showToast(err.message, 'error'); }
    finally { showLoader(false); }
  }

  /* ---------- ADMIN SERVICES & BUSINESS PROFILE ---------- */
  function renderAdminServicesTab() {
    const biz = state.adminData.business;
    const svcs = state.adminData.services || [];
    $('admin-services-heading').textContent = `Pakej & Perkhidmatan — ${biz?.name || ''}`;

    const grid = $('admin-services-grid');
    if (svcs.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h4>Belum ada perkhidmatan</h4><p class="muted small">Klik "+ Tambah Perkhidmatan" di atas untuk mula menerima tempahan pelanggan.</p></div>`;
      return;
    }

    grid.innerHTML = svcs.map(s => `
      <div class="service-card" style="${s.is_active ? '' : 'opacity:0.65;'}">
        <div class="svc-top-row">
          <span class="svc-cat-tag ${s.category}">${escapeHtml(getCategoryMeta(s.category).label)}</span>
          <span class="badge ${s.is_active ? 'badge-green' : 'badge-gray'}">${s.is_active ? 'Aktif' : 'Nyahaktif'}</span>
        </div>
        <h3>${escapeHtml(s.name)}</h3>
        <p class="svc-desc">${escapeHtml(s.description)}</p>
        <div class="svc-meta-list">
          <span><i data-lucide="clock"></i> ${escapeHtml(s.duration_label)}</span>
          <span><i data-lucide="users"></i> Kapasiti: ${s.capacity}</span>
        </div>
        <div class="svc-pricing-row">
          <div><div class="svc-price-main">${formatRM(s.price)}</div><div class="svc-price-unit">/ ${s.unit_type}</div></div>
          <div class="svc-deposit-chip"><small>Deposit</small><strong>${formatRM(s.deposit_amount)}</strong></div>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" style="flex:1;" data-edit-svc="${s.id}"><i data-lucide="edit-2"></i> Sunting</button>
          <button class="btn btn-danger-outline btn-sm" data-del-svc="${s.id}"><i data-lucide="trash-2"></i></button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-edit-svc]').forEach(btn => btn.addEventListener('click', () => {
      const s = svcs.find(x => x.id === btn.dataset.editSvc);
      if (s) openServiceModal(s);
    }));
    grid.querySelectorAll('[data-del-svc]').forEach(btn => btn.addEventListener('click', async () => {
      if (!confirm('Padam perkhidmatan ini?')) return;
      showLoader(true, 'Memadam perkhidmatan...');
      try {
        await window.CloudAPI.adminDeleteService(btn.dataset.delSvc);
        showToast('Perkhidmatan dipadam.', 'info');
        await loadAdminDashboard(false);
        await refreshActiveBusinessData();
        renderAdminServicesTab();
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    }));
    refreshIcons();
  }

  function openServiceModal(s = null) {
    const biz = state.adminData.business;
    $('svc-modal-title').textContent = s ? 'Sunting Perkhidmatan' : `Tambah Perkhidmatan (${biz?.name || ''})`;
    $('svc-id').value = s ? s.id : '';
    $('svc-unit-type').value = s ? s.unit_type : (biz?.category === 'homestay' ? 'malam' : 'sesi');
    $('svc-name').value = s ? s.name : '';
    $('svc-desc').value = s ? s.description : '';
    $('svc-price').value = s ? s.price : '';
    $('svc-deposit').value = s ? s.deposit_amount : '';
    $('svc-capacity').value = s ? s.capacity : 2;
    $('svc-duration').value = s ? s.duration_label : (biz?.category === 'homestay' ? '1 Malam (Check-in 3:00 PTG)' : '60 Minit');
    $('svc-staff').value = s ? s.staff_or_unit : 'Staf Pakar';
    $('svc-badge').value = s ? (s.badge || '') : '';
    $('svc-active').checked = s ? Boolean(s.is_active) : true;
    openModal('modal-service');
  }

  function renderAdminSettingsTab() {
    const b = state.adminData.business;
    if (!b) return;
    const cat = getCategoryMeta(b.category);
    setLogoUploaderState({
      previewId: 'set-logo-preview',
      removeBtnId: 'btn-set-logo-remove',
      dataInputId: 'set-logo-data',
      logoUrl: b.logo_url || '',
      bizName: b.name || '',
      catIcon: cat.icon || 'building-2'
    });
    if ($('set-logo-file')) $('set-logo-file').value = '';
    $('set-biz-name').value = b.name || '';
    populateCategorySelect('set-biz-cat', 'set-biz-cat-custom-wrap', 'set-biz-cat-custom', b.category || 'salon');
    $('set-tagline').value = b.tagline || '';
    $('set-desc').value = b.description || '';
    $('set-city').value = b.city || '';
    $('set-wa').value = b.phone_whatsapp || '';
    $('set-address').value = b.address || '';
    $('set-hours').value = b.operating_hours || '';
    $('set-bank-name').value = b.bank_name || '';
    $('set-bank-no').value = b.bank_account_no || '';
    $('set-bank-holder').value = b.bank_account_name || '';
    $('set-duitnow').value = b.duitnow_id || '';
    $('set-biz-active').checked = Boolean(b.is_active);
    $('admin-share-link-preview').textContent = buildBusinessShareUrl(b.slug);
    if ($('admin-config-slug-preview')) {
      $('admin-config-slug-preview').textContent = `businessSlug: '${b.slug}'`;
    }
  }

  /* ==================== MODALS: WALK-IN, PAYMENT, EDIT, RECEIPT ==================== */
  function openWalkinModal(presetDateISO = null) {
    const biz = state.adminData.business;
    const svcs = (state.adminData.services || []).filter(s => s.is_active);
    if (!biz || !svcs.length) {
      showToast('Sila tambah sekurang-kurangnya 1 perkhidmatan aktif dahulu.', 'error');
      return;
    }
    $('walkin-modal-title').textContent = `Walk-In: ${biz.name}`;
    $('wk-service').innerHTML = svcs.map(s => `<option value="${s.id}">${escapeHtml(s.name)} — ${formatRM(s.price)}</option>`).join('');
    $('wk-date').value = presetDateISO || formatDateISO(new Date());
    const slots = biz.category === 'homestay' ? TIME_SLOTS_HOMESTAY : TIME_SLOTS_STANDARD;
    $('wk-slot').innerHTML = slots.map(sl => `<option value="${sl}">${sl}</option>`).join('');
    $('wk-qty').value = 1;
    $('wk-name').value = '';
    $('wk-phone').value = '';
    $('wk-email').value = '';
    $('wk-deposit-amt').value = Number(svcs[0].deposit_amount || 0).toFixed(2);
    $('wk-notes').value = '';
    openModal('modal-walkin');
  }

  function openPaymentModal(booking = null, role = 'customer') {
    $('pay-mode-role').value = role;
    $('pay-modal-title').textContent = role === 'admin' ? 'Rekod Bayaran Baki (Admin)' : 'Bayar Baki Tempahan';
    $('pay-submit-label').textContent = role === 'admin' ? 'Rekod & Sahkan Bayaran' : 'Hantar Bayaran Untuk Semakan';

    const bizInfo = role === 'admin' ? (state.adminData.business || {}) : (booking || {});
    $('pay-modal-bank-info').innerHTML = `
      <div class="micro-label">AKAUN BAYARAN ${escapeHtml(bizInfo.business_name || bizInfo.name || '')}</div>
      <div><strong>${escapeHtml(bizInfo.bank_name || '-')}</strong> • ${escapeHtml(bizInfo.bank_account_no || '-')} (${escapeHtml(bizInfo.bank_account_name || '')})</div>
      ${bizInfo.duitnow_id ? `<div>ID DuitNow QR: <strong>${escapeHtml(bizInfo.duitnow_id)}</strong></div>` : ''}
    `;

    const selGroup = $('pay-booking-select-group');
    const adminSel = $('pay-admin-booking-select');
    if (role === 'admin' && !booking) {
      selGroup.classList.remove('hidden');
      const unpaid = (state.adminData.bookings || []).filter(x => x.status !== 'dibatalkan' && Number(x.balance_due) > 0);
      adminSel.innerHTML = unpaid.map(x => `<option value="${x.id}">[${x.booking_code}] ${escapeHtml(x.customer_name)} — Baki ${formatRM(x.balance_due)}</option>`).join('');
      booking = unpaid[0] || null;
    } else {
      selGroup.classList.add('hidden');
    }

    if (booking) {
      $('pay-booking-id').value = booking.id;
      const bal = Math.max(Number(booking.balance_due || 0), 0);
      $('pay-amount').value = bal.toFixed(2);
      $('pay-type').value = Number(booking.deposit_paid || 0) > 0 ? 'baki' : 'penuh';
    }
    $('pay-ref').value = '';
    $('pay-notes').value = '';
    if ($('pay-proof-group')) {
      $('pay-proof-group').classList.toggle('hidden', role === 'admin');
    }
    setProofUploaderState({
      boxId: 'pay-proof-group',
      previewId: 'pay-proof-preview',
      removeBtnId: 'btn-pay-proof-remove',
      dataInputId: 'pay-proof-data',
      proofUrl: ''
    });
    openModal('modal-payment');
  }

  function openEditBookingModal(bk, isAdmin) {
    $('edit-bk-id').value = bk.id;
    $('edit-bk-is-admin').value = isAdmin ? '1' : '0';
    $('edit-bk-title').textContent = isAdmin ? `Urus Tempahan ${bk.booking_code}` : `Tukar Jadual ${bk.booking_code}`;
    $('edit-bk-status-group').classList.toggle('hidden', !isAdmin);
    $('edit-bk-notes-label').textContent = isAdmin ? 'Nota Admin' : 'Catatan Penukaran Jadual';
    $('edit-bk-status').value = bk.status;
    $('edit-bk-date').value = String(bk.booking_date).slice(0, 10);
    const slots = bk.unit_type === 'malam' ? TIME_SLOTS_HOMESTAY : TIME_SLOTS_STANDARD;
    $('edit-bk-slot').innerHTML = slots.map(sl => `<option value="${sl}" ${sl === bk.time_slot ? 'selected' : ''}>${sl}</option>`).join('');
    $('edit-bk-notes').value = isAdmin ? (bk.admin_notes || '') : (bk.notes || '');
    openModal('modal-edit-booking');
  }

  function openReceiptModal(b, isFresh = false) {
    const receiptNo = b.receipt_no || `RES-${String(b.booking_code || '').replace(/^TP-/, '')}`;
    $('rcpt-code-heading').textContent = receiptNo;
    const st = STATUS_META[b.status] || { label: b.status, badge: 'badge-gray' };
    const dp = DEPOSIT_META[b.deposit_status] || { label: b.deposit_status, badge: 'badge-gray' };
    const bizObj = (state.activeBusiness && state.activeBusiness.id === b.business_id ? state.activeBusiness : null) || state.adminData.business || {};
    const bizPhone = b.business_whatsapp || bizObj.phone_whatsapp || '';
    const bizAddr = b.business_address || bizObj.address || '';
    const bizCity = b.business_city || bizObj.city || '';
    const fullAddr = [bizAddr, bizCity].filter(Boolean).join(', ');
    const bizHours = bizObj.operating_hours || '';
    const bizLogo = b.business_logo_url || bizObj.logo_url || '';
    const bizBankName = b.bank_name || bizObj.bank_name || '';
    const bizBankNo = b.bank_account_no || bizObj.bank_account_no || '';
    const bizBankHolder = b.bank_account_name || bizObj.bank_account_name || b.business_name || '';
    const catIcon = getCategoryMeta(b.category || bizObj.category).icon;
    const issuedDate = formatDateTimeMY(b.created_at || new Date().toISOString());

    const qty = Math.max(1, Number(b.quantity || 1));
    const totalAmt = Number(b.total_amount || 0);
    const unitPrice = totalAmt / qty;
    const paidAmt = Number(b.deposit_paid || 0);
    const balAmt = Number(b.balance_due || 0);
    const isPaidFull = balAmt <= 0 && totalAmt > 0;
    const isCancelled = b.status === 'dibatalkan';

    const stampClass = isCancelled ? 'cancelled' : (isPaidFull ? 'paid' : (paidAmt > 0 ? 'partial' : 'pending'));
    const stampText = isCancelled ? 'DIBATALKAN' : (isPaidFull ? 'LUNAS / DIBAYAR PENUH' : (paidAmt > 0 ? 'DEPOSIT DISAHKAN' : 'MENUNGGU PENGESAHAN'));

    const waText = encodeURIComponent(
      `Salam ${b.business_name}, ini maklumat resit tempahan saya:\nNo. Resit: *${receiptNo}*\nKod: *${b.booking_code}*\nPakej: ${b.service_name} (x${qty})\nTarikh: ${formatDateMY(b.booking_date)} (${b.time_slot})\nNama: ${b.customer_name}\nJumlah: ${formatRM(totalAmt)} | Dibayar: ${formatRM(paidAmt)} | Baki: ${formatRM(balAmt)}`
    );
    const waUrl = `https://wa.me/${normalizeMYPhone(bizPhone)}?text=${waText}`;

    const freshBanner = isFresh
      ? (b.status === 'menunggu'
        ? `<div class="badge badge-amber mb-16 no-print" style="width:100%;justify-content:center;padding:10px;"><i data-lucide="clock"></i> Tempahan Diterima — Menunggu Pengesahan Admin</div>`
        : `<div class="badge badge-green mb-16 no-print" style="width:100%;justify-content:center;padding:10px;"><i data-lucide="check-circle"></i> Tempahan Berjaya Disimpan Di Awan!</div>`)
      : '';

    $('receipt-modal-body').innerHTML = `
      ${freshBanner}
      <div class="pro-receipt-sheet">
        <div class="pro-receipt-accent"></div>

        <!-- LETTERHEAD -->
        <div class="pro-rcpt-head">
          <div class="pro-rcpt-company">
            <div class="pro-rcpt-logo ${isValidLogoUrl(bizLogo) ? 'has-logo' : ''}">
              ${renderLogoHtml(bizLogo, b.business_name, catIcon)}
            </div>
            <div class="pro-rcpt-company-meta">
              <h2>${escapeHtml(b.business_name)}</h2>
              ${fullAddr ? `<p>${escapeHtml(fullAddr)}</p>` : ''}
              ${bizPhone ? `<p>Tel / WhatsApp: ${escapeHtml(bizPhone)}</p>` : ''}
              ${bizHours ? `<p>Waktu Operasi: ${escapeHtml(bizHours)}</p>` : ''}
            </div>
          </div>
          <div class="pro-rcpt-docbox">
            <div class="pro-rcpt-doc-title">RESIT RASMI</div>
            <div class="pro-rcpt-doc-sub">OFFICIAL RECEIPT</div>
            <table class="pro-rcpt-meta-tbl">
              <tr><td>No. Resit</td><td><strong>${escapeHtml(receiptNo)}</strong></td></tr>
              <tr><td>Kod Tempahan</td><td>${escapeHtml(b.booking_code)}</td></tr>
              <tr><td>Tarikh</td><td>${escapeHtml(issuedDate)}</td></tr>
            </table>
          </div>
        </div>

        <!-- CUSTOMER & APPOINTMENT DETAILS -->
        <div class="pro-rcpt-info-grid">
          <div class="pro-rcpt-info-box">
            <div class="pro-rcpt-sec-label">DITERIMA DARIPADA (PELANGGAN)</div>
            <div class="pro-rcpt-cust-name">${escapeHtml(b.customer_name)}</div>
            <div class="pro-rcpt-line">No. WhatsApp: <strong>${escapeHtml(b.customer_phone)}</strong></div>
            ${b.customer_email ? `<div class="pro-rcpt-line">Emel: ${escapeHtml(b.customer_email)}</div>` : ''}
          </div>
          <div class="pro-rcpt-info-box">
            <div class="pro-rcpt-sec-label">BUTIRAN TEMUJANJI</div>
            <div class="pro-rcpt-line">Tarikh: <strong>${formatDateMY(b.booking_date)}</strong></div>
            <div class="pro-rcpt-line">Slot Masa: <strong>${escapeHtml(b.time_slot)}</strong></div>
            <div class="pro-rcpt-line">Status: <strong>${escapeHtml(st.label)}</strong> • ${escapeHtml(dp.label)}</div>
          </div>
        </div>

        <!-- LINE ITEM TABLE -->
        <table class="pro-rcpt-items">
          <thead>
            <tr>
              <th style="width:42px;text-align:center;">Bil</th>
              <th>Perkhidmatan / Keterangan</th>
              <th style="width:82px;text-align:center;">Kuantiti</th>
              <th style="width:118px;text-align:right;">Harga Seunit</th>
              <th style="width:118px;text-align:right;">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align:center;">1</td>
              <td>
                <div class="pro-item-name">${escapeHtml(b.service_name)}</div>
                <div class="pro-item-sub">Temujanji pada ${formatDateMY(b.booking_date)}, ${escapeHtml(b.time_slot)}</div>
                ${b.notes ? `<div class="pro-item-note">Catatan: ${escapeHtml(b.notes)}</div>` : ''}
              </td>
              <td style="text-align:center;" class="tabular">${qty} ${escapeHtml(b.unit_type || 'sesi')}</td>
              <td style="text-align:right;" class="tabular">${formatRM(unitPrice)}</td>
              <td style="text-align:right;font-weight:700;" class="tabular">${formatRM(totalAmt)}</td>
            </tr>
          </tbody>
        </table>

        <!-- SUMMARY & STAMP -->
        <div class="pro-rcpt-bottom-grid">
          <div class="pro-rcpt-left-col">
            <div class="pro-rcpt-stamp ${stampClass}">
              <span>${stampText}</span>
            </div>
            ${balAmt > 0 && bizBankNo ? `
              <div class="pro-rcpt-bank-note">
                <div class="pro-rcpt-sec-label">MAKLUMAT BAYARAN BAKI</div>
                <div><strong>${escapeHtml(bizBankName)}</strong> • ${escapeHtml(bizBankNo)}</div>
                <div>a/n ${escapeHtml(bizBankHolder)}</div>
              </div>` : ''}
          </div>

          <div class="pro-rcpt-totals">
            <div class="pro-tot-row">
              <span>Jumlah Keseluruhan</span>
              <strong class="tabular">${formatRM(totalAmt)}</strong>
            </div>
            <div class="pro-tot-row">
              <span>Deposit Diperlukan</span>
              <span class="tabular">${formatRM(b.deposit_required)}</span>
            </div>
            <div class="pro-tot-row paid-row">
              <span>Telah Dibayar (Disahkan)</span>
              <strong class="tabular">${formatRM(paidAmt)}</strong>
            </div>
            <div class="pro-tot-row grand-row">
              <span>BAKI PERLU DIBAYAR</span>
              <strong class="tabular">${formatRM(balAmt)}</strong>
            </div>
          </div>
        </div>

        <!-- OFFICIAL FOOTER -->
        <div class="pro-rcpt-footer">
          <p><strong>Terima kasih kerana berurusan dengan ${escapeHtml(b.business_name)}.</strong></p>
          <p>Resit ini dijana secara elektronik oleh sistem tempahan rasmi. Tiada tandatangan fizikal diperlukan.</p>
        </div>
      </div>

      <div class="bk-btn-row mt-16 no-print" style="justify-content:space-between;">
        <button type="button" class="btn btn-gradient btn-sm" onclick="window.print()"><i data-lucide="printer"></i> Cetak / Simpan PDF</button>
        <a class="btn btn-wa-green btn-sm" href="${waUrl}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i> Hantar ke WhatsApp ${escapeHtml(b.business_name)}</a>
      </div>
    `;
    openModal('modal-receipt');
  }

  async function copyShareLink(slug) {
    const url = buildBusinessShareUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Pautan tempahan khas perniagaan disalin! Kongsikan di WhatsApp/IG/FB.', 'success');
    } catch (_) {
      showToast(`Pautan: ${url}`, 'info');
    }
  }

  /* ==================== EVENTS ==================== */
  function bindEvents() {
    $('mobile-menu-btn').addEventListener('click', () => $('mobile-drawer').classList.toggle('hidden'));
    $('brand-home-btn').addEventListener('click', (e) => {
      e.preventDefault();
      if (state.portalMode === 'admin') {
        state.adminTab = 'dashboard';
        switchPortalView();
      } else if (state.activeBusiness) {
        renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
      } else {
        state.customerTab = 'entry';
        switchPortalView();
      }
    });

    // Root Portal Entry buttons (when opened without ?biz=)
    $('entry-btn-login').addEventListener('click', () => openAuthModal('login'));
    $('entry-btn-reg-biz').addEventListener('click', () => openAuthModal('register-business'));

    // Dedicated Business Booking Page events (Compact Interactive 3-Step Studio)
    $('btn-copy-biz-link').addEventListener('click', () => { if (state.activeBusiness) copyShareLink(state.activeBusiness.slug); });
    $('btn-copy-bank-acc').addEventListener('click', async () => {
      const acc = state.activeBusiness?.bank_account_no || state.activeBusiness?.duitnow_id || '';
      if (!acc) { showToast('Tiada nombor akaun ditetapkan.', 'info'); return; }
      try {
        await navigator.clipboard.writeText(acc);
        const btn = $('btn-copy-bank-acc');
        const prev = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="check"></i> <span>Disalin!</span>';
        refreshIcons();
        showToast(`No. akaun ${acc} disalin!`, 'success');
        setTimeout(() => { btn.innerHTML = prev; refreshIcons(); }, 1800);
      } catch (_) {
        showToast(`No. Akaun: ${acc}`, 'info');
      }
    });
    $('dir-date').addEventListener('change', () => {
      renderQuickDateStrip();
      updateDirectBookingSummary();
      loadDirectSlots();
    });
    $('dir-qty').addEventListener('input', updateDirectBookingSummary);
    $('btn-qty-minus').addEventListener('click', () => {
      const cur = Math.max(1, (parseInt($('dir-qty').value, 10) || 1) - 1);
      $('dir-qty').value = cur;
      updateDirectBookingSummary();
    });
    $('btn-qty-plus').addEventListener('click', () => {
      const cur = Math.min(14, (parseInt($('dir-qty').value, 10) || 1) + 1);
      $('dir-qty').value = cur;
      updateDirectBookingSummary();
    });
    document.querySelectorAll('#studio-stepper .studio-step').forEach(btn => {
      btn.addEventListener('click', () => setBookingStep(Number(btn.dataset.goStep), true));
    });
    $('btn-step1-next').addEventListener('click', () => setBookingStep(2, true));
    $('btn-step2-prev').addEventListener('click', () => setBookingStep(1, false));
    $('btn-step2-next').addEventListener('click', () => setBookingStep(3, true));
    $('btn-step3-prev').addEventListener('click', () => setBookingStep(2, false));
    $('btn-dir-proof-upload').addEventListener('click', () => $('dir-proof-file').click());
    $('dir-proof-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressReceiptImage(file);
        setProofUploaderState({
          boxId: 'dir-proof-box',
          previewId: 'dir-proof-preview',
          removeBtnId: 'btn-dir-proof-remove',
          dataInputId: 'dir-proof-data',
          proofUrl: dataUrl
        });
        showToast('Gambar resit pembayaran berjaya dimuat naik!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        e.target.value = '';
      }
    });
    $('btn-dir-proof-remove').addEventListener('click', () => {
      setProofUploaderState({
        boxId: 'dir-proof-box',
        previewId: 'dir-proof-preview',
        removeBtnId: 'btn-dir-proof-remove',
        dataInputId: 'dir-proof-data',
        proofUrl: ''
      });
    });
    $('btn-pay-proof-upload').addEventListener('click', () => $('pay-proof-file').click());
    $('pay-proof-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressReceiptImage(file);
        setProofUploaderState({
          boxId: 'pay-proof-group',
          previewId: 'pay-proof-preview',
          removeBtnId: 'btn-pay-proof-remove',
          dataInputId: 'pay-proof-data',
          proofUrl: dataUrl
        });
        showToast('Gambar resit berjaya dipilih!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        e.target.value = '';
      }
    });
    $('btn-pay-proof-remove').addEventListener('click', () => {
      setProofUploaderState({
        boxId: 'pay-proof-group',
        previewId: 'pay-proof-preview',
        removeBtnId: 'btn-pay-proof-remove',
        dataInputId: 'pay-proof-data',
        proofUrl: ''
      });
    });
    $('direct-booking-form').addEventListener('submit', handleDirectBookingSubmit);

    // Modals close
    document.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => closeModal(btn.dataset.closeModal)));
    document.querySelectorAll('.modal-backdrop').forEach(bg => bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(bg.id); }));

    // Auth modal
    document.querySelectorAll('.auth-tab').forEach(t => t.addEventListener('click', () => setAuthMode(t.dataset.authMode)));
    $('form-login').addEventListener('submit', handleLoginSubmit);
    $('form-register-customer').addEventListener('submit', handleRegisterCustomerSubmit);
    $('form-register-business').addEventListener('submit', handleRegisterBusinessSubmit);

    // Customer portal tabs
    $('btn-new-booking-from-list').addEventListener('click', () => {
      if (state.activeBusiness) renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
    });
    $('btn-refresh-my-bookings').addEventListener('click', () => loadCustomerBookings(true));
    document.querySelectorAll('#customer-status-tabs .pill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#customer-status-tabs .pill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.customerStatusFilter = tab.dataset.status;
        renderCustomerBookings();
      });
    });
    $('cust-cal-prev').addEventListener('click', () => { state.custCalDate.setMonth(state.custCalDate.getMonth() - 1); renderCustomerCalendar(); });
    $('cust-cal-next').addEventListener('click', () => { state.custCalDate.setMonth(state.custCalDate.getMonth() + 1); renderCustomerCalendar(); });
    $('btn-profile-go-book').addEventListener('click', () => {
      if (state.activeBusiness) renderBusinessBookingPage(state.activeBusiness, state.businessServices, true);
    });

    $('profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      showLoader(true, 'Menyimpan profil...');
      try {
        state.user = await window.CloudAPI.updateProfile({
          fullName: $('prof-name').value.trim(),
          phone: $('prof-phone').value.trim(),
          address: $('prof-address').value.trim()
        });
        renderProfileSection();
        renderHeaderNav();
        showToast('Profil berjaya dikemaskini di awan!', 'success');
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    // Admin top bar actions
    $('admin-biz-switcher').addEventListener('change', async (e) => {
      state.adminActiveBusinessId = e.target.value;
      await loadAdminDashboard(true);
      renderAdminHeaderAndTab();
    });
    $('btn-admin-copy-link').addEventListener('click', () => { if (state.adminData.business) copyShareLink(state.adminData.business.slug); });
    $('btn-admin-open-storefront').addEventListener('click', openAdminStorefrontPreview);
    $('btn-admin-refresh').addEventListener('click', () => loadAdminDashboard(true).then(renderAdminHeaderAndTab));
    $('btn-admin-add-booking').addEventListener('click', openWalkinModal);

    // Admin walk-in submit
    $('form-walkin').addEventListener('submit', async (e) => {
      e.preventDefault();
      const biz = state.adminData.business;
      const depAmt = Number($('wk-deposit-amt').value || 0);
      showLoader(true, 'Merekod tempahan walk-in...');
      try {
        await window.CloudAPI.createBooking({
          businessId: biz.id,
          serviceId: $('wk-service').value,
          bookingDate: $('wk-date').value,
          timeSlot: $('wk-slot').value,
          quantity: Math.max(1, parseInt($('wk-qty').value, 10) || 1),
          customerName: $('wk-name').value.trim(),
          customerPhone: $('wk-phone').value.trim(),
          customerEmail: $('wk-email').value.trim() || 'walkin@pelanggan.my',
          notes: $('wk-notes').value.trim(),
          payNow: depAmt > 0,
          paymentMethod: 'Tunai',
          paymentRef: 'WALK-IN',
          paymentAmount: depAmt
        });
        closeModal('modal-walkin');
        showToast('Tempahan walk-in berjaya direkod & disahkan!', 'success');
        await loadAdminDashboard(false);
        renderAdminHeaderAndTab();
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    // Admin bookings filters & calendar
    ['admin-booking-search', 'admin-filter-status', 'admin-filter-date'].forEach(id => {
      $(id).addEventListener('input', renderAdminBookingsTab);
      $(id).addEventListener('change', renderAdminBookingsTab);
    });
    $('btn-view-list').addEventListener('click', () => {
      state.adminBookingView = 'list';
      $('btn-view-list').classList.add('active');
      $('btn-view-cal').classList.remove('active');
      renderAdminBookingsTab();
    });
    $('btn-view-cal').addEventListener('click', () => {
      state.adminTab = 'calendar';
      switchPortalView();
    });
    $('admin-cal-prev').addEventListener('click', () => { state.adminCalDate.setMonth(state.adminCalDate.getMonth() - 1); renderAdminBookingsTab(); });
    $('admin-cal-next').addEventListener('click', () => { state.adminCalDate.setMonth(state.adminCalDate.getMonth() + 1); renderAdminBookingsTab(); });

    // Dedicated Admin Calendar Tab controls
    $('admin-main-cal-prev').addEventListener('click', () => {
      state.adminCalDate = new Date(state.adminCalDate.getFullYear(), state.adminCalDate.getMonth() - 1, 1);
      renderAdminCalendarTab();
    });
    $('admin-main-cal-next').addEventListener('click', () => {
      state.adminCalDate = new Date(state.adminCalDate.getFullYear(), state.adminCalDate.getMonth() + 1, 1);
      renderAdminCalendarTab();
    });
    $('admin-main-cal-today').addEventListener('click', () => {
      const now = new Date();
      state.adminCalDate = new Date(now.getFullYear(), now.getMonth(), 1);
      state.adminCalSelected = formatDateISO(now);
      renderAdminCalendarTab();
    });
    $('admin-main-cal-jump').addEventListener('click', () => {
      const iso = $('admin-main-cal-jump').dataset.jumpIso;
      if (!iso) return;
      const parts = iso.split('-').map(Number);
      state.adminCalDate = new Date(parts[0], parts[1] - 1, 1);
      state.adminCalSelected = iso;
      renderAdminCalendarTab();
    });
    $('admin-cal-status-filter').addEventListener('change', renderAdminCalendarTab);
    $('btn-cal-add-walkin').addEventListener('click', () => openWalkinModal(state.adminCalSelected));

    // Admin Customers CRM controls
    $('admin-customer-search').addEventListener('input', renderAdminCustomersTab);
    document.querySelectorAll('#admin-customer-filter-tabs .pill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#admin-customer-filter-tabs .pill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.adminCustomerFilter = tab.dataset.cfilter;
        renderAdminCustomersTab();
      });
    });
    $('btn-export-customers-csv').addEventListener('click', exportCustomersCSV);

    // Admin payments
    document.querySelectorAll('#admin-payment-status-tabs .pill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#admin-payment-status-tabs .pill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.adminPaymentStatusFilter = tab.dataset.pstatus;
        renderAdminPaymentsTab();
      });
    });
    $('btn-export-payments-csv').addEventListener('click', exportPaymentsCSV);
    $('btn-open-record-payment').addEventListener('click', () => openPaymentModal(null, 'admin'));

    // Payment modal submit
    $('pay-admin-booking-select').addEventListener('change', (e) => {
      const bk = (state.adminData.bookings || []).find(x => x.id === e.target.value);
      if (bk) {
        $('pay-booking-id').value = bk.id;
        $('pay-amount').value = Number(bk.balance_due || 0).toFixed(2);
        $('pay-type').value = Number(bk.deposit_paid || 0) > 0 ? 'baki' : 'penuh';
      }
    });
    $('form-payment').addEventListener('submit', async (e) => {
      e.preventDefault();
      const role = $('pay-mode-role').value;
      showLoader(true, 'Merekod bayaran...');
      try {
        if (role === 'admin') {
          await window.CloudAPI.adminRecordPayment({
            bookingId: $('pay-booking-id').value,
            paymentType: $('pay-type').value,
            amount: Number($('pay-amount').value),
            method: $('pay-method').value,
            referenceNo: $('pay-ref').value.trim(),
            notes: $('pay-notes').value.trim()
          });
          showToast('Bayaran direkod & disahkan!', 'success');
          closeModal('modal-payment');
          await loadAdminDashboard(false);
          renderAdminHeaderAndTab();
        } else {
          const proofUrl = ($('pay-proof-data').value || '').trim();
          if (!proofUrl) {
            const box = $('pay-proof-group');
            if (box) {
              box.classList.remove('error-pulse');
              void box.offsetWidth;
              box.classList.add('error-pulse');
            }
            showLoader(false);
            showToast('Sila muat naik gambar resit pembayaran terlebih dahulu.', 'error');
            return;
          }
          await window.CloudAPI.submitCustomerPayment({
            bookingId: $('pay-booking-id').value,
            amount: Number($('pay-amount').value),
            method: $('pay-method').value,
            referenceNo: $('pay-ref').value.trim(),
            notes: $('pay-notes').value.trim(),
            proofImageUrl: proofUrl
          });
          showToast('Bukti & gambar resit bayaran dihantar kepada pemilik perniagaan!', 'success');
          closeModal('modal-payment');
          await loadCustomerBookings(false);
        }
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    // Edit booking modal submit
    $('form-edit-booking').addEventListener('submit', async (e) => {
      e.preventDefault();
      const isAdmin = $('edit-bk-is-admin').value === '1';
      showLoader(true, 'Menyimpan kemaskini...');
      try {
        if (isAdmin) {
          await window.CloudAPI.adminUpdateBooking({
            bookingId: $('edit-bk-id').value,
            status: $('edit-bk-status').value,
            bookingDate: $('edit-bk-date').value,
            timeSlot: $('edit-bk-slot').value,
            adminNotes: $('edit-bk-notes').value
          });
          showToast('Tempahan dikemaskini!', 'success');
          closeModal('modal-edit-booking');
          await loadAdminDashboard(false);
          renderAdminHeaderAndTab();
        } else {
          await window.CloudAPI.customerUpdateBooking({
            bookingId: $('edit-bk-id').value,
            action: 'tukar_jadual',
            newDate: $('edit-bk-date').value,
            newSlot: $('edit-bk-slot').value,
            notes: $('edit-bk-notes').value
          });
          showToast('Jadual tempahan anda telah ditukar!', 'success');
          closeModal('modal-edit-booking');
          await loadCustomerBookings(false);
        }
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    // WhatsApp studio
    $('wa-booking-select').addEventListener('change', generateWhatsAppMessage);
    document.querySelectorAll('#wa-template-pills .pill-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#wa-template-pills .pill-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.waTemplate = tab.dataset.tpl;
        generateWhatsAppMessage();
      });
    });
    $('wa-message-editor').addEventListener('input', (e) => { $('wa-preview-bubble').textContent = e.target.value; });
    $('btn-wa-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('wa-message-editor').value); showToast('Mesej disalin!', 'success'); }
      catch (_) { showToast('Sila salin secara manual.', 'info'); }
    });
    $('btn-wa-send-now').addEventListener('click', handleSendWhatsAppAndLog);

    // Admin Services CRUD
    $('btn-add-service').addEventListener('click', () => openServiceModal(null));
    $('form-service').addEventListener('submit', async (e) => {
      e.preventDefault();
      showLoader(true, 'Menyimpan perkhidmatan...');
      try {
        await window.CloudAPI.adminSaveService({
          businessId: state.adminData.business.id,
          id: $('svc-id').value || null,
          unitType: $('svc-unit-type').value,
          name: $('svc-name').value.trim(),
          description: $('svc-desc').value.trim(),
          price: $('svc-price').value,
          depositAmount: $('svc-deposit').value,
          capacity: $('svc-capacity').value,
          durationLabel: $('svc-duration').value.trim(),
          staffOrUnit: $('svc-staff').value.trim(),
          badge: $('svc-badge').value.trim(),
          isActive: $('svc-active').checked
        });
        showToast('Perkhidmatan disimpan & dipaparkan pada halaman kedai anda!', 'success');
        closeModal('modal-service');
        await loadAdminDashboard(false);
        await refreshActiveBusinessData();
        renderAdminServicesTab();
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    // Category "Lain-lain" custom input toggle
    $('rb-biz-cat').addEventListener('change', () => {
      toggleCustomCategoryInput('rb-biz-cat', 'rb-biz-cat-custom-wrap', 'rb-biz-cat-custom', true);
    });
    $('set-biz-cat').addEventListener('change', () => {
      toggleCustomCategoryInput('set-biz-cat', 'set-biz-cat-custom-wrap', 'set-biz-cat-custom', true);
    });

    // Business logo upload handlers (Admin Settings & Business Registration)
    $('btn-set-logo-upload').addEventListener('click', () => $('set-logo-file').click());
    $('set-logo-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressLogoFile(file);
        const cat = getCategoryMeta($('set-biz-cat').value);
        setLogoUploaderState({
          previewId: 'set-logo-preview',
          removeBtnId: 'btn-set-logo-remove',
          dataInputId: 'set-logo-data',
          logoUrl: dataUrl,
          bizName: $('set-biz-name').value.trim(),
          catIcon: cat.icon
        });
        showToast('Logo sedia disimpan. Klik "Simpan Profil Perniagaan" untuk simpan ke awan.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        e.target.value = '';
      }
    });
    $('btn-set-logo-remove').addEventListener('click', () => {
      const cat = getCategoryMeta($('set-biz-cat').value);
      setLogoUploaderState({
        previewId: 'set-logo-preview',
        removeBtnId: 'btn-set-logo-remove',
        dataInputId: 'set-logo-data',
        logoUrl: '',
        catIcon: cat.icon
      });
      showToast('Logo dibuang. Klik "Simpan Profil Perniagaan" untuk sahkan.', 'info');
    });

    $('btn-rb-logo-upload').addEventListener('click', () => $('rb-logo-file').click());
    $('rb-logo-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressLogoFile(file);
        setLogoUploaderState({
          previewId: 'rb-logo-preview',
          removeBtnId: 'btn-rb-logo-remove',
          dataInputId: 'rb-logo-data',
          logoUrl: dataUrl,
          bizName: $('rb-biz-name').value.trim(),
          catIcon: 'image'
        });
        showToast('Logo berjaya dipilih!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        e.target.value = '';
      }
    });
    $('btn-rb-logo-remove').addEventListener('click', () => {
      setLogoUploaderState({
        previewId: 'rb-logo-preview',
        removeBtnId: 'btn-rb-logo-remove',
        dataInputId: 'rb-logo-data',
        logoUrl: '',
        catIcon: 'image'
      });
    });

    // Admin Business Profile save
    $('admin-business-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      let resolvedCategory = 'salon';
      try {
        resolvedCategory = resolveCategoryValue('set-biz-cat', 'set-biz-cat-custom');
      } catch (err) {
        showToast(err.message, 'error');
        if ($('set-biz-cat-custom')) $('set-biz-cat-custom').focus();
        return;
      }
      showLoader(true, 'Menyimpan profil perniagaan...');
      try {
        await window.CloudAPI.adminUpdateBusiness({
          id: state.adminData.business.id,
          name: $('set-biz-name').value.trim(),
          category: resolvedCategory,
          tagline: $('set-tagline').value.trim(),
          description: $('set-desc').value.trim(),
          city: $('set-city').value.trim(),
          address: $('set-address').value.trim(),
          phoneWhatsapp: $('set-wa').value.trim(),
          operatingHours: $('set-hours').value.trim(),
          bankName: $('set-bank-name').value.trim(),
          bankAccountNo: $('set-bank-no').value.trim(),
          bankAccountName: $('set-bank-holder').value.trim(),
          duitnowId: $('set-duitnow').value.trim(),
          isActive: $('set-biz-active').checked,
          logoUrl: $('set-logo-data').value || ''
        });
        showToast('Profil perniagaan berjaya dikemaskini di awan!', 'success');
        await loadAdminDashboard(false);
        await refreshActiveBusinessData();
        renderAdminHeaderAndTab();
      } catch (err) { showToast(err.message, 'error'); }
      finally { showLoader(false); }
    });

    $('btn-settings-copy-link').addEventListener('click', () => { if (state.adminData.business) copyShareLink(state.adminData.business.slug); });
    $('btn-settings-preview-biz').addEventListener('click', openAdminStorefrontPreview);
    // Auto-sync Admin dashboard immediately whenever returning to tab/window
    window.addEventListener('focus', () => {
      if (state.portalMode === 'admin') syncAdminSilently();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.portalMode === 'admin') syncAdminSilently();
    });
  }

  document.addEventListener('DOMContentLoaded', initApp);
})();
