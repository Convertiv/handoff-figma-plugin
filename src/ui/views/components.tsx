import React, { useEffect } from 'react';
import { Tabs } from '@radix-ui/themes';
import ComponentView from './component';
import { usePluginContext } from '../contexts/plugin-context';
import { getComponentName } from '../utils';
import AddComponentView from './add-component';
import { IHandoffComponentNode } from '../../common/types';
import figmaMessages from '../../common/messages/bus';
import { changeSelection } from '../../common/messages/definitions';
import { ReactComponent as LogoIcon } from '../assets/icons/logo.svg';

export interface ComponentsViewProps {
  navigateToComponentId?: string | null;
  onNavigateConsumed?: () => void;
}

export const ComponentsView: React.FunctionComponent<ComponentsViewProps> = ({
  navigateToComponentId,
  onNavigateConsumed,
}) => {
  const [addingComponent, setAddingComponent] = React.useState(false);
  const [tabValue, setTabValue] = React.useState('');
  const [forceSubTab, setForceSubTab] = React.useState<string | null>(null);
  const { components, selection, hasLoaded, userPluginSettings } = usePluginContext();

  useEffect(() => {
    if (navigateToComponentId && components.length > 0) {
      const target = components.find(c => c.id === navigateToComponentId);
      if (target) {
        setTabValue(target.id);
        setAddingComponent(false);
        setForceSubTab('properties');
        figmaMessages.publish(changeSelection({ nodeId: target.id }));
      }
      onNavigateConsumed?.();
    }
  }, [navigateToComponentId, components, onNavigateConsumed]);

  useEffect(() => {
    if (!hasLoaded) return;

    if (components.length > 0 && !addingComponent) {
      setTabValue((prev) => {
        if (prev === '') {
          const componentId = components[0].id;
          if (userPluginSettings?.autoselectComponent) {
            figmaMessages.publish(changeSelection({ nodeId: componentId }));
          }
          return componentId;
        }
        return prev;
      });
    } else {
      setAddingComponent(true);
    }
  }, [components, hasLoaded, addingComponent, userPluginSettings]);

  // Switch view to add component
  const addComponentViewHandler = (state?: boolean) => {
    if (state !== undefined) {
      setAddingComponent(state);
    }else{
      setAddingComponent((prev) => !prev);
    }
  };

  useEffect(() => {
    if (!hasLoaded) return;
    if (selection?.length > 0 && userPluginSettings.autoselectComponent) {
      const componentIds = components.map((component) => component.id);
      if (componentIds.includes(selection[0].componentSetId)) {
        setTabValue(components.find((component) => component.id === selection[0].componentSetId).id);
      }
    }
    
  }, [selection]);

  if (!hasLoaded) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '140px', alignItems: 'center'}}>
        <LogoIcon/>
        <h5 style={{ fontFamily: 'DM Mono', color: '#757575', fontSize: '12px'}}>Loading components...</h5>
      </div>
    );
  }

  const componentClickHandler = (component: IHandoffComponentNode) => {
    setTabValue(component.id);
    if (userPluginSettings.autoselectComponent) {
      figmaMessages.publish(changeSelection({ nodeId: component.id }));
    }
    setAddingComponent(false);
  };
  
  const addComponentClickHandler = () => {
    addComponentViewHandler();
    setTabValue('');
    addComponentViewHandler(true);
  };


  return (
    <Tabs.Root orientation="vertical" className="main-content" value={tabValue} >
      <Tabs.List className="side-nav" >
        <div className="side-nav__wrapper">
          {components.map((component) => (
            <Tabs.Trigger
              value={component.id}
              key={component.id}
              onClick={(event) => {
                event.preventDefault();
                componentClickHandler(component);
              }}
            >
              {getComponentName(component)}
            </Tabs.Trigger>
          ))}
        </div>
        <div className="side-nav__bottom">
          <p>All components inside the current Figma project.</p>
          <a href="#" onClick={(event) => {
            event.preventDefault();
            addComponentClickHandler();
          }}>Add Component</a>
        </div>
      </Tabs.List>
      {addingComponent && (
        <div>
          <AddComponentView />
        </div>
      )}
      {!addingComponent && (
        <div>
          {components.map((component) => (
            <Tabs.Content value={component.id} key={component.id}>
              <ComponentView
                component={component}
                forceSubTab={tabValue === component.id ? forceSubTab : null}
                onSubTabConsumed={() => setForceSubTab(null)}
              />
            </Tabs.Content>
          ))}
        </div>
      )}
    </Tabs.Root>      
  );
};

export default ComponentsView;