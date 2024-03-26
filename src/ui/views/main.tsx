import React from "react";
import { ReactComponent as CircleQuestionmarkIcon } from '../assets/icons/circle-questionmark.svg';
import { ReactComponent as CircleQuestionmarkFilledIcon } from '../assets/icons/circle-questionmark-filled.svg';
import { ReactComponent as CubeIcon } from '../assets/icons/cube.svg';
import { ReactComponent as CubeFilledIcon } from '../assets/icons/cube-filled.svg';
import { ReactComponent as GridIcon } from '../assets/icons/grid.svg';
import { ReactComponent as GridFilledIcon } from '../assets/icons/grid-filled.svg';
import { ReactComponent as SettingsSliderIcon } from '../assets/icons/settings-slider.svg';
import { Theme, Tabs, Box } from '@radix-ui/themes';
import SettingsView from './settings';
import HelpView from './help';
import FoundationsView from './foundations';
import ComponentsView from './components';
import { usePluginContext } from "../contexts/plugin-context";

const MainView: React.FunctionComponent = () => {
  const { components } = usePluginContext();

  return (
    <Theme>
      <Tabs.Root defaultValue="components" className="main-wrapper">
        <Tabs.List className="main-nav">
          <div>
            <Tabs.Trigger value="components"><CubeIcon /><CubeFilledIcon className="icon-active" />Components <span>{components.length}</span></Tabs.Trigger>
            <Tabs.Trigger value="foundations"><GridIcon /><GridFilledIcon className="icon-active" />Foundations</Tabs.Trigger>
          </div>
          <div>
            <Tabs.Trigger value="help"><CircleQuestionmarkIcon /><CircleQuestionmarkFilledIcon className="icon-active" />Help</Tabs.Trigger>
            <Tabs.Trigger value="settings"><SettingsSliderIcon />Settings</Tabs.Trigger>
          </div>
        </Tabs.List>

        <Box>
          <Tabs.Content value="components">
            <ComponentsView />
          </Tabs.Content>
          <Tabs.Content value="foundations">
            <FoundationsView />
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