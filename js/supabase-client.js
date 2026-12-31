/**
 * TempahPro Multi-Business Cloud API Client (Supabase)
 * Admin daftar perniagaan dahulu -> Pelanggan tempah khusus untuk perniagaan berdaftar dalam 1 platform.
 * Berfungsi terus dari fail index.html dan GitHub Pages tanpa localhost.
 */
(function () {
  const SUPABASE_URL = 'https://wngurytoypnakdocjqhn.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_z-bOJa2JPyWj2NVK-9r7Tg_VmndNhOU';
  const TOKEN_KEY = 'tempahpro_session_token_v2';

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  async function callRpc(fnName, params = {}) {
    const { data, error } = await sb.rpc(fnName, params);
    if (error) {
      throw new Error(error.message || 'Ralat sambungan ke pangkalan data awan.');
    }
    return data;
  }

  const CloudAPI = {
    getToken() {
      try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; }
    },
    setToken(token) {
      try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        else localStorage.removeItem(TOKEN_KEY);
      } catch (_) {}
    },

    // Fetch ONLY 1 specific business & its active services (strict single-business mode)
    async fetchBusinessBySlug(slug) {
      const cleanSlug = String(slug || '').trim();
      if (!cleanSlug) return { business: null, services: [] };
      const { data: biz, error: bizErr } = await sb
        .from('bt_businesses')
        .select('*')
        .eq('slug', cleanSlug)
        .eq('is_active', true)
        .maybeSingle();
      if (bizErr) throw new Error(bizErr.message);
      if (!biz) return { business: null, services: [] };

      const { data: svcs, error: svcErr } = await sb
        .from('bt_services')
        .select('*')
        .eq('business_id', biz.id)
        .eq('is_active', true)
        .order('sort_order')
        .order('created_at');
      if (svcErr) throw new Error(svcErr.message);
      return { business: biz, services: svcs || [] };
    },

    async fetchBusinessById(businessId) {
      if (!businessId) return { business: null, services: [] };
      const { data: biz, error: bizErr } = await sb
        .from('bt_businesses')
        .select('*')
        .eq('id', businessId)
        .maybeSingle();
      if (bizErr) throw new Error(bizErr.message);
      if (!biz) return { business: null, services: [] };

      const { data: svcs, error: svcErr } = await sb
        .from('bt_services')
        .select('*')
        .eq('business_id', biz.id)
        .eq('is_active', true)
        .order('sort_order')
        .order('created_at');
      if (svcErr) throw new Error(svcErr.message);
      return { business: biz, services: svcs || [] };
    },

    // Auth RPCs (scoped to single business when businessId is provided)
    async registerCustomer({ fullName, email, phone, password, businessId }) {
      const res = await callRpc('bt_register_customer', {
        p_full_name: fullName,
        p_email: email,
        p_phone: phone,
        p_password: password,
        p_business_id: businessId || null
      });
      if (res && res.token) this.setToken(res.token);
      return res;
    },

    async registerBusinessAdmin(payload) {
      const res = await callRpc('bt_register_business_admin', {
        p_full_name: payload.fullName,
        p_email: payload.email,
        p_phone: payload.phone,
        p_password: payload.password,
        p_biz_name: payload.bizName,
        p_category: payload.category,
        p_city: payload.city || '',
        p_address: payload.address || '',
        p_biz_whatsapp: payload.bizWhatsapp || payload.phone,
        p_operating_hours: payload.operatingHours || 'Isnin – Ahad, 9:00 PG – 9:00 MLM',
        p_bank_name: payload.bankName || 'Maybank Berhad',
        p_bank_account_no: payload.bankAccountNo || '',
        p_bank_account_name: payload.bankAccountName || payload.bizName,
        p_duitnow_id: payload.duitnowId || '',
        p_description: payload.description || '',
        p_create_starter_services: Boolean(payload.createStarterServices),
        p_logo_url: payload.logoUrl || ''
      });
      if (res && res.token) this.setToken(res.token);
      return res;
    },

    async adminCreateBusiness(payload) {
      return callRpc('bt_admin_create_business', {
        p_token: this.getToken(),
        p_biz_name: payload.bizName,
        p_category: payload.category,
        p_city: payload.city || '',
        p_address: payload.address || '',
        p_biz_whatsapp: payload.bizWhatsapp || '',
        p_operating_hours: payload.operatingHours || 'Isnin – Ahad, 9:00 PG – 9:00 MLM',
        p_bank_name: payload.bankName || 'Maybank Berhad',
        p_bank_account_no: payload.bankAccountNo || '',
        p_bank_account_name: payload.bankAccountName || payload.bizName,
        p_duitnow_id: payload.duitnowId || '',
        p_description: payload.description || '',
        p_create_starter_services: Boolean(payload.createStarterServices),
        p_logo_url: payload.logoUrl || ''
      });
    },

    async login(email, password, businessId = null) {
      const res = await callRpc('bt_login', {
        p_email: email,
        p_password: password,
        p_business_id: businessId || null
      });
      if (res && res.token) this.setToken(res.token);
      return res;
    },

    async getSession() {
      const token = this.getToken();
      if (!token) return null;
      const res = await callRpc('bt_get_session', { p_token: token });
      if (!res || !res.user) {
        this.setToken('');
        return null;
      }
      return res.user;
    },

    async logout() {
      const token = this.getToken();
      if (token) {
        try { await callRpc('bt_logout', { p_token: token }); } catch (_) {}
      }
      this.setToken('');
    },

    async updateProfile({ fullName, phone, address }) {
      return callRpc('bt_update_profile', {
        p_token: this.getToken(),
        p_full_name: fullName,
        p_phone: phone,
        p_address: address
      });
    },

    // Public real-time slot check
    async getSlotAvailability(serviceId, dateStr) {
      return callRpc('bt_get_slot_availability', {
        p_service_id: serviceId,
        p_date: dateStr
      });
    },

    // Booking & Customer Payments
    async createBooking(payload) {
      return callRpc('bt_create_booking', {
        p_token: this.getToken(),
        p_business_id: payload.businessId,
        p_service_id: payload.serviceId,
        p_booking_date: payload.bookingDate,
        p_time_slot: payload.timeSlot,
        p_quantity: payload.quantity,
        p_customer_name: payload.customerName,
        p_customer_phone: payload.customerPhone,
        p_customer_email: payload.customerEmail,
        p_notes: payload.notes || '',
        p_pay_now: Boolean(payload.payNow),
        p_payment_method: payload.paymentMethod || 'DuitNow QR',
        p_payment_ref: payload.paymentRef || '',
        p_payment_amount: Number(payload.paymentAmount || 0),
        p_proof_image_url: payload.proofImageUrl || ''
      });
    },

    async getMyBookings(businessId = null) {
      return callRpc('bt_get_my_bookings', {
        p_token: this.getToken(),
        p_business_id: businessId || null
      });
    },

    async submitCustomerPayment({ bookingId, amount, method, referenceNo, notes, proofImageUrl }) {
      return callRpc('bt_customer_submit_payment', {
        p_token: this.getToken(),
        p_booking_id: bookingId,
        p_amount: Number(amount),
        p_method: method,
        p_reference_no: referenceNo,
        p_notes: notes || '',
        p_proof_image_url: proofImageUrl || ''
      });
    },

    async customerUpdateBooking({ bookingId, action, newDate, newSlot, notes }) {
      return callRpc('bt_customer_update_booking', {
        p_token: this.getToken(),
        p_booking_id: bookingId,
        p_action: action,
        p_new_date: newDate || null,
        p_new_slot: newSlot || null,
        p_notes: notes || null
      });
    },

    // Admin Dashboard & Management (strictly scoped to owned business)
    async getAdminDashboard(businessId = null) {
      return callRpc('bt_admin_get_dashboard', {
        p_token: this.getToken(),
        p_business_id: businessId || null
      });
    },

    async adminUpdateBusiness(b) {
      return callRpc('bt_admin_update_business', {
        p_token: this.getToken(),
        p_business_id: b.id,
        p_name: b.name,
        p_category: b.category,
        p_tagline: b.tagline || '',
        p_description: b.description || '',
        p_city: b.city || '',
        p_address: b.address || '',
        p_phone_whatsapp: b.phoneWhatsapp,
        p_operating_hours: b.operatingHours || '',
        p_bank_name: b.bankName || '',
        p_bank_account_no: b.bankAccountNo || '',
        p_bank_account_name: b.bankAccountName || '',
        p_duitnow_id: b.duitnowId || '',
        p_is_active: Boolean(b.isActive),
        p_logo_url: b.logoUrl !== undefined ? b.logoUrl : null
      });
    },

    async adminUpdateBooking({ bookingId, status, bookingDate, timeSlot, adminNotes }) {
      return callRpc('bt_admin_update_booking', {
        p_token: this.getToken(),
        p_booking_id: bookingId,
        p_status: status || null,
        p_booking_date: bookingDate || null,
        p_time_slot: timeSlot || null,
        p_admin_notes: adminNotes !== undefined ? adminNotes : null
      });
    },

    async adminVerifyPayment({ paymentId, decision, notes }) {
      return callRpc('bt_admin_verify_payment', {
        p_token: this.getToken(),
        p_payment_id: paymentId,
        p_decision: decision,
        p_notes: notes || null
      });
    },

    async adminRecordPayment({ bookingId, paymentType, amount, method, referenceNo, notes }) {
      return callRpc('bt_admin_record_payment', {
        p_token: this.getToken(),
        p_booking_id: bookingId,
        p_payment_type: paymentType,
        p_amount: Number(amount),
        p_method: method,
        p_reference_no: referenceNo || '',
        p_notes: notes || ''
      });
    },

    async adminLogWhatsApp({ bookingId, templateType, messagePreview }) {
      return callRpc('bt_admin_log_wa', {
        p_token: this.getToken(),
        p_booking_id: bookingId,
        p_template_type: templateType,
        p_message_preview: messagePreview
      });
    },

    async adminSaveService(svc) {
      return callRpc('bt_admin_save_service', {
        p_token: this.getToken(),
        p_business_id: svc.businessId,
        p_id: svc.id || null,
        p_name: svc.name,
        p_description: svc.description || '',
        p_duration_label: svc.durationLabel,
        p_duration_minutes: Number(svc.durationMinutes || 60),
        p_unit_type: svc.unitType || 'sesi',
        p_price: Number(svc.price),
        p_deposit_amount: Number(svc.depositAmount),
        p_capacity: Number(svc.capacity || 2),
        p_staff_or_unit: svc.staffOrUnit || 'Staf Pakar',
        p_badge: svc.badge || '',
        p_is_active: Boolean(svc.isActive)
      });
    },

    async adminDeleteService(id) {
      return callRpc('bt_admin_delete_service', {
        p_token: this.getToken(),
        p_id: id
      });
    }
  };

  window.CloudAPI = CloudAPI;
})();
