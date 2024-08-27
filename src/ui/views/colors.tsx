import React from "react";
import { getColorsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import { ColorsList } from "../components/lists/colors";
import * as Accordion from '@radix-ui/react-accordion';
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ReactComponent as EmptyStateColor } from '../assets/svgs/empty-state-color.svg';
import { ReactComponent as EmptyStateColorGray } from '../assets/svgs/empty-state-gray.svg';
import { ChevronDownIcon } from '@radix-ui/react-icons';
import EmptyStateGridImg from '../assets/images/grid-background-blank.png';

export const ColorsView: React.FunctionComponent = () => {
  const groupedColors = useRpcCall(getColorsFromMain, null, []);
  return (
    <>
      <h2>Colors</h2>
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedColors && Object.keys(groupedColors).length > 0 && (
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
          {groupedColors && Object.keys(groupedColors).length == 0 && (
            <div className="EmptyStateWrapper">
              <EmptyStateColor className="EmptyStateColor" />
              <EmptyStateColorGray className="EmptyStateColorGrayLeft" />
              <EmptyStateColorGray className="EmptyStateColorGrayRight" />
              <img src={EmptyStateGridImg} className="EmptyStateGrid" alt="empty state" />
              <h3>No Colors Found</h3>
              <p>There are no defined color styles in the current Figma file.</p>
              <span className="EmptyStateShade"></span>
            </div>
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