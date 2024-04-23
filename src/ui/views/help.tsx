import React from 'react';
import { Text } from '@radix-ui/themes';
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';

export const HelpView: React.FunctionComponent = () => {
  return (
    <div style={{ padding: '32', maxHeight: '100%', overflow: 'auto'}}>
      <h2 style={{ marginBottom: '16'}}>Handoff Help</h2>
      <div className="option-row">
        <div>
          <h5>Getting Started</h5>
          <p>Set the token naming structure by moving the component parts.</p>
        </div>
        <div>
          <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
            <Accordion.Item className="AccordionItem" value="item-1">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Is it accessible?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-2">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    What is a component part?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-3">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Can using Handoff change something in the Figma file?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
      <div className="option-row">
        <div>
          <h5>Integrating with the CLI</h5>
          <p>Set the token naming structure by moving the component parts.</p>
        </div>
        <div>
          <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
            <Accordion.Item className="AccordionItem" value="item-1">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Is it accessible?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-2">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    What is a component part?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-3">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Can using Handoff change something in the Figma file?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
    </div>
  );
};

export default HelpView;