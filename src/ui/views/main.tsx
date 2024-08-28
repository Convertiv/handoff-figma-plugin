import React from "react";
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
import { Theme, Tabs, Box, Tooltip } from '@radix-ui/themes';
import SettingsView from './settings';
import HelpView from './help';
import FoundationsView from './foundations';
import ComponentsView from './components';
import VariablesView from './variables';
import { usePluginContext } from "../contexts/plugin-context";
import StartupView from "./startup";

const MainView: React.FunctionComponent = () => {
  const { hasLoaded } = usePluginContext();

  if (!hasLoaded) {
    return (
      <StartupView />
    );
  }

  return (
    <Theme>
      <Tabs.Root defaultValue="components" className="main-wrapper">
        <Tabs.List className="main-nav">
          <div>
            <Tooltip content="Components" side="right" delayDuration={900}>
              <span>
                <Tabs.Trigger value="components"><CubeIcon /><CubeFilledIcon className="icon-active" /></Tabs.Trigger>
              </span>
            </Tooltip>
            <Tooltip content="Foundations" side="right" delayDuration={900} sideOffset={5}>
              <span>
                <Tabs.Trigger value="foundations"><GridIcon /><GridFilledIcon className="icon-active" /></Tabs.Trigger>
              </span>
            </Tooltip>
            <Tooltip content={
              <div>
                Variables
                <strong className="keyboard">V</strong>
              </div>
            } side="right" delayDuration={900}>
              <span>
                <Tabs.Trigger value="variables"><VariablesIcon /><VariablesFilledIcon className="icon-active" /></Tabs.Trigger>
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
            <ComponentsView />
          </Tabs.Content>
          <Tabs.Content value="foundations">
            <FoundationsView />
          </Tabs.Content>
          <Tabs.Content value="variables">
            <VariablesView />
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