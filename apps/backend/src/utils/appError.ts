export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;

  public constructor(code: string, status = 500, message = code) {
    super(message);
    this.code = code;
    this.status = status;
  }
}
