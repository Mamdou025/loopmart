const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

// 34 -> "$34.00"
export const formatPrice = (dollars) => money.format(Number(dollars) || 0);

// "garden" -> "Garden"
export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

// Opens WhatsApp with a ready-made message to the shop.
export const WHATSAPP_NUMBER = '5147727974';
export function openWhatsApp(text) {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
