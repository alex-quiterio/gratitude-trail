// Which cards this browser has signed, remembered in localStorage.
const PREFIX = "gt_signed_";

export const hasSigned = (token: string) => localStorage.getItem(PREFIX + token) !== null;

export const markSigned = (token: string) => localStorage.setItem(PREFIX + token, "1");

export function signedTokens(): string[] {
  const tokens: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) tokens.push(key.slice(PREFIX.length));
  }
  return tokens;
}
