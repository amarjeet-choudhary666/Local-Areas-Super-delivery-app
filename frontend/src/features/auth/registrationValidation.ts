export function isValidRegistrationName(name: string) {
  return name.trim().length >= 2;
}

export function isValidRegistrationPassword(password: string) {
  return password.length >= 10 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password);
}
