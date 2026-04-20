/**
 * Standardised success response wrapper.
 */
export interface ApiResponseShape<T> {
  success: boolean;
  message: string;
  data: T;
}

export function ApiResponse<T>(
  message: string,
  data: T
): ApiResponseShape<T> {
  return {
    success: true,
    message,
    data,
  };
}
