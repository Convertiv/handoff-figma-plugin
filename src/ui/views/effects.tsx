import React from "react";
import * as Separator from '@radix-ui/react-separator';
import { getEffectsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { EffectsList } from "../components/lists/effects";
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';

export const EffectsView: React.FunctionComponent = () => {
  const groupedEffects = useRpcCall(getEffectsFromMain, null, []);
  return (
    <div>
      <h2>Effects</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedEffects && (
            <Accordion.Root
              type='multiple'
              defaultValue={Object.keys(groupedEffects)}
            >
              {Object.keys(groupedEffects).map((effectGroup, index) => (
                <Accordion.Item key={index} value={effectGroup}>
                  <Accordion.Header>
                    <Accordion.Trigger>{effectGroup}</Accordion.Trigger>
                    <span>{groupedEffects[effectGroup].length}</span>
                  </Accordion.Header>
                  <Accordion.Content>
                    <EffectsList key={effectGroup} effects={groupedEffects[effectGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
        </Tabs.Content>
        <Tabs.Content value="tokens">
          <FoundationsTokenPreviewView type="effects" />
        </Tabs.Content>
      </Tabs.Root>
      <span className="content-glow"></span>
    </div>
  );
};