export class ApiResponse<T> {
  constructor(
    readonly success: boolean,
    readonly statusCode: number,
    readonly message: string,
    readonly data?: T,
  ) {}

  static success<T>(statusCode: number, message: string, data?: T): ApiResponse<T> {
    return new ApiResponse(true, statusCode, message, data);
  }

  static error<T>(statusCode: number, message: string, data?: T): ApiResponse<T> {
    return new ApiResponse(false, statusCode, message, data);
  }
}
