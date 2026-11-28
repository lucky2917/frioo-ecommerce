const SITE_URL = 'https://frioo.in';
const ASSET_BASE = process.env.EMAIL_ASSET_BASE_URL || `${SITE_URL}/email`;
const STORE_PHONE_DISPLAY = '+91 93470 43329';
const STORE_PHONE_HREF = 'tel:+919347043329';
const STORE_WHATSAPP_HREF = `https://wa.me/919347043329?text=${encodeURIComponent('Hi Frioo, I have a question about my order.')}`;
const STORE_ADDRESS = 'Railway Quarters, Allipuram, Visakhapatnam 530004';
const STORE_DIRECTIONS_HREF = 'https://www.google.com/maps/dir/?api=1&destination=17.721086639920603,83.29694119604164';

const COLORS = {
    ground: '#EEF3EC',
    card: '#FFFFFF',
    ink: '#102A1E',
    text2: '#3F5247',
    text3: '#5F7066',
    leaf: '#0F6B45',
    leafTint: '#E7F2EB',
    mango: '#FFB21C',
    mangoTint: '#FFF4DA',
    line: '#E1E8DE',
    whatsapp: '#1FAF54'
};

const HEADING_FONT = "'Bricolage Grotesque','Helvetica Neue',Helvetica,Arial,sans-serif";
const BODY_FONT = "'Figtree','Helvetica Neue',Helvetica,Arial,sans-serif";

const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const asset = (name) => `${ASSET_BASE}/${name}`;

const firstName = (fullName) => {
    const first = String(fullName || '').trim().split(/\s+/)[0];
    return first || 'there';
};

const formatRupees = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const spacer = (height) => `<tr><td style="height:${height}px;line-height:${height}px;font-size:0;">&nbsp;</td></tr>`;

const heading = (text, { size = 34, className = 'fr-rise' } = {}) => `
<tr><td class="fr-pad ${className}" style="padding:0 40px;">
  <h1 class="fr-hero-title" style="margin:0;font-family:${HEADING_FONT};font-size:${size}px;line-height:${Math.round(size * 1.08)}px;font-weight:800;letter-spacing:-0.035em;color:${COLORS.ink};">${text}</h1>
</td></tr>`;

const paragraph = (html, { color = COLORS.text2, size = 16, className = 'fr-rise fr-rise-2' } = {}) => `
<tr><td class="fr-pad ${className}" style="padding:0 40px;">
  <p style="margin:0;font-family:${BODY_FONT};font-size:${size}px;line-height:${Math.round(size * 1.6)}px;color:${color};">${html}</p>
</td></tr>`;

