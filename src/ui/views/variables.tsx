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
          <Tabs.Trigger value="colors">Collection</Tabs.Trigger>
          <Tabs.Trigger value="effects">Collection</Tabs.Trigger>
          <Tabs.Trigger value="typography">Collection</Tabs.Trigger>
        </div>
        <div className="side-nav__bottom">
          <p>Variables collections defined inside the current Figma project.</p>
        </div>
      </Tabs.List>
      <div>
        <Tabs.Content value="colors">
          <p>Collection Name</p>      
          <table className="variables-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Light</th>
                <th>Dark</th>
              </tr>
            </thead>
            <tbody>
                <tr>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                </tr>
                <tr>
                  <td>1</td>
                  <td>2</td>
                  <td>3</td>
                </tr>
            </tbody>
          </table>
        </Tabs.Content>
        <Tabs.Content value="effects">
          <p>Collection variables</p>
        </Tabs.Content>
        <Tabs.Content value="typography">
          <p>Collection variables</p>
        </Tabs.Content>
        <Tabs.Content value="buttons">Buttons content</Tabs.Content>
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;