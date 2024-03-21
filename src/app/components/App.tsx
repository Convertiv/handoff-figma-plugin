import '@radix-ui/themes/styles.css';

import React from 'react';
// import logo from '../assets/logo.svg';
import circleQuestionmarkIcon from '../assets/icons/circle-questionmark.svg';
import circleQuestionmarkFilledIcon from '../assets/icons/circle-questionmark-filled.svg';
import cubeIcon from '../assets/icons/cube.svg';
import cubeFilledIcon from '../assets/icons/cube-filled.svg';
import gridIcon from '../assets/icons/grid.svg';
import gridFilledIcon from '../assets/icons/grid-filled.svg';
import settingsSliderIcon from '../assets/icons/settings-slider.svg';
import { Theme, Tabs, Box } from '@radix-ui/themes';
import SettingsView from '../views/settings';
import HelpView from '../views/help';
import FoundationsView from '../views/foundations';
import ComponentsView from '../views/components';

import '../styles/ui.scss';

const App: React.FunctionComponent = () => {
  // const textbox = React.useRef<HTMLInputElement>(undefined);

  // const countRef = React.useCallback((element: HTMLInputElement) => {
  //   if (element) element.value = '5';
  //   textbox.current = element;
  // }, []);

  // const onCreate = () => {
  //   const count = parseInt(textbox.current.value, 10);
  //   parent.postMessage({ pluginMessage: { type: 'create-rectangles', count } }, '*');
  // };

  // const onCancel = () => {
  //   parent.postMessage({ pluginMessage: { type: 'cancel' } }, '*');
  // };

  React.useEffect(() => {
    // This is how we read messages sent from the plugin controller
    window.onmessage = (event) => {
      const { type, message } = event.data.pluginMessage;
      if (type === 'create-rectangles') {
        console.log(`Figma Says: ${message}`);
      }
    };
  }, []);

  return (
    <Theme>
      <Tabs.Root defaultValue="components" className="main-wrapper">
        <Tabs.List className="main-nav">
          <div>
            <Tabs.Trigger value="components"><img src={cubeIcon} /><img className="icon-active" src={cubeFilledIcon} />Components</Tabs.Trigger>
            <Tabs.Trigger value="foundations"><img src={gridIcon} /><img className="icon-active" src={gridFilledIcon} />Foundations</Tabs.Trigger>
          </div>
          <div>
						<Tabs.Trigger value="help"><img src={circleQuestionmarkIcon} /><img className="icon-active" src={circleQuestionmarkFilledIcon} />Help</Tabs.Trigger>
						<Tabs.Trigger value="settings"><img src={settingsSliderIcon} />Settings</Tabs.Trigger>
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
    // <div>
    //   <img src={logo} />
    //   <h2>Rectangle Creator</h2>
    //   <p>
    //     Count: <input ref={countRef} />
    //   </p>
    //   <button id="create" onClick={onCreate}>
    //     Create
    //   </button>
    //   <button onClick={onCancel}>Cancel</button>
    // </div>
  );
};

export default App;