const button = (href, label, { tone = 'leaf', align = 'left' } = {}) => {
    const palette = {
        leaf: { bg: COLORS.leaf, fg: '#FFFFFF', border: COLORS.leaf },
        whatsapp: { bg: COLORS.whatsapp, fg: '#FFFFFF', border: COLORS.whatsapp },
        quiet: { bg: '#FFFFFF', fg: COLORS.ink, border: COLORS.line },
        ink: { bg: COLORS.ink, fg: '#FFFFFF', border: COLORS.ink }
    }[tone];
    return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="${align}" style="display:inline-table;border-collapse:separate;">
  <tr><td class="fr-btn" style="border-radius:14px;background:${palette.bg};border:1px solid ${palette.border};">
    <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:15px 26px;font-family:${BODY_FONT};font-size:15px;line-height:18px;font-weight:700;color:${palette.fg};text-decoration:none;border-radius:14px;">${label}</a>
  </td></tr>
</table>`;
};

const buttonRow = (...buttons) => `
<tr><td class="fr-pad fr-rise fr-rise-3" style="padding:0 40px;">
  ${buttons.map((html) => `<div style="display:inline-block;margin:0 8px 10px 0;vertical-align:top;">${html}</div>`).join('')}
</td></tr>`;

const heroImage = (name, alt) => `
<tr><td class="fr-pad" style="padding:0 24px;">
  <img src="${asset(name)}" width="552" alt="${escapeHtml(alt)}" style="display:block;width:100%;max-width:552px;height:auto;border-radius:22px;background:${COLORS.leafTint};" />
</td></tr>`;

const header = (eyebrow) => `
<tr><td class="fr-pad" style="padding:28px 40px 22px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="font-family:${HEADING_FONT};font-size:28px;line-height:28px;font-weight:800;letter-spacing:-0.05em;color:${COLORS.leaf};">
        <a href="${SITE_URL}" target="_blank" style="color:${COLORS.leaf};text-decoration:none;">Frioo<span style="color:${COLORS.mango};">.</span></a>
      </td>
      <td align="right" style="font-family:${BODY_FONT};font-size:13px;line-height:18px;font-weight:600;color:${COLORS.text3};">${eyebrow}</td>
    </tr>
  </table>
</td></tr>`;

const helpBand = () => `
<tr><td class="fr-pad" style="padding:0 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.leaf};border-radius:22px;">
    <tr><td style="padding:28px 28px 20px;">
      <p style="margin:0 0 6px;display:inline-block;padding:5px 11px;border-radius:999px;background:${COLORS.mango};font-family:${BODY_FONT};font-size:12px;line-height:14px;font-weight:700;color:${COLORS.ink};">Open 24/7 for calls and WhatsApp</p>
      <h2 style="margin:12px 0 8px;font-family:${HEADING_FONT};font-size:24px;line-height:27px;font-weight:800;letter-spacing:-0.03em;color:#FFFFFF;">Questions? Talk to the store any time.</h2>
      <p style="margin:0 0 18px;font-family:${BODY_FONT};font-size:15px;line-height:23px;color:#D5E8DC;">About an order, a product or delivery, someone answers straight away.</p>
      <div style="display:inline-block;margin:0 8px 10px 0;">${button(STORE_WHATSAPP_HREF, 'Chat on WhatsApp', { tone: 'whatsapp' })}</div>
      <div style="display:inline-block;margin:0 0 10px;">${button(STORE_PHONE_HREF, `Call ${STORE_PHONE_DISPLAY}`, { tone: 'quiet' })}</div>
    </td></tr>
  </table>
</td></tr>`;

const footer = (reason) => `
<tr><td align="center" style="padding:28px 24px 8px;">
  <p style="margin:0 0 6px;font-family:${HEADING_FONT};font-size:20px;line-height:22px;font-weight:800;letter-spacing:-0.05em;color:${COLORS.leaf};">Frioo<span style="color:${COLORS.mango};">.</span></p>
  <p style="margin:0 0 10px;font-family:${BODY_FONT};font-size:13px;line-height:20px;color:${COLORS.text3};">${STORE_ADDRESS}</p>
  <p style="margin:0 0 14px;font-family:${BODY_FONT};font-size:13px;line-height:20px;">
    <a href="${SITE_URL}/shop" target="_blank" style="color:${COLORS.leaf};font-weight:700;text-decoration:none;">Shop</a>
    <span style="color:${COLORS.line};">&nbsp;|&nbsp;</span>
    <a href="${SITE_URL}/orders" target="_blank" style="color:${COLORS.leaf};font-weight:700;text-decoration:none;">Your orders</a>
    <span style="color:${COLORS.line};">&nbsp;|&nbsp;</span>
    <a href="${SITE_URL}/contact" target="_blank" style="color:${COLORS.leaf};font-weight:700;text-decoration:none;">Contact</a>
  </p>
  <p style="margin:0;font-family:${BODY_FONT};font-size:12px;line-height:18px;color:${COLORS.text3};">${reason}</p>
</td></tr>`;

const renderLayout = ({ title, preheader, topDecoration = '', rows, footerReason }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  body { margin:0; padding:0; background:${COLORS.ground}; -webkit-text-size-adjust:100%; }
  table { border-collapse:collapse; }
  img { border:0; outline:none; text-decoration:none; }
  a { text-decoration:none; }
  @media (max-width:620px) {
    .fr-card { border-radius:0 !important; }
    .fr-pad { padding-left:20px !important; padding-right:20px !important; }
    .fr-hero-title { font-size:29px !important; line-height:32px !important; }
    .fr-stack { display:block !important; width:100% !important; }
    .fr-stack-gap { padding:0 0 16px !important; }
  }
  @media (prefers-reduced-motion:no-preference) {
    .fr-rise { animation:frRise 0.9s cubic-bezier(0.16,1,0.3,1) both; }
    .fr-rise-2 { animation-delay:0.12s; }
    .fr-rise-3 { animation-delay:0.24s; }
    .fr-float { animation:frFloat 4s ease-in-out infinite; }
    @keyframes frRise { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
    @keyframes frFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-6px); } }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.ground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.ground};">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" class="fr-card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${COLORS.card};border-radius:28px;overflow:hidden;">
      ${topDecoration}
      ${rows.join('\n')}
      ${spacer(28)}
    </table>
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
      ${footer(footerReason)}
    </table>
  </td></tr>
</table>
</body>
</html>`;

module.exports = {
    SITE_URL,
    STORE_ADDRESS,
    STORE_DIRECTIONS_HREF,
    STORE_PHONE_DISPLAY,
    STORE_WHATSAPP_HREF,
    COLORS,
    HEADING_FONT,
    BODY_FONT,
    escapeHtml,
    asset,
    firstName,
    formatRupees,
    spacer,
    heading,
    paragraph,
    button,
    buttonRow,
    heroImage,
    header,
    helpBand,
    renderLayout
};
