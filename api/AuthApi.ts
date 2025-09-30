import {EndpointGroup} from "./endpoints/EndpointGroup";

export class AuthApi extends EndpointGroup {
  public readonly relativeUri = "auth";

  public login() {
    return this.post(this.getFullUrl("login"))
      .withCredentials(false);
  }

  public resetPassword() {
    return this.post(this.getFullUrl("reset_password"))
      .withCredentials(false);
  }

  public refreshTokens() {
    return this.post(this.getFullUrl("refresh_token"));
  }

   public forgotPassword() {
    return this.post(this.getFullUrl("forgot_password"))
      .withCredentials(false);
  }

  public testEndpoint() {
      return this.request(this.getFullUrl("test_endpoint"));
  }
}
