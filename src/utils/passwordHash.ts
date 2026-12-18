import QuickCrypto from 'react-native-quick-crypto';

/** Sel aléatoire de 16 octets, en hexadécimal. */
export function generateSalt(): string {
  return QuickCrypto.randomBytes(16).toString('hex');
}

/** SHA-256 de (sel + mot de passe), en hexadécimal. */
export function hashPassword(password: string, salt: string): string {
  return QuickCrypto.createHash('sha256').update(salt + password).digest('hex');
}
