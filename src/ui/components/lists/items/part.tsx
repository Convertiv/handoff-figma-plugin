import React, { ElementRef, forwardRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { IComponentPart } from "../../../../common/types";

export type IPartListItemProps = {
  part: IComponentPart;
};

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part }, forwardedRef) => {
  return (
    <Accordion.Item className="AccordionItem" value="item-1" ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {part.name}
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