import React, { ElementRef, forwardRef, useCallback } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { ReactComponent as TrashCanIcon } from '../../assets/icons/trash-can.svg';
import { ReactComponent as PencilIcon } from '../../assets/icons/pencil.svg';
import { Exportable, IComponentPart, IExportDefinition } from "../../../common/types";
import { useListController } from "../../hooks/useListController";
import { ExportsList } from "../lists/exports";
import { Tabs } from "@radix-ui/themes";
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { usePart } from "../hooks/usePart";
import { usePluginContext } from "../../contexts/plugin-context";
import classNames from "classnames";

export enum PartType {
  default = "default",
  text = "text",
}

export interface IPartListItemProps extends React.HTMLAttributes<HTMLDivElement> {
  componentId: string;
  part: IComponentPart;
  index: number;
  partItemUpdateHandler: (part: IComponentPart, index: number) => void;
  partRemoveHandler: (part: IComponentPart) => void;
  startRenamingPartHandler: (part: IComponentPart) => void;
};

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part, index, partItemUpdateHandler, componentId, partRemoveHandler, startRenamingPartHandler }, forwardedRef) => {
  const { isReady, partNodes, definitions, partType, PartIcon } = usePart(part, componentId);
  const { selection } = usePluginContext();

  const definitionsUpdateHandler = useCallback((definitions: IExportDefinition[]) => {
    partItemUpdateHandler({
      ...part,
      definitions,
    }, index);
  }, [part]); 

  const { itemUpdateHandler, listIterator } = useListController(definitions ?? [], definitionsUpdateHandler);
  
  const styleCount = () => {
    const count = part.definitions ? part.definitions.reduce((acc, definition) => acc + definition.export.length, 0) : 0;
    return count > 0 ? `Styles: ${count}` : 'No styles';
  }

  const availableExports = (definitionIndex: number) => {
    const exports: Exportable[] = [];

    definitions.forEach((definition, index) => {
      if (index !== definitionIndex) {
        exports.push(...definition.export);
      }
    });
    return exports;
  };

  const isSelected = () => {
    if (!selection) {
      return false;
    }

    for (const selected of selection) {
      if (part.definitions.some(definition => selected.path === definition.from) ) {
        return true;
      }
    }
  };

  const isUnnamed = (): boolean => {
    return !part.name || part.name === '';
  }

  const hasMultipleDefinitions = definitions && definitions.length > 1;

  return (
    <Accordion.Item 
      value={`part-${index}`}
      ref={forwardedRef}
      className={classNames([
        "AccordionItem",
        {
          'selected': isSelected(),
          'unnamed': isUnnamed(),
        }
      ])} 
    >
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            <PartIcon />
            {isUnnamed()? '(unnamed)' : part.name}
          </div>
          <div>
            <span className="mono">{styleCount()}</span>
            {/* TODO: Button cannot appear as a descendant of button ;) */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="part-dropdown-trigger">
                <DotsHorizontalIcon />
              </DropdownMenu.Trigger>
              <DropdownMenu.Content className="DropdownMenuContent part-dropdown-menu" sideOffset={5}>
                <DropdownMenu.Item className="DropdownMenuItem" onClick={() => {
                  startRenamingPartHandler(part);
                } }>
                    <PencilIcon />
                    Rename
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="DropdownMenuSeparator" />
                <DropdownMenu.Item className="DropdownMenuItem" onClick={() => {
                  partRemoveHandler(part);
                }}>
                    <TrashCanIcon />
                    Remove
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        {isReady && (
          <Tabs.Root defaultValue="definition-0" className="part-wrapper">
            <div className="AccordionContentText">
              {hasMultipleDefinitions && (
                <Tabs.List className="part-nodes">
                  {listIterator((_definition, _active, index) => (
                    <Tabs.Trigger key={index} value={`definition-${index}`}>
                    { partNodes.length > 0 && partNodes[index].name}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
              )}
              <div className="checkbox-grid">
                {listIterator((definition, _active, index) => (
                  <Tabs.Content key={index} value={`definition-${index}`}>
                    <ExportsList
                      definition={definition}
                      definitionIndex={index}
                      availableExports={availableExports}
                      partName={part.name}
                      partType={partType}
                      definitionItemUpdateHandler={itemUpdateHandler}
                    />
                  </Tabs.Content>
                  ))}
              </div>
            </div>
          </Tabs.Root>
        )}
      </Accordion.Content>
    </Accordion.Item>
  );
});

export default PartListItem;