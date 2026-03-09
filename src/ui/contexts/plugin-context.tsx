import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { HandoffProjectGrant, IHandoffComponentNode, ISelection, IUserPluginSettings } from "../../common/types";
import {
  componentsChanged,
  getHandoffComponentsFromMain,
  getSelectionFromMain,
  getUserPluginSettingsFromMain,
  selectionChanged,
  settingsChanged,
  getFileProjectIdFromMain,
  setFileProjectIdFromMain,
} from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";
import useMessageHandler from "../hooks/useMessageHandler";
import { setDebug } from "../../common/utilities";

const debug = setDebug('ui');

export interface ActiveProject {
  projectId: string;
  grant: HandoffProjectGrant;
}

interface IPluginContextProps {
  components: IHandoffComponentNode[];
  selection: ISelection[];
  hasLoaded: boolean;
  isDirty: boolean;
  userPluginSettings: IUserPluginSettings;
  activeProject: ActiveProject | null;
  setActiveProjectId: (projectId: string) => Promise<void>;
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
  const [fileProjectId, setFileProjectId] = useState<string | null>(null);

  const getUserSettings = useCallback(async () => {
    try {
      const settings = await FigmaRpc.call(getUserPluginSettingsFromMain);
      setUserPluginSettings(settings);
      setSettingsIsDirty(false);
    } catch (error) {
      debug.error("Failed to get user settings from main", error);
    }
  }, []);

  const getComponents = useCallback(async () => {
    try {
      const components = await FigmaRpc.call(getHandoffComponentsFromMain);
      setComponents(components.reverse());
      setIsDirty(false);
    } catch (error) {
      debug.error("Failed to get components from main", error);
    }
  }, []);

  const getSelection = useCallback(async () => {
    try {
      const selection = await FigmaRpc.call(getSelectionFromMain);
      setSelection(selection);
    } catch (error) {
      debug.error("Failed to get selection from main", error);
    }
  }, []);

  const loadFileProjectId = useCallback(async () => {
    try {
      const { projectId } = await FigmaRpc.call(getFileProjectIdFromMain);
      setFileProjectId(projectId);
    } catch (error) {
      debug.error("Failed to get file project ID", error);
    }
  }, []);

  // On mount
  useEffect(() => {
    Promise.all([
      getSelection(),
      getUserSettings(),
      getComponents(),
      loadFileProjectId(),
    ]).then(() => {
      setHasLoaded(true);
    }).catch((error) => {
      debug.error("Failed to initialize plugin context", error);
    });
  }, []);

  // Load user settings
  useEffect(() => {
    if (hasLoaded && settingsIsDirty) {
      getUserSettings();
    }
  }, [settingsIsDirty, getUserSettings]);

  // Initialize with components from main and update when "dirty" 
  useEffect(() => {
    if (hasLoaded && isDirty) {
      getComponents();
    }
  }, [isDirty, getComponents]);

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

  const setActiveProjectId = useCallback(async (projectId: string) => {
    try {
      await FigmaRpc.call(setFileProjectIdFromMain, { projectId });
      setFileProjectId(projectId);
    } catch (error) {
      debug.error("Failed to set file project ID", error);
    }
  }, []);

  const activeProject = useMemo((): ActiveProject | null => {
    const projects = userPluginSettings?.handoffConnectedProjects;
    if (!projects) return null;

    if (fileProjectId && projects[fileProjectId]) {
      return { projectId: fileProjectId, grant: projects[fileProjectId] };
    }

    // If the file has no project set but there's exactly one connected project,
    // use it as a convenience default (don't persist automatically)
    const entries = Object.entries(projects);
    if (entries.length === 1) {
      const [pid, grant] = entries[0];
      return { projectId: pid, grant };
    }

    return null;
  }, [fileProjectId, userPluginSettings]);

  const contextValue: IPluginContextProps = {
    components,
    selection,
    hasLoaded,
    isDirty,
    userPluginSettings,
    activeProject,
    setActiveProjectId,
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
