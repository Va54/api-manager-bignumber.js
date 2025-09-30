import {TokenManager} from "../../tokenManager/TokenManager";
import {BaseEndpointGroup} from "./BaseEndpointGroup";
import {RequestQueue} from "./RequestQueue";

export class EndpointGroup extends BaseEndpointGroup {
  protected declare parent?: EndpointGroup;
  public tokenManager?: TokenManager;
  private _queue = new RequestQueue();

  constructor(parent?: EndpointGroup) {
    super(parent);
  }

  public get rootApi(): EndpointGroup {
    if (this.parent) {
      return this.parent.rootApi;
    }
    return this;
  }

  public get queue(): RequestQueue {
    return this.rootApi._queue;
  }

  public get rootTokenManager(): TokenManager | undefined {
    if (this.tokenManager) {
      return this.tokenManager;
    }
    if (this.parent) {
      return this.parent.rootTokenManager;
    }
    return undefined;
  }

  // public getInvalidTokenHandler() {
  //   return async (request: FinRequest, error: UnauthorizedError) => {
  //     const tokenManager = this.rootTokenManager;
  //     try {
  //
  //       const tokens = await authStore
  //         .refreshToken()
  //         .catch(() => {
  //           tokenManager.logout();
  //           return Promise.reject(new TokenExpiredError());
  //         });
  //       tokenManager.setAuthTokens(tokens.data.access_token, tokens.data.refresh_token);
  //       this.queue.unblock();
  //       return request.copy();
  //     } catch (e: any) {
  //       this.queue.unblock(e);
  //       return Promise.reject(e);
  //     }
  //   };
  // }

  public logoutHandler() {
    return async () => {
      const tokenManager = this.rootTokenManager;
      if (tokenManager) {
        tokenManager.logout();
      }
    };
  }

  public withAccessToken(url: string) {
    const token = this.rootTokenManager?.getAccessToken();
    return this.withQuery(url, {
      at: token || '',
    });
  }

  public request(url: string) {
    return super
      .request(url)
      .withQueue(this.queue)
      .authenticate(this.rootTokenManager)
      // .on(UnauthorizedError, this.getInvalidTokenHandler())
      // .on(AuthorizationMissingHeaderError, this.logoutHandler())
  }

  public unauthorizedRequest(url: string) {
    return super.request(url);
  }
}
