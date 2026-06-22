export type Pagination = {
  total: number;
  page: number;
  limit: number;
  pages: number;
};

export class ApiResponse<T> {
  success = true;
  message: string;
  data: T;
  statusCode: number;
  pagination?: Pagination;

  constructor(statusCode: number, message: string, data: T, pagination?: Pagination) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.pagination = pagination;
  }
}
