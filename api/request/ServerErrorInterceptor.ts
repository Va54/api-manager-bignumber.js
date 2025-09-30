import type { AxiosError } from "axios"
import {RequestInterceptor} from "./RequestInterceptor";

export class ServerErrorInterceptor extends RequestInterceptor {
  constructor() {
    super()
  }

  public onResponseError(error: AxiosError): Promise<never> {
    if (error && error.response && error.response.status === 500) {
       // add the handling of 500 here
    }
    return Promise.reject(error);
  }
}
