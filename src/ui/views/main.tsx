import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ReactComponent as CircleQuestionmarkIcon } from '../assets/icons/circle-questionmark.svg';
import { ReactComponent as CircleQuestionmarkFilledIcon } from '../assets/icons/circle-questionmark-filled.svg';
import { ReactComponent as CubeIcon } from '../assets/icons/cube.svg';
import { ReactComponent as CubeFilledIcon } from '../assets/icons/cube-filled.svg';
import { ReactComponent as GridIcon } from '../assets/icons/grid.svg';
import { ReactComponent as GridFilledIcon } from '../assets/icons/grid-filled.svg';
import { ReactComponent as VariablesIcon } from '../assets/icons/variables.svg';
import { ReactComponent as VariablesFilledIcon } from '../assets/icons/variables-filled.svg';
import { ReactComponent as SettingsGearIcon } from '../assets/icons/settings-gear.svg';
import { ReactComponent as SettingsGearFilledIcon } from '../assets/icons/settings-gear-filled.svg';
import { ReactComponent as LayersStackIcon } from '../assets/icons/layers-stack.svg';
import { Theme, Tabs, Box, Tooltip } from '@radix-ui/themes';
import SettingsView from './settings';
import HelpView from './help';
import FoundationsView from './foundations';
import ComponentsView from './components';
import VariablesView from './variables';
import PagesView from './pages';
import ProjectConnectView from './project-connect';
import { usePluginContext } from "../contexts/plugin-context";
import StartupView from "./startup";
import figmaMessages from "../../common/messages/bus";
import { navigateToComponentProperties } from "../../common/messages/definitions";

// ─── Platform Status Bar ─────────────────────────────────────────────────────

interface PlatformStatusBarProps {
  onConnect: () => void;
}

const PlatformStatusBar: React.FunctionComponent<PlatformStatusBarProps> = ({ onConnect }) => {
  const { userPluginSettings, activeProject, setActiveProjectId } = usePluginContext();
  const connectedProjects = useMemo(
    () => Object.entries(userPluginSettings?.handoffConnectedProjects ?? {}),
    [userPluginSettings]
  );
  const hasAnyProject = connectedProjects.length > 0;

  if (!hasAnyProject) {
    return (
      <div className="platform-status-bar">
        <button className="platform-status-bar__connect-btn" onClick={onConnect}>
          Connect to Platform
        </button>
      </div>
    );
  }

  if (!activeProject && connectedProjects.length > 1) {
    return (
      <div className="platform-status-bar">
        <select
          className="platform-status-bar__project-select"
          value=""
          onChange={(e) => {
            if (e.target.value) setActiveProjectId(e.target.value);
          }}
        >
          <option value="">— Select project for this file —</option>
          {connectedProjects.map(([pid, grant]) => (
            <option key={pid} value={pid}>{grant.projectName}</option>
          ))}
        </select>
        <button
          className="platform-status-bar__connect-btn"
          onClick={onConnect}
          style={{ marginLeft: '6px', flexShrink: 0 }}
        >
          +
        </button>
      </div>
    );
  }

  const grant = activeProject?.grant ?? connectedProjects[0][1];
  const projectId = activeProject?.projectId ?? connectedProjects[0][0];

  return (
    <div className="platform-status-bar platform-status-bar--connected">
      <span className="platform-status-bar__dot" />
      {connectedProjects.length > 1 ? (
        <select
          className="platform-status-bar__project-select"
          value={projectId}
          onChange={(e) => {
            if (e.target.value) setActiveProjectId(e.target.value);
          }}
        >
          {connectedProjects.map(([pid, g]) => (
            <option key={pid} value={pid}>{g.projectName}</option>
          ))}
        </select>
      ) : (
        <span className="platform-status-bar__label">{grant.projectName}</span>
      )}
      {grant.siteUrl && (
        <a
          href={grant.siteUrl}
          target="_blank"
          rel="noreferrer"
          className="platform-status-bar__site-link"
          title="Open Handoff site"
        >
          View Site
        </a>
      )}
      <button
        className="platform-status-bar__connect-btn"
        onClick={onConnect}
        style={{ marginLeft: '6px', flexShrink: 0 }}
      >
        +
      </button>
    </div>
  );
};

