import React, { ElementRef, forwardRef, useEffect, useRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { IComponentPart } from "../../../common/types";
import { TextField } from "@radix-ui/themes";
import classNames from "classnames";
import { usePart } from "../hooks/usePart";

export interface IRenamePartItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
  componentId: string;
  index: number;
  renamePartHandler: (part: IComponentPart, index: number) => void;
  stopRenamingPartHandler: () => void;
};

export const RenamePartItem: React.FunctionComponent<IRenamePartItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IRenamePartItemProps
>(({ part, componentId, renamePartHandler, stopRenamingPartHandler, index }, forwardedRef) => {

  const { isReady, PartIcon } = usePart(part, componentId);
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isReady && fieldRef.current) {
      fieldRef.current.focus();
      fieldRef.current.select();
    }
  }, [isReady]);

  return (
    <Accordion.Item className={classNames([
      "AccordionItem",
      "RenamePartItem",
    ])} value="newpart" ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          {isReady && (
            <>
              <div>
                <ChevronDownIcon className="AccordionChevron" aria-hidden />
                {isReady && <PartIcon />}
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
              <div>
                <span className="keyboard">return</span>
                <p className="mono" style={{ color: '#C9C9C9' }}>/</p>
                <a href="#" className="keyboard" onClick={(event) => {
                  event.preventDefault();
                  stopRenamingPartHandler();
                }}>esc</a>
              </div>
            </>
          )}
        </Accordion.Trigger>
      </Accordion.Header>
    </Accordion.Item>
  );
});

export default RenamePartItem;