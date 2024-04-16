import React, { ElementRef, forwardRef, useEffect, useRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { ReactComponent as TitleCaseIcon } from '../../assets/icons/title-case.svg';
import { ReactComponent as LayersStackIcon } from '../../assets/icons/layers-stack.svg';
import { IComponentPart } from "../../../common/types";
import { TextField } from "@radix-ui/themes";
import classNames from "classnames";

export interface IRenamePartItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
  index: number;
  renamePartHandler: (part: IComponentPart, index: number) => void;
  stopRenamingPartHandler: () => void;
};

export const RenamePartItem: React.FunctionComponent<IRenamePartItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IRenamePartItemProps
>(({ part, renamePartHandler, stopRenamingPartHandler, index }, forwardedRef) => {

  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fieldRef.current) {
      fieldRef.current.focus();
      fieldRef.current.select();
    }
  }, []);

  return (
    <Accordion.Item className={classNames([
      "AccordionItem",
      "RenamePartItem",
    ])} value="newpart" ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            <a href="#" onClick={(event) => {
              event.preventDefault();
              stopRenamingPartHandler();
            }}>Cancel</a>
            <TitleCaseIcon />
            <TextField.Root
              ref={fieldRef}
              className="AddPartNameInput"
              placeholder="Type part name..."
              defaultValue={part.name}
              onBlur={(event) => {
                event.preventDefault();
                stopRenamingPartHandler();
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  fieldRef.current?.blur();
                  renamePartHandler({
                    ...part,
                    name: fieldRef.current?.value ?? 'New Part',
                  }, index);
                }
                if (event.key === 'Escape') {
                  event.preventDefault();
                  fieldRef.current?.blur();
                  stopRenamingPartHandler();
                }
              }}
            />
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
    </Accordion.Item>
  );
});

export default RenamePartItem;