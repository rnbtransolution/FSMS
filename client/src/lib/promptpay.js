import QRCode from 'qrcode';

function tlv(tag, value) {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

function crc16CcittFalse(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i += 1) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function formatPromptPayId(id) {
  const digits = String(id || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return String(id || '').trim();
}

/**
 * Build a Bank of Thailand EMVCo-compliant PromptPay QR payload string.
 */
export function buildPromptPayPayload(promptPayId, amountThb = null) {
  const clean = String(promptPayId || '').replace(/\D/g, '').replace(/^66(?=\d{9}$)/, '0');
  if (!clean) {
    throw new Error('PromptPay ID is required');
  }

  let targetSubtag;
  if (clean.length === 10 && clean.startsWith('0')) {
    // 10-digit Thai mobile number -> 0066 + 9 digits
    targetSubtag = tlv('01', `0066${clean.slice(1)}`);
  } else if (clean.length === 13) {
    // 13-digit Thai National ID / Tax ID
    targetSubtag = tlv('02', clean);
  } else if (clean.length === 15) {
    // 15-digit e-Wallet ID
    targetSubtag = tlv('03', clean);
  } else {
    throw new Error('Unsupported PromptPay ID format');
  }

  const merchantInfo = tlv('00', 'A000000677010111') + targetSubtag;
  const hasAmount = typeof amountThb === 'number' && Number.isFinite(amountThb) && amountThb > 0;

  const chunks = [
    tlv('00', '01'),
    tlv('01', hasAmount ? '12' : '11'),
    tlv('29', merchantInfo),
    tlv('53', '764'),
  ];
  if (hasAmount) {
    chunks.push(tlv('54', amountThb.toFixed(2)));
  }
  chunks.push(tlv('58', 'TH'));

  const withoutCrc = `${chunks.join('')}6304`;
  return `${withoutCrc}${crc16CcittFalse(withoutCrc)}`;
}

export async function generatePromptPayQrDataUrl(promptPayId, amountThb = null) {
  const payload = buildPromptPayPayload(promptPayId, amountThb);
  return QRCode.toDataURL(payload, {
    width: 220,
    margin: 1,
    color: { dark: '#0D252A', light: '#FFFFFF' },
  });
}
