import React, { useEffect } from 'react';
import { Tabs } from '@radix-ui/themes';
import ComponentView from './component';
import { usePluginContext } from '../contexts/plugin-context';


export interface ComponentsViewProps {
}

export const ComponentsView: React.FunctionComponent<ComponentsViewProps> = () => {
  const { components, selection } = usePluginContext();

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');
  };

  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue="alerts">
      <Tabs.List className="side-nav">
        {components.map((component) => (
          <Tabs.Trigger value={slugify(component.name)} key={slugify(component.name)}>{component.name}</Tabs.Trigger>
        ))}
        <div className="side-nav__bottom">
          <p>All components inside the current Figma project.</p>
          <a href="#">Add Component</a>
        </div>
      </Tabs.List>
      <div>
        {components.map((component) => (
        <Tabs.Content value={slugify(component.name)} key={slugify(component.name)}>
          <ComponentView component={component} />
        </Tabs.Content>
        ))}
      </div>
    </Tabs.Root>      
  );
};

export default ComponentsView;