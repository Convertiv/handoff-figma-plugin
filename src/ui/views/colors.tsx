import React from "react";
import { getColorsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import { ColorsList } from "../components/lists/colors";
import * as Accordion from '@radix-ui/react-accordion';
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ChevronDownIcon } from '@radix-ui/react-icons';

export const ColorsView: React.FunctionComponent = () => {
  const groupedColors = useRpcCall(getColorsFromMain, null, []);
  return (
    <>
      <h2>Colors</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedColors && (
            <Accordion.Root
              type='multiple'
              defaultValue={Object.keys(groupedColors)}
              className="AccordionRoot minimal"
            >
              {Object.keys(groupedColors).map((colorGroup, index) => (
                <Accordion.Item key={index} value={colorGroup} className="AccordionItem">
                  <Accordion.Header className="AccordionHeader">
                    <Accordion.Trigger className="AccordionTrigger">
                      <div>
                        <ChevronDownIcon className="AccordionChevron" aria-hidden />
                        {colorGroup}
                        <span className="mono">{groupedColors[colorGroup].length}</span>
                      </div>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="AccordionContent">
                    <ColorsList key={colorGroup} colors={groupedColors[colorGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
        </Tabs.Content>
        <Tabs.Content value="tokens" className="code-preview-wrapper">
          <FoundationsTokenPreviewView type="colors" />
        </Tabs.Content>
      </Tabs.Root>


      <span className="content-glow"></span>
    </>
  );
};