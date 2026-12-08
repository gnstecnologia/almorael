export const WHATSAPP_NUMBER = '5521999473143';

const BRAZILIAN_DDDS = new Set([
  11,12,13,14,15,16,17,18,19,21,22,24,27,28,
  31,32,33,34,35,37,38,41,42,43,44,45,46,47,48,49,
  51,53,54,55,61,62,63,64,65,66,67,68,69,
  71,73,74,75,77,79,81,82,83,84,85,86,87,88,89,
  91,92,93,94,95,96,97,98,99,
]);

export function isValidBrazilianPhone(input) {
  let digits = String(input || '').replace(/\D/g, '');
  if ((digits.length === 11 || digits.length === 12 || digits.length === 13) && digits.startsWith('0')) digits = digits.slice(1);
  if (/^(\d)\1+$/.test(digits)) return false;
  if (digits.length !== 10 && digits.length !== 11) return false;
  if (!BRAZILIAN_DDDS.has(Number(digits.slice(0, 2)))) return false;
  const subscriber = digits.slice(2);
  return digits.length === 11 ? subscriber.startsWith('9') : /^[2-5]/.test(subscriber);
}

export function composeLeadMessage(data) {
  const value = (key) => String(data.get(key) || '').trim();
  const dimensions = [
    value('height') ? `Altura: ${value('height')} m` : 'Altura: a definir',
    value('width') ? `largura: ${value('width')} m` : 'largura: a definir',
  ].join(' × ');

  return [
    'Olá, Almo Rael! Quero um orçamento personalizado.',
    '',
    `Nome: ${value('name')}`,
    `E-mail: ${value('email')}`,
    `Telefone: ${value('phone')}`,
    `Perfil: ${value('profile')}`,
    `Ambiente: ${value('environment')}`,
    `Medidas estimadas: ${dimensions}`,
    `Bairro / cidade: ${value('location')}`,
    `Solução: ${value('solution')}`,
    `Sobre o projeto: ${value('message') || 'Gostaria de orientação da equipe.'}`,
  ].join('\n');
}

export function leadWhatsAppUrl(data) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composeLeadMessage(data))}`;
}
