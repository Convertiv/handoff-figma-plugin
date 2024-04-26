import React, { ElementRef, forwardRef, useEffect, useRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { ReactComponent as TitleCaseIcon } from '../../assets/icons/title-case.svg';
import { ReactComponent as LayersStackIcon } from '../../assets/icons/layers-stack.svg';
import { IComponentPart } from "../../../common/types";
import { TextField } from "@radix-ui/themes";
import classNames from "classnames";
import { usePart } from "../hooks/usePart";
import { motion } from "framer-motion";
import * as Form from '@radix-ui/react-form';

export interface IAddPartItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
  componentId: string;
  addPartHandler: (part: IComponentPart) => void;
  stopAddingPartHandler: () => void;
  partNameValidator: (name: string) => boolean;
};

export const AddPartItem: React.FunctionComponent<IAddPartItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IAddPartItemProps
>(({ part, componentId, addPartHandler, stopAddingPartHandler, partNameValidator }, forwardedRef) => {
  const { isReady, PartIcon } = usePart(part, componentId);
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fieldRef.current) {
      fieldRef.current.focus();
    }
  }, []);

  return (
    <Accordion.Item className={classNames([
      "AccordionItem",
      "AddPartItem",
    ])} value="newpart" ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {isReady && <PartIcon />}
            <TextField.Root
              ref={fieldRef}
              className="AddPartNameInput"
              placeholder="Type part name..."
              style={{ width: 300, border: '0px solid', outline: 'none' }}
              onBlur={(event) => {
                event.preventDefault();
                stopAddingPartHandler();
              }}
              onKeyDown={(event) => {
                fieldRef.current?.setCustomValidity('');
                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (partNameValidator(fieldRef.current?.value ?? '')) {
                    fieldRef.current?.blur();
                    addPartHandler({
                      ...part,
                      name: fieldRef.current?.value ?? 'New Part',
                    });
                  } else {
                    fieldRef.current?.setCustomValidity('Part name must be unique and not empty');
                  }
                }
                if (event.key === 'Escape') {
                  event.preventDefault();
                  fieldRef.current?.blur();
                  stopAddingPartHandler();
                }
              }}
            />
          </div>
          <div>
            <span className="keyboard">return</span>
            <p className="mono" style={{ color: '#C9C9C9' }}>/</p>
            <a href="#" className="keyboard" onClick={(event) => {
              event.preventDefault();
              stopAddingPartHandler();
            }}>esc</a>
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
    </Accordion.Item>
  );
});

export default AddPartItem;