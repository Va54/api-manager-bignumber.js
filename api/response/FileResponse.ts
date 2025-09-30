import {Pojo} from "../../types";
import {FinResponse} from "./FinResponse";

export class FileResponse extends FinResponse {
  declare readonly data: Blob;

  private download(url: string, fileName: string) {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    //or any other extension
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    link.remove();
  }

  public save(fileName: string) {
    const url = window.URL.createObjectURL(this.data);
    this.download(url, fileName);
  }

  private makeCSV(fileData: Pojo[]) {
    const csvRows = [];
    const headers = Object.keys(fileData[0]);
    csvRows.push(headers.join(","));

    fileData.forEach((row) => {
      const values = headers.map((headerValue) => {
        return row[headerValue];
      });
      csvRows.push(values.join(","));
    });
    return csvRows.join("\n");
  }

  public async makePDF(fileName: string) {
    const url = window.URL.createObjectURL(this.data);
    this.download(url, fileName);
  }

  public async saveCSV(fileName: string) {
    const file = JSON.parse(await this.data.text());
    const csvData = file.data.length ? this.makeCSV(file.data) : file.data;
    const url = window.URL.createObjectURL(
      new Blob([csvData], { type: "text/csv" })
    );
    this.download(url, fileName);
  }
}
