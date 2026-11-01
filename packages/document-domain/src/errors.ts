export class DomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

export function reject(code: string, message: string): never {
  throw new DomainError(code, message);
}
