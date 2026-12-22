import { ApiError } from "./ApiError.js";

export function calculateOrder(): never {
  throw new ApiError(501, "Order calculation is not implemented yet");
}
