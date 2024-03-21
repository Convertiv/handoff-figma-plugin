import React from 'react';
import { Tabs } from '@radix-ui/themes';
import * as Separator from '@radix-ui/react-separator';

export const FoundationsView: React.FunctionComponent = () => {
  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue="border-radius">
      <Tabs.List className="side-nav">
        <Tabs.Trigger value="border-radius">Border Radius</Tabs.Trigger>
        <Tabs.Trigger value="colors">Colors</Tabs.Trigger>
        <Tabs.Trigger value="shadows">Shadows</Tabs.Trigger>
        <Tabs.Trigger value="typography">Typography</Tabs.Trigger>
        <div className="side-nav__bottom">
          <p>All styles defined inside the current Figma project.</p>
        </div>
      </Tabs.List>
      <div>
        <Tabs.Content value="border-radius">
          <h2>Border Radius</h2>
          <p>System of colors built out of main brand colors and adjusted for web.</p>
          <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
          <p>TODO:
          <ul>
            <li>Display border categories</li>
            <li>Display border</li>
            <li>Display border CSS variables</li>
          </ul></p>
        </Tabs.Content>
        <Tabs.Content value="colors">
          <h2>Colors</h2>
          <p>System of colors built out of main brand colors and adjusted for web.</p>
          <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
          <p>TODO:
          <ul>
            <li>Display color categories</li>
            <li>Display colors</li>
            <li>Display color CSS variables</li>
          </ul></p>
          <span className="content-glow"></span>
        </Tabs.Content>
        <Tabs.Content value="shadows">
          <h2>Shadows</h2>
          <p>System of colors built out of main brand colors and adjusted for web.</p>
          <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
          <p>TODO:
          <ul>
            <li>Display shadow categories</li>
            <li>Display shadows</li>
            <li>Display shadow CSS variables</li>
          </ul></p>
        </Tabs.Content>
        <Tabs.Content value="typography">
          <h2>Typography</h2>
          <p>Typographic system establishes scale, sizes and weight of text.</p>
          <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
          <p>TODO:
          <ul>
            <li>Display text categories</li>
            <li>Display text values</li>
            <li>Display text CSS variables</li>
          </ul></p>
        </Tabs.Content>
        <Tabs.Content value="buttons">Buttons content</Tabs.Content>
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;