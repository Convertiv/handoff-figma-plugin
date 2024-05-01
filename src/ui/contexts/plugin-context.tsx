import React, { createContext, useEffect, useState } from "react";
import { IHandoffComponentNode, ISelection, IUserPluginSettings } from "../../common/types";
import { componentsChanged, getHandoffComponentsFromMain, getSelectionFromMain, getUserPluginSettingsFromMain, selectionChanged, settingsChanged } from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";
import useMessageHandler from "../hooks/useMessageHandler";
import { setDebug } from "../../common/utilities";

const debug = setDebug('ui');

interface IPluginContextProps {
  components: IHandoffComponentNode[];
  selection: ISelection[];
  hasLoaded: boolean;
  isDirty: boolean;
  userPluginSettings: IUserPluginSettings;
}

interface IPluginContextProviderProps {
  children: JSX.Element | JSX.Element[];
}

export const PluginContext = createContext<IPluginContextProps | undefined>(undefined);

export const PluginContextProvider: React.FunctionComponent<IPluginContextProviderProps> = ({ children }) => {
  const [components, setComponents] = useState<IHandoffComponentNode[]>([]);
  const [selection, setSelection] = useState<ISelection[]>([]);
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(true);
  const [settingsIsDirty, setSettingsIsDirty] = useState<boolean>(true);
  const [userPluginSettings, setUserPluginSettings] = useState<IUserPluginSettings>();

  // On mount
  useEffect(() => {
    const getSelection = async () => {
      const selection = await FigmaRpc.call(getSelectionFromMain);
      setSelection(selection);
    };
    getSelection();
  }, []);

  // Initialize with components from main and update when "dirty" 
  useEffect(() => {
    const getComponents = async () => {
      try {
        const components = await FigmaRpc.call(getHandoffComponentsFromMain);
        setComponents(components.reverse());
        setHasLoaded(true);
        setIsDirty(false);
      } catch (error) {
        debug.error("Failed to get components from main", error);
      }
    };

    if (isDirty) {
      getComponents();
    }
  }, [isDirty]);

  // Load user settings
  useEffect(() => {
    const getUserSettings = async () => {
      try {
        const settings = await FigmaRpc.call(getUserPluginSettingsFromMain);
        setUserPluginSettings(settings);
        setSettingsIsDirty(false);
      } catch (error) {
        debug.error("Failed to get user settings from main", error);
      }
    };

    if (settingsIsDirty) {
      getUserSettings();
    }
  }, [settingsIsDirty]);

  useMessageHandler(settingsChanged, () => {
    setSettingsIsDirty(true);
  });

  useMessageHandler(componentsChanged, () => {
    setIsDirty(true);
  });

  useMessageHandler(selectionChanged, ({ selection }) => {
    setSelection(selection);
  });

  useEffect(() => {
    debug.log('Selection changed:', selection);
  }, [selection]);

  const contextValue: IPluginContextProps = {
    components,
    selection,
    hasLoaded,
    isDirty,
    userPluginSettings,
  };

  return (
    <PluginContext.Provider value={contextValue}>
      {children}
    </PluginContext.Provider>
  );
};

export const usePluginContext = (): IPluginContextProps => {
  const context = React.useContext(PluginContext);

  if (context === undefined) {
    throw new Error("usePluginContext must be used within a PluginContextProvider");
  }

  return context;
};