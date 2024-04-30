import React from "react";
import { getTypographyFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { TypographiesList } from "../components/lists/typographies";
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ChevronDownIcon } from '@radix-ui/react-icons';

export const TypographiesView: React.FunctionComponent = () => {
  const groupedTypographies = useRpcCall(getTypographyFromMain, null, []);
  return (
    <div>
      <h2>Typography</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedTypographies && (
            <Accordion.Root
              type='multiple'
              defaultValue={Object.keys(groupedTypographies)}
              className="AccordionRoot minimal"
            >
              {Object.keys(groupedTypographies).map((typohraphyGroup, index) => (
                <Accordion.Item key={index} value={typohraphyGroup}>
                  <Accordion.Header className="AccordionHeader">
                    <Accordion.Trigger className="AccordionTrigger">
                      <div>
                        <ChevronDownIcon className="AccordionChevron" aria-hidden />
                        {typohraphyGroup}
                        <span>{groupedTypographies[typohraphyGroup].length}</span>
                      </div>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="AccordionContent">
                    <TypographiesList key={typohraphyGroup} typographies={groupedTypographies[typohraphyGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
        </Tabs.Content>
        <Tabs.Content value="tokens" className="code-preview-wrapper">
          <FoundationsTokenPreviewView type="typography" />
        </Tabs.Content>
      </Tabs.Root>

      <span className="content-glow"></span>
    </div>
  );
};