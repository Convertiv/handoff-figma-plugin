import React from 'react';
import { Tabs } from '@radix-ui/themes';
import useRpcCall from '../hooks/useRpcCall';
import { getVariableCollectionsFromMain } from '../../common/messages/definitions';
import { VariableCollection } from './variable-collection';
import { UiVariableCollection } from '../../common/types';

export const FoundationsView: React.FunctionComponent = () => {
  const variableCollections = useRpcCall(getVariableCollectionsFromMain, null, []);

  if (!variableCollections) {
    return <p>Loading...</p>;
  }

  console.log(variableCollections);

  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue={variableCollections[0]?.id}>
      <Tabs.List className="side-nav">
        <div className="side-nav__wrapper">
          { variableCollections.map((collection: any) => (
            <Tabs.Trigger key={collection.id} value={collection.id}>{collection.name}</Tabs.Trigger>
          ))}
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
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;