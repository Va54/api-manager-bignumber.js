import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import axios from "axios";
import type { Method } from "axios";
import { stringify } from "qs";
import axiosRetry from "axios-retry";
import {RenewTokenInterceptor} from "./RenewTokenInterceptor";
import {TokenManager} from "../../tokenManager/TokenManager";
import {config} from "../../config";
import {FinResponse, ResponseModel} from "../response/FinResponse";
import {Constructor, Pojo} from "../../types";
import {RequestInterceptor, RequestInterceptorClass} from "./RequestInterceptor";
import {RequestQueue} from "../endpoints/RequestQueue";
import {BaseRequestInterceptor} from "./BaseRequestInterceptor";
import {RequestErrorHandler} from "./RequestErrorHandler";
import {ApiError} from "../errors/ApiError";
import {FileResponse} from "../response/FileResponse";
import {ServerErrorInterceptor} from "./ServerErrorInterceptor";

export function clonePojo(obj: Pojo): Pojo {
  if (obj instanceof Array) {
    return obj.map((i) => clonePojo(i));
  }
  if (typeof obj === "object") {
    const copy: Pojo = {};
    for (const key in obj) {
      copy[key] = clonePojo(obj[key]);
    }
    return copy;
  }
  return obj;
}

export class FinRequest<R extends FinResponse = FinResponse>
  implements Promise<R>
{
  public readonly [Symbol.toStringTag]: string = 'FinRequest';
  public ResponseClass: ResponseModel = FinResponse;
  public params: AxiosRequestConfig;
  public forceResolveResponse: FinResponse | null = null;
  public interceptors: RequestInterceptor[] = [];
  public waitPromise?: (request: FinRequest) => Promise<void>;
  public queue: RequestQueue | null = null;
  public tokenManager?: TokenManager;
  public errorHandlers: RequestErrorHandler<any, R>[] = [];
  public baseUrl = config.API_BASE_URL;

  constructor(url: string) {
    this.params = this.getInitialParams();
    this.params.url = url;
    this.interceptors.push(new BaseRequestInterceptor());
  }

  protected getInitialParams(): AxiosRequestConfig {
    return {
      baseURL: this.baseUrl,
      headers: {
        "Content-Type": "application/json", // Adjust as needed
      },
      paramsSerializer: {
        serialize: (params) => stringify(params, { arrayFormat: "brackets" }),
      },
    };
  }

  protected getClient() {
    const client = axios.create(this.params);
    axiosRetry(client, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
    });
    return client;
  }

  protected registerInterceptors(client: AxiosInstance) {
    for (const interceptor of this.interceptors) {
      client.interceptors.response.use(
        (r) => interceptor.onResponse(r),
        (e) => interceptor.onResponseError(e)
      );
      client.interceptors.request.use(
        (r) => interceptor.onRequest(r),
        (e) => interceptor.onRequestError(e)
      );
    }
  }

  public waitFor(promise?: (request: FinRequest) => Promise<void>) {
    this.waitPromise = promise;
    return this;
  }

  public withQueue(queue: RequestQueue) {
    this.queue = queue;
    return this;
  }

  public on<T extends ApiError>(
    errorClass: Constructor<T>,
    handler: (request: FinRequest<R>, error: T) => Promise<R>
  ) {
    this.errorHandlers.push(new RequestErrorHandler<T, R>(errorClass, handler));
    return this;
  }

  public interceptor(interceptorClass: RequestInterceptorClass) {
    const interceptor = new interceptorClass(this);
    this.interceptors.push(interceptor);
    return this;
  }

  public asResponse<NRM extends FinResponse>(responseClass: Constructor<NRM>) {
    this.ResponseClass = responseClass as any as ResponseModel;
    return this as any as FinRequest<NRM>;
  }

  public withCredentials(value: boolean) {
    this.params.withCredentials = value;
    return this;
  }

  public method(method: Method) {
    this.params.method = method;
    return this;
  }

  public url(url: string) {
    this.params.url = url;
    return this;
  }

  public filter(params: Pojo) {
    if (!this.params.params) {
      this.params.params = {};
    }
    this.params.params = {
      ...this.params.params,
      ...params,
    };
    return this;
  }

  public query(params: Pojo) {
    return this.filter(params);
  }

  public data(data: Pojo) {
    this.params.data = this.params.data || {};
    this.params.data = {
      ...this.params.data,
      ...data,
    };
    return this;
  }

  public form(form: FormData | Pojo) {
    const data = this.params.data;
    const newData = new FormData();

    if (data) {
      if (data instanceof FormData) {
        // FormData entries iteration
        data.forEach((value, field) => {
          newData.append(field, value);
        });
      } else {
        for (const field of Object.keys(data)) {
          newData.append(field, data[field]);
        }
      }
    }

    if (form instanceof FormData) {
      // FormData entries iteration
      form.forEach((value, field) => {
        newData.append(field, value);
      });
    } else {
      for (const field of Object.keys(form)) {
        newData.append(field, form[field]);
      }
    }

    this.params.data = newData;
    return this;
  }

  public attachFile(name: string, file: File) {
    this.form({
      [name]: file,
    });
    return this;
  }

  public asDownload() {
    this.params.responseType = "blob";
    return this.asResponse(FileResponse);
  }

  public addHeader(name: string, value: string) {
    if (!this.params.headers) {
      this.params.headers = {};
    }
    this.params.headers[name] = value;
  }

  public resolve(response: Pojo | R) {
    if (response instanceof FinResponse) {
      this.forceResolveResponse = response;
    } else {
      this.forceResolveResponse = new FinResponse({
        data: response,
        headers: {},
        status: 200,
      } as AxiosResponse);
    }
    return this;
  }

  public async execute(): Promise<R> {
    if (this.forceResolveResponse) {
      return this.forceResolveResponse as any;
    }
    if (this.waitPromise) {
      await this.waitPromise(this);
    }
    const executor = () => {
      const client = this.getClient();
      this.registerInterceptors(client);
      if (this.tokenManager) {
        this.addAuthToken(this.tokenManager.getAccessToken());
      }


      for (const handler of this.errorHandlers) {
        client.interceptors.response.use(
          (v) => v,
          (error) => handler.handle(this, error)
        );
      }
      return client.request(this.params).then((payload) => {
        return new this.ResponseClass(payload || {}) as R;
      });
    };

    if (this.queue) {
      return this.queue.enqueue(executor);
    } else {
      return executor();
    }
  }

  public addAuthToken(token: string | null) {
    if (!this.tokenManager || !token || !this.tokenManager.checkTokenPresence(token)) {
      return;
    }
    this.addHeader("Authorization", `Bearer ${token}`);
    return this;
  }

  public reAuth(tokenManager: TokenManager) {
    this.interceptors = this.interceptors.filter(
      (i) => !(i instanceof RenewTokenInterceptor)
    );
    this.tokenManager = tokenManager;
    return this;
  }

  public authenticate(tokenManager?: TokenManager) {
    if (!tokenManager) {
      return this;
    }
    this.tokenManager = tokenManager;
    this.interceptors.push(new RenewTokenInterceptor(tokenManager));
    return this;
  }

  public checkServerError() {
    this.interceptors.push(
      new ServerErrorInterceptor()
    );

    return this;
  }
  public page(page: number) {
    return this.query({
      page: page,
    });
  }

  public perPage(perPage: number) {
    return this.query({
      per_page: perPage,
    });
  }

  protected copyParams(): AxiosRequestConfig {
    return clonePojo(this.params);
  }

  public copy() {
    const copy = new FinRequest<R>(this.params.url as string);
    copy.ResponseClass = this.ResponseClass;
    copy.forceResolveResponse = this.forceResolveResponse;
    copy.queue = this.queue;
    copy.tokenManager = this.tokenManager;
    copy.interceptors = [...this.interceptors];
    copy.errorHandlers = [...this.errorHandlers];
    copy.params = this.copyParams();
    return this;
  }

  catch<TResult = never>(
    onRejected?:
      | ((reason: any) => PromiseLike<TResult> | TResult)
      | undefined
      | null
  ): Promise<R | TResult> {
    return this.execute().catch(onRejected);
  }

  finally(onFinally?: (() => void) | undefined | null): Promise<R> {
    return this.execute().finally(onFinally);
  }

  then<TResult1 = R, TResult2 = never>(
    onFulfilled?:
      | ((value: R) => PromiseLike<TResult1> | TResult1)
      | undefined
      | null,
    onRejected?:
      | ((reason: any) => PromiseLike<TResult2> | TResult2)
      | undefined
      | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onFulfilled, onRejected);
  }
}
