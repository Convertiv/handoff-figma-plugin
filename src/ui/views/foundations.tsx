import React from 'react';
import { Tabs } from '@radix-ui/themes';
import { ColorsView } from './colors';
import { EffectsView } from './effects';
import { TypographiesView } from './typographies';

export const FoundationsView: React.FunctionComponent = () => {
  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue="colors">
      <Tabs.List className="side-nav">
        <div className="side-nav__wrapper">
          <Tabs.Trigger value="colors">Colors</Tabs.Trigger>
          <Tabs.Trigger value="effects">Effects</Tabs.Trigger>
          <Tabs.Trigger value="typography">Typography</Tabs.Trigger>
        </div>
        <div className="side-nav__bottom">
          <p>All styles defined inside the current Figma project.</p>
        </div>
      </Tabs.List>
      <div>
        <Tabs.Content value="colors">
          <ColorsView />
        </Tabs.Content>
        <Tabs.Content value="effects">
          <EffectsView />
        </Tabs.Content>
        <Tabs.Content value="typography">
          <TypographiesView />
        </Tabs.Content>
        <Tabs.Content value="buttons">Buttons content</Tabs.Content>
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;