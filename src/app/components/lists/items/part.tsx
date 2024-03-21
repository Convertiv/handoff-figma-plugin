import React, { forwardRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';

export const PartListItem: React.FunctionComponent = forwardRef(() => {
  return (
    <Accordion.Item className="AccordionItem" value="item-1">
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            Label
          </div>
          <span className="mono">Styles: 12</span>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        <div className="AccordionContentText">
          <div className="checkbox-grid">
            <div className="checkbox-wrapper">
              <Checkbox.Root className="CheckboxRoot" defaultChecked id="background">
                <Checkbox.Indicator className="CheckboxIndicator">
                  <CheckIcon />
                </Checkbox.Indicator>
              </Checkbox.Root>
              <label className="Label" htmlFor="background">
                Background
              </label>
            </div>
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
});

export default PartListItem;