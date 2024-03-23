import config from "../../common/config";

export function debugMain(...args: any[]): void {
  if (config.debugMain) {
    console.log(args);
  }
}