export function validPhone(phone: string): boolean {
  return /^[+0-9()\-\s]{6,20}$/.test(phone);
}

export function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
