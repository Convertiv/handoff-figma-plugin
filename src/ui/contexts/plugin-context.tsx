import React, { createContext, useEffect, useState } from "react";
import { IHandoffComponentNode, ISelection } from "../../common/types";
import { figmaMessages } from "../../common/messages/bus";
import { getHandoffComponentsFromMain, selectionChanged } from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";

interface IPluginContextProps {
  components: IHandoffComponentNode[];
  selection?: ISelection[];
}

interface IPluginContextProviderProps {
  children: JSX.Element | JSX.Element[];
}

export const PluginContext = createContext<IPluginContextProps | undefined>(undefined);

export const PluginContextProvider: React.FunctionComponent<IPluginContextProviderProps> = ({ children }) => {
  const [contextValue, setContextValue] = useState<IPluginContextProps>({
    components: [],
    selection: []
  });

  // Initialize with components from main
  useEffect(() => {
    const getComponents = async () => {
      try {
        const components = await FigmaRpc.call(getHandoffComponentsFromMain);
        setContextValue((prevContextValue) => ({
          ...prevContextValue,
          components
        }));
      } catch (error) {
        console.error("Failed to get components from main", error);
      }
    };

    getComponents();
  }, []);

  figmaMessages.subscribe(selectionChanged, ({ components, selection }) => {
    setContextValue((prevContextValue) => ({
      ...prevContextValue,
      components,
      selection
    }));
  });

  useEffect(() => {
    console.log('Selection changed:', contextValue.selection);
  }, [contextValue.selection]);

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