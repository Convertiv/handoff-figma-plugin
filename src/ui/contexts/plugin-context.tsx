import React, { createContext, useEffect, useState } from "react";
import { IHandoffComponentNode, ISelection } from "../../common/types";
import { documentChanged, getHandoffComponentsFromMain, selectionChanged } from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";
import useMessageHandler from "../hooks/useMessageHandler";
import { setDebug } from "../../common/utilities";

const debug = setDebug('ui');

interface IPluginContextProps {
  components: IHandoffComponentNode[];
  selection: ISelection[];
  hasLoaded: boolean;
  isDirty: boolean;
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


  // Initialize with components from main and update when "dirty" 
  useEffect(() => {
    const getComponents = async () => {
      try {
        const components = await FigmaRpc.call(getHandoffComponentsFromMain);
        setComponents(components);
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

  useMessageHandler(documentChanged, () => {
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