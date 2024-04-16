import React, { ElementRef, forwardRef, useCallback, useEffect, useMemo } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { ReactComponent as TitleCaseIcon } from '../../assets/icons/title-case.svg';
import { ReactComponent as LayersStackIcon } from '../../assets/icons/layers-stack.svg';
import { ReactComponent as TrashCanIcon } from '../../assets/icons/trash-can.svg';
import { Exportable, IComponentPart, IExportDefinition, UiBaseNode } from "../../../common/types";
import { useListController } from "../../hooks/useListController";
import { ExportsList } from "../lists/exports";
import { Tabs } from "@radix-ui/themes";
import { getNodeByPathFromMain } from "../../../common/messages/definitions";
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { FigmaRpc } from "../../../common/messages/rpc";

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
  const [isReady, setIsReady] = React.useState(false);
  const [partNodes, setPartNodes] = React.useState<UiBaseNode[]>([]);
  // const partNodes = useRpcCall(getPartNodesFromMain, { componentSetId: componentId }, [componentId]);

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

  useEffect(() => {
    const async = async () => {
      const nodes: Promise<UiBaseNode>[] = [];

      definitions.forEach(async (definition) => {
        const node = FigmaRpc.call(getNodeByPathFromMain, { startNodeId: componentId, path: definition.from });
        nodes.push(node);
      });

      const resolvedNodes = await Promise.all(nodes);
      setPartNodes(resolvedNodes);
      setIsReady(true);
    };

    async();
  }, [definitions]);

  const partType = useMemo((): PartType => {
    let type = PartType.default;

    if (partNodes.length > 0) {
      definitions.forEach((_definition, index) => {
        if (partNodes[index].type === 'TEXT') {
          type = PartType.text;
        }
      });
    }

    return type;
    
  }, [definitions, partNodes]);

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

  const hasMultipleDefinitions = definitions && definitions.length > 1;

  if (!isReady) {
    return null;
  }

  return (
    <Accordion.Item className="AccordionItem" value={`part-${index}`} ref={forwardedRef}>
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {partType === "text" ? (
              <TitleCaseIcon />
            ) : (
              <LayersStackIcon />
            )}
            {part.name}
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
      </Accordion.Content>
    </Accordion.Item>
  );
});

export default PartListItem;