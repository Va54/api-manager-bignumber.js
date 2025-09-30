import {FinRequest} from "../request/FinRequest";
import { stringify } from "qs";
import {joinParts} from "../url";
import {Pojo} from "../../types";

export class BaseEndpointGroup {
  protected parent?: BaseEndpointGroup;

  constructor(parent?: BaseEndpointGroup) {
    this.parent = parent;
  }

  public readonly relativeUri: string = "";

  public getFullUrl(...uri: string[]): string {
    if (this.parent) {
      return this.parent.getFullUrl(this.relativeUri, ...uri);
    } else {
      return joinParts(this.relativeUri, ...uri);
    }
  }

  public withQuery(url: string, query: Pojo) {
    return url + "?" + stringify(query);
  }

  public create() {
    return this.post(this.getFullUrl());
  }

  public edit(id: string) {
    return this.patch(this.getFullUrl(id));
  }

  public downloadCsv() {
    return this.download(this.getFullUrl("download"));
  }

  public delete(id: string) {
    return this.request(this.getFullUrl(id)).method("delete");
  }

  public get(id: string) {
    return this.request(this.getFullUrl(id));
  }

  public list(): FinRequest {
    return this.request(this.getFullUrl());
  }

  public post(url: string) {
    return this.request(url).method("post");
  }

  public patch(url: string) {
    return this.request(url).method("patch");
  }

  public put(url: string) {
    return this.request(url).method("put");
  }

  public download(url: string) {
    return this.request(url).asDownload();
  }

  public request(url: string) {
    return new FinRequest(url);
  }
}
