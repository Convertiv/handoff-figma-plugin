import React from 'react';
import { Text } from '@radix-ui/themes';
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';

export const HelpView: React.FunctionComponent = () => {
  return (
    <>
      <Text size="2">Handoff Help</Text>
      <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
        <Accordion.Item className="AccordionItem" value="item-1">
          <Accordion.Header className="AccordionHeader">
            <Accordion.Trigger className="AccordionTrigger">
              <div>
                <ChevronDownIcon className="AccordionChevron" aria-hidden />
                Is it accessible?
              </div>
              <span className="mono">Styles: 12</span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="AccordionContent">
            <div className="AccordionContentText">
              Yes. It adheres to the WAI-ARIA design pattern.
            </div>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </>
  );
};

export default HelpView;