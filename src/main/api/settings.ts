import { IUserPluginSettings } from "../../common/types";
import { setDebug } from "../../common/utilities";

const debug = setDebug("settings");

export function defaultUserPluginSettings(): IUserPluginSettings {
  return {
    autoselectComponent: true,
    useVariableAlias: true,
    addVariableFallback: false,
    variablesColorMode: "hex",
    variablesUnit: "px",
    useExperimentalFeatures: false,
    integrations: '',
    handoffServiceUrl: '',
    handoffApiKey: '',
  };
}

export async function getUserPluginSettings(): Promise<IUserPluginSettings> {
  const settings = await figma.clientStorage.getAsync('handoffUserPluginSettings');
  debug.log('Got user plugin settings:', settings);
  return settings ? settings : defaultUserPluginSettings();
}

export async function setUserPluginSettings(settings: IUserPluginSettings): Promise<null> {
  return figma.clientStorage.setAsync('handoffUserPluginSettings', settings) ?? Promise.resolve(null);
}

export async function resetUserPluginSettings(): Promise<null> {
  return figma.clientStorage.setAsync('handoffUserPluginSettings', defaultUserPluginSettings()) ?? Promise.resolve(null);
}