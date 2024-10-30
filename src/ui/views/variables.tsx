import React from 'react';
import { Tabs } from '@radix-ui/themes';
import useRpcCall from '../hooks/useRpcCall';
import { getVariableCollectionsFromMain } from '../../common/messages/definitions';
import { VariableCollection } from './variable-collection';
import { UiVariableCollection } from '../../common/types';
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';
import { ReactComponent as VariablesIcon } from '../assets/icons/variables.svg';
import { VariableSettingsView } from './variable-settings';
import { AllVariableCollections } from './all-variable-collections';

export const FoundationsView: React.FunctionComponent = () => {
  const variableCollections = useRpcCall(getVariableCollectionsFromMain, null, []);

  if (!variableCollections) {
    return <p>Loading...</p>;
  }

  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue={variableCollections[0]?.id}>
      <Tabs.List className="side-nav">
        <div className="side-nav__wrapper">
          <Tabs.Trigger value="all"><VariablesIcon />All Variables</Tabs.Trigger>
          { variableCollections.map((collection: any) => (
            <Tabs.Trigger className="rt-TabsTriggerIndent" key={collection.id} value={collection.id}>{collection.name}</Tabs.Trigger>
          ))}
          <Tabs.Trigger value="options"><SettingsSliderThreeIcon style={{ opacity: '0.5' }} />Options</Tabs.Trigger>
        </div>
        <div className="side-nav__bottom">
          <p>Variables collections defined inside the current Figma project.</p>
        </div>
      </Tabs.List>
      <div>
        { variableCollections.map((collection: UiVariableCollection) => (
          <Tabs.Content key={collection.id} value={collection.id}>
            <VariableCollection id={collection.id} />
          </Tabs.Content>
        ))}
        <Tabs.Content value="options">
          <VariableSettingsView />
        </Tabs.Content>
        <Tabs.Content value="all">
          <AllVariableCollections />
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;