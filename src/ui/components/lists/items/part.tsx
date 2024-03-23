import React, { ElementRef, forwardRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { IComponentPart } from "../../../../common/types";
import { Exportables } from "../../../../common/types";

export type IPartListItemProps = {
  part: IComponentPart;
};

// Convert to proper case
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.substring(1).toLowerCase();

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part }, forwardedRef) => {
  console.log(part.definitions);



  // const isChecked = (exportable) => {
  //   return part.definitions;
  // }
  return (
    <Accordion.Item className="AccordionItem" value="item-1" ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {part.name}
          </div>
          <span className="mono">Styles: {Exportables.length}</span>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        <div className="AccordionContentText">
          <div className="checkbox-grid">
            {part.definitions.map((definition) => (
              Exportables.map((exportable) => (
                <div className="checkbox-wrapper">
                <Checkbox.Root
                  className="CheckboxRoot"
                  defaultChecked={definition.export.includes(exportable)}
                  id={`${exportable}`}
                >
                  <Checkbox.Indicator className="CheckboxIndicator">
                    <CheckIcon />
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <label className="Label" htmlFor={`${exportable}`}>
                  {capitalize(exportable)}
                </label>
              </div>
              ))
            ))}
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
});

export default PartListItem;