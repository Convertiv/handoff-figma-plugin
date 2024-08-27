import React from 'react';
import { getColorsFromMain, getEffectsFromMain, getTypographyFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import { Tabs } from '@radix-ui/themes';
import { ColorsView } from './colors';
import { EffectsView } from './effects';
import { TypographiesView } from './typographies';

export const FoundationsView: React.FunctionComponent = () => {
  const groupedColors = useRpcCall(getColorsFromMain, null, []);
  const groupedEffects = useRpcCall(getEffectsFromMain, null, []);
  const groupedTypographies = useRpcCall(getTypographyFromMain, null, []);
  const totalColors = groupedColors ? Object.values(groupedColors).reduce((sum, group) => sum + group.length, 0) : 0;
  const totalEffects = groupedEffects ? Object.values(groupedEffects).reduce((sum, group) => sum + group.length, 0) : 0;
  const totalTypographies = groupedTypographies ? Object.values(groupedTypographies).reduce((sum, group) => sum + group.length, 0) : 0;
  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue="colors">
      <Tabs.List className="side-nav">
        <div className="side-nav__wrapper">
          <Tabs.Trigger value="colors">Colors<span className="count">{totalColors}</span></Tabs.Trigger>
          <Tabs.Trigger value="effects">Effects<span className="count">{totalEffects}</span></Tabs.Trigger>
          <Tabs.Trigger value="typography">Typography<span className="count">{totalTypographies}</span></Tabs.Trigger>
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