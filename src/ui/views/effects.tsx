import React from "react";
import { getEffectsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { EffectsList } from "../components/lists/effects";
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ChevronDownIcon } from '@radix-ui/react-icons';
import EmptyStateGridImg from '../assets/images/grid-background-blank.png';

export const EffectsView: React.FunctionComponent = () => {
  const groupedEffects = useRpcCall(getEffectsFromMain, null, []);
  return (
    <div>
      <h2>Effects</h2>
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedEffects && Object.keys(groupedEffects).length > 0 && (
            <Accordion.Root
              type='multiple'
              defaultValue={Object.keys(groupedEffects)}
              className="AccordionRoot minimal"
            >
              {Object.keys(groupedEffects).map((effectGroup, index) => (
                <Accordion.Item key={index} value={effectGroup} className="AccordionItem">
                  <Accordion.Header className="AccordionHeader">
                  <Accordion.Trigger className="AccordionTrigger">
                    <div>
                      <ChevronDownIcon className="AccordionChevron" aria-hidden />
                      {effectGroup}
                      <span>{groupedEffects[effectGroup].length}</span>
                    </div>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="AccordionContent">
                    <EffectsList key={effectGroup} effects={groupedEffects[effectGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
          {groupedEffects && Object.keys(groupedEffects).length == 0 && (
            <div className="EmptyStateWrapper">
              <img src={EmptyStateGridImg} className="EmptyStateGrid" alt="empty state" />
              <h3>No Effects Found</h3>
              <p>There are no defined effect styles in the current Figma file.</p>
              <span className="EmptyStateShade"></span>
            </div>
          )}
        </Tabs.Content>
        <Tabs.Content value="tokens" className="code-preview-wrapper">
          <FoundationsTokenPreviewView type="effects" />
        </Tabs.Content>
      </Tabs.Root>
      <span className="content-glow"></span>
    </div>
  );
};