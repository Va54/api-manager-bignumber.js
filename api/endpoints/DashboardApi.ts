import {AuthApi} from "../AuthApi";
import manager, {TokenManager} from "../../tokenManager/TokenManager";
import {EndpointGroup} from "./EndpointGroup";

export abstract class BaseApi extends EndpointGroup {
  public readonly relativeUri: string = "";
  public tokenManager: TokenManager = manager;

  public readonly auth: AuthApi = new AuthApi(this);
}


