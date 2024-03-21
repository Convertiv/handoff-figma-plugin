import React, { forwardRef } from 'react';
import { Tabs } from '@radix-ui/themes';
import ComponentView from './component';


export interface ComponentsViewProps {
}

export const ComponentsView: React.FunctionComponent = forwardRef<HTMLDivElement, ComponentsViewProps>(() => {

    return (
      <Tabs.Root orientation="vertical" className="main-content" defaultValue="alerts">
        <Tabs.List className="side-nav">
          <Tabs.Trigger value="alerts">Alerts</Tabs.Trigger>
          <Tabs.Trigger value="badges">Badges</Tabs.Trigger>
          <Tabs.Trigger value="buttons">Buttons</Tabs.Trigger>
          <Tabs.Trigger value="checkbox">Checkbox</Tabs.Trigger>
          <Tabs.Trigger value="modal">Modal</Tabs.Trigger>
          <Tabs.Trigger value="input-fields">Input Field</Tabs.Trigger>
          <Tabs.Trigger value="select">Select</Tabs.Trigger>
          <div className="side-nav__bottom">
            <p>All components inside the current Figma project.</p>
            <a href="#">Add Component</a>
          </div>
        </Tabs.List>
        <div>
          <Tabs.Content value="alerts">
            <ComponentView />
          </Tabs.Content>
        </div>
      </Tabs.Root>      
    );
});

export default ComponentsView;