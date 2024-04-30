import React from "react";
import * as Separator from '@radix-ui/react-separator';
import { getColorsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import { ColorsList } from "../components/lists/colors";
import * as Accordion from '@radix-ui/react-accordion';
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';

export const ColorsView: React.FunctionComponent = () => {
  const groupedColors = useRpcCall(getColorsFromMain, null, []);
  return (
    <div>
      <h2>Colors</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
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
            >
              {Object.keys(groupedColors).map((colorGroup, index) => (
                <Accordion.Item key={index} value={colorGroup}>
                  <Accordion.Header>
                    <Accordion.Trigger>{colorGroup}</Accordion.Trigger>
                    <span>{groupedColors[colorGroup].length}</span>
                  </Accordion.Header>
                  <Accordion.Content>
                    <ColorsList key={colorGroup} colors={groupedColors[colorGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
        </Tabs.Content>
        <Tabs.Content value="tokens">
          <FoundationsTokenPreviewView type="colors" />
        </Tabs.Content>
      </Tabs.Root>


      <span className="content-glow"></span>
    </div>
  );
};