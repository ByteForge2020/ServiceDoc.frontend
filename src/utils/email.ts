// One local part, one "@", a domain with a dot and a top-level domain of 2+ letters; no spaces. The server checks the same way.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** An empty value counts as valid: whether the email is required is the form's own rule. */
export function isValidEmail(value: string): boolean {
  const email = value.trim()

  return email.length === 0 || EMAIL_PATTERN.test(email)
}
