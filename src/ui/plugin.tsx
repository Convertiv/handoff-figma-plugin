import '@radix-ui/themes/styles.css';
import './styles/ui.scss';

import React from 'react';
import { PluginContextProvider } from './contexts/plugin-context';
import MainView from './views/main';


const Plugin: React.FunctionComponent = () => {

  return (
    <PluginContextProvider>
      <MainView />
    </PluginContextProvider>
  );
};

export default Plugin;
