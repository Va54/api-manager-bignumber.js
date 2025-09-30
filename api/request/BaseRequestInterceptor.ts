import type { AxiosError } from "axios";
import { RequestInterceptor } from "./RequestInterceptor";
import { errorResolver } from "../errors/ErrorResolver";

export class BaseRequestInterceptor extends RequestInterceptor {
  public onResponseError(error: AxiosError) {
    const MMError = errorResolver.resolve(error);
    return Promise.reject(MMError);
  }
}