const MainView: React.FunctionComponent = () => {
  const { hasLoaded } = usePluginContext();
  const [activeTab, setActiveTab] = useState("components");
  const [pendingComponentNavId, setPendingComponentNavId] = useState<string | null>(null);
  const [showConnectProject, setShowConnectProject] = useState(false);

  useEffect(() => {
    const handler = ({ componentSetId }: { componentSetId: string }) => {
      setPendingComponentNavId(componentSetId);
      setActiveTab("components");
    };
    figmaMessages.subscribe(navigateToComponentProperties, handler);
    return () => {
      const msgType = navigateToComponentProperties({} as any).type;
      figmaMessages.unsubscribe(msgType, handler);
    };
  }, []);

  const handleComponentNavConsumed = useCallback(() => {
    setPendingComponentNavId(null);
  }, []);

  if (!hasLoaded) {
    return (
      <StartupView />
    );
  }

  return (
    <Theme>
      {showConnectProject && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fff',
            zIndex: 1000,
            overflow: 'auto',
          }}
        >
          <ProjectConnectView
            onDone={() => setShowConnectProject(false)}
            onCancel={() => setShowConnectProject(false)}
          />
        </div>
      )}
      <div className="plugin-shell">
        <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="main-wrapper">
          <Tabs.List className="main-nav">
            <div>
              <Tooltip content="Components" side="right" delayDuration={900}>
                <span>
                  <Tabs.Trigger value="components"><CubeIcon /><CubeFilledIcon className="icon-active" /></Tabs.Trigger>
                </span>
              </Tooltip>
              <Tooltip content="Styles" side="right" delayDuration={900} sideOffset={5}>
                <span>
                  <Tabs.Trigger value="foundations"><GridIcon /><GridFilledIcon className="icon-active" /></Tabs.Trigger>
                </span>
              </Tooltip>
              <Tooltip content="Variables" side="right" delayDuration={900} sideOffset={5}>
                <span>
                  <Tabs.Trigger value="variables"><VariablesIcon /><VariablesFilledIcon className="icon-active" /></Tabs.Trigger>
                </span>
              </Tooltip>
              <Tooltip content="Patterns" side="right" delayDuration={900} sideOffset={5}>
                <span>
                  <Tabs.Trigger value="pages"><LayersStackIcon /><LayersStackIcon className="icon-active" /></Tabs.Trigger>
                </span>
              </Tooltip>
            </div>
            <div>
              <Tabs.Trigger value="help"><CircleQuestionmarkIcon /><CircleQuestionmarkFilledIcon className="icon-active" /></Tabs.Trigger>
              <Tabs.Trigger value="settings"><SettingsGearIcon /><SettingsGearFilledIcon className="icon-active" /></Tabs.Trigger>
            </div>
          </Tabs.List>

          <Box>
            <Tabs.Content value="components">
              <ComponentsView
                navigateToComponentId={pendingComponentNavId}
                onNavigateConsumed={handleComponentNavConsumed}
              />
            </Tabs.Content>
            <Tabs.Content value="foundations">
              <FoundationsView />
            </Tabs.Content>
            <Tabs.Content value="variables">
              <VariablesView />
            </Tabs.Content>
            <Tabs.Content value="pages">
              <PagesView />
            </Tabs.Content>
            <Tabs.Content value="help">
              <HelpView />
            </Tabs.Content>
            <Tabs.Content value="settings">
              <SettingsView onConnectProject={() => setShowConnectProject(true)} />
            </Tabs.Content>
          </Box>
        </Tabs.Root>
        <PlatformStatusBar onConnect={() => setShowConnectProject(true)} />
      </div>
    </Theme>
  );
};

export default MainView;