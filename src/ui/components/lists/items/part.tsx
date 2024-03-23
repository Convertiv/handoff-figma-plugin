import React, { ElementRef, forwardRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { IComponentPart } from "../../../../common/types";
import { Exportables } from "../../../../common/types";
import { slugify } from "../../../utils";

export interface IPartListItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
};

// Convert to proper case
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.substring(1).toLowerCase();

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part }, forwardedRef) => {
  return (
    <Accordion.Item className="AccordionItem" value={slugify(part.name)} ref={forwardedRef}>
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
              Exportables.map((exportable, index) => (
                <div className="checkbox-wrapper" key={index}>
                  <Checkbox.Root
                    className="CheckboxRoot"
                    defaultChecked={definition.export.includes(exportable)}
                    value={exportable}
                    id={`${slugify(part.name)}-${exportable}-${index}`}
                  >
                    <Checkbox.Indicator className="CheckboxIndicator">
                      <CheckIcon />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <label className="Label" htmlFor={`${slugify(part.name)}-${exportable}-${index}`}>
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