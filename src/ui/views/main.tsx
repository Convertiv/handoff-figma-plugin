import React, { useCallback, useEffect, useState } from "react";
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
import { usePluginContext } from "../contexts/plugin-context";
import StartupView from "./startup";
import figmaMessages from "../../common/messages/bus";
import { navigateToComponentProperties } from "../../common/messages/definitions";

const MainView: React.FunctionComponent = () => {
  const { hasLoaded } = usePluginContext();
  const [activeTab, setActiveTab] = useState("components");
  const [pendingComponentNavId, setPendingComponentNavId] = useState<string | null>(null);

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
            <Tooltip content="Pages" side="right" delayDuration={900} sideOffset={5}>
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
            <SettingsView />
          </Tabs.Content>
        </Box>
      </Tabs.Root>
    </Theme>
  );
};

export default MainView;