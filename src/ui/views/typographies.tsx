import React from "react";
import { getTypographyFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { TypographiesList } from "../components/lists/typographies";
import { Tabs } from '@radix-ui/themes';
import FoundationsTokenPreviewView from "./foundations-token-preview";
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ReactComponent as EmptyStateTypography } from '../assets/svgs/empty-state-typography.svg';
import { ReactComponent as EmptyStateTypographyWireframe } from '../assets/svgs/empty-state-typography-wireframe.svg';
import { ChevronDownIcon } from '@radix-ui/react-icons';
import EmptyStateGridImg from '../assets/images/grid-background-blank.png';

export const TypographiesView: React.FunctionComponent = () => {
  const groupedTypographies = useRpcCall(getTypographyFromMain, null, []);
  return (
    <div>
      <h2>Typography</h2>
      <Tabs.Root orientation="horizontal" defaultValue="styles" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="styles"><LayersTwoIcon/>Styles</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="styles">
          {groupedTypographies && Object.keys(groupedTypographies).length > 0 && (
            <Accordion.Root
              type='multiple'
              defaultValue={Object.keys(groupedTypographies)}
              className="AccordionRoot minimal"
            >
              {Object.keys(groupedTypographies).map((typographyGroup, index) => (
                <Accordion.Item key={index} value={typographyGroup}>
                  <Accordion.Header className="AccordionHeader">
                    <Accordion.Trigger className="AccordionTrigger">
                      <div>
                        <ChevronDownIcon className="AccordionChevron" aria-hidden />
                        {typographyGroup}
                        <span>{groupedTypographies[typographyGroup].length}</span>
                      </div>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="AccordionContent">
                    <TypographiesList key={typographyGroup} typographies={groupedTypographies[typographyGroup]} />
                  </Accordion.Content>
                </Accordion.Item>
                
              ))}
            </Accordion.Root>
          )}
          {groupedTypographies && Object.keys(groupedTypographies).length == 0 && (
            <div className="EmptyStateWrapper">
              <EmptyStateTypography className="EmptyStateTypography" />
              <EmptyStateTypographyWireframe className="EmptyStateTypographyWireframe" />
              <img src={EmptyStateGridImg} className="EmptyStateGrid" alt="empty state" />
              <h3>No Text Styles Found</h3>
              <p>There are no defined text styles in the current Figma file.</p>
              <span className="EmptyStateShade"></span>
            </div>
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