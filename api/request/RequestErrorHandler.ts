import type { AxiosError } from "axios";
import {FinResponse} from "../response/FinResponse";
import {ApiError} from "../errors/ApiError";
import {Constructor} from "../../types";
import {FinRequest} from "./FinRequest";

export class RequestErrorHandler<T extends ApiError, R extends FinResponse> {
  public readonly errorClass: Constructor<T>;
  public readonly handler: (request: FinRequest<R>, error: T) => Promise<R>;
  constructor(
    errorClass: Constructor<T>,
    handler: (request: FinRequest<R>, error: T) => Promise<R>
  ) {
    this.errorClass = errorClass;
    this.handler = handler;
  }

  public async handle(request: FinRequest<R>, error: AxiosError): Promise<R> {
    if (error instanceof this.errorClass) {
      return this.handler(request, error);
    }
    return Promise.reject(error);
  }
}
