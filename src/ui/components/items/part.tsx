import React, { ElementRef, forwardRef, useCallback, useMemo } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { IComponentPart, IExportDefinition } from "../../../common/types";
import { useListController } from "../../hooks/useListController";
import { ExportsList } from "../lists/exports";

export interface IPartListItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
  index: number;
  partItemUpdateHandler: (part: IComponentPart, index: number) => void;
};

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part, index, partItemUpdateHandler }, forwardedRef) => {

  const definitionsUpdateHandler = useCallback((definitions: IExportDefinition[]) => {
    partItemUpdateHandler({
      ...part,
      definitions,
    }, index);
  }, [part]); 
  const definitions = useMemo(() => {
    return part.definitions? part.definitions : [{
      from: '$',
      export: [], 
    }];
  }, [part]);

  const { itemUpdateHandler, listIterator } = useListController(definitions ?? [], definitionsUpdateHandler);

  const styleCount = () => {
    const count = part.definitions ? part.definitions.reduce((acc, definition) => acc + definition.export.length, 0) : 0;
    return count > 0 ? `Styles: ${count}` : 'No styles';
  }

  return (
    <Accordion.Item className="AccordionItem" value={`part-${index}`} ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {part.name}
          </div>
          <span className="mono">{styleCount()}</span>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        <div className="AccordionContentText">
          <div className="checkbox-grid">
            {listIterator((definition, active, index) => (
              <ExportsList
                key={index}
                definition={definition}
                index={index}
                partName={part.name}
                definitionItemUpdateHandler={itemUpdateHandler}
              />
            ))}
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
});

export default PartListItem;