/**
 * Konfigurasi Sistem Tempahan 1 Perniagaan (White-Label)
 *
 * Cara guna:
 * - Untuk kongsikan pautan khusus bagi setiap perniagaan, guna URL:
 *     index.html?biz=slug-perniagaan
 *   (contoh: index.html?biz=spa-wellness-putrijaya)
 *
 * - Jika anda mahu mengunci terus laman web / folder ini kepada SATU perniagaan sahaja
 *   (supaya dibuka terus tanpa perlu ?biz= di hujung pautan), isi slug perniagaan di bawah:
 *     businessSlug: 'spa-wellness-putrijaya'
 *
 * - Biarkan kosong ('') untuk memaparkan skrin Log Masuk / Daftar Perniagaan Baharu
 *   apabila dibuka tanpa ?biz=.
 */
window.TEMPAHPRO_CONFIG = {
  businessSlug: ''
};
