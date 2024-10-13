import React, { ElementRef, forwardRef, useCallback, useEffect, useRef } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon, InfoCircledIcon } from '@radix-ui/react-icons';
import { ReactComponent as TrashCanIcon } from '../../assets/icons/trash-can.svg';
import { ReactComponent as PencilIcon } from '../../assets/icons/pencil.svg';
import { Exportable, IComponentPart, IExportDefinition } from "../../../common/types";
import { useListController } from "../../hooks/useListController";
import { ExportsList } from "../lists/exports";
import { Callout, Tabs, TextField } from '@radix-ui/themes';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { DotsHorizontalIcon, PlusIcon } from '@radix-ui/react-icons';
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
  isRenaming: boolean;
  assignableDefinitions: IExportDefinition[];
  partItemUpdateHandler: (part: IComponentPart, index: number) => void;
  partRemoveHandler: (part: IComponentPart) => void;
  startRenamingPartHandler: (part: IComponentPart) => void;
  stopRenamingPartHandler: () => void;
  partNameValidator: (name: string) => boolean;
  isExportItemAllowed?: (exportItem: string) => boolean;
};

export const PartListItem: React.FunctionComponent<IPartListItemProps> = forwardRef<
  ElementRef<typeof Accordion.Item>,
  IPartListItemProps
>(({ part, index, partItemUpdateHandler, componentId, partRemoveHandler, startRenamingPartHandler, stopRenamingPartHandler, partNameValidator, isRenaming, assignableDefinitions, isExportItemAllowed }, forwardedRef) => {
  const { isReady, hasUnresolvedDefinitions, partNodes, definitions, partType, PartIcon } = usePart(part, componentId);
  const { selection, userPluginSettings } = usePluginContext();

  const definitionsUpdateHandler = useCallback((definitions: IExportDefinition[]) => {
    partItemUpdateHandler({
      ...part,
      definitions,
    }, index);
  }, [part, partItemUpdateHandler]);

  const { itemUpdateHandler, listIterator, itemAddHandler } = useListController(definitions ?? [], definitionsUpdateHandler);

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

  const assignable = React.useMemo(() => {
    return assignableDefinitions.length > 0;
  }, [userPluginSettings, assignableDefinitions]);

  return (
    <Accordion.Item
      value={`part-${index}`}
      ref={forwardedRef}
      className={classNames([
        'AccordionItem',
        {
          RenamePartItem: isRenaming,
          selected: isSelected(),
          unnamed: isUnnamed(),
          error: hasUnresolvedDefinitions,
        },
      ])}
    >
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger" disabled={isRenaming}>
          {isRenaming ? (
            <RenamePartItem
              part={part}
              index={index}
              PartIcon={PartIcon}
              partItemUpdateHandler={partItemUpdateHandler}
              stopRenamingPartHandler={stopRenamingPartHandler}
              partNameValidator={partNameValidator}
            />
          ) : (
            <>
              <div>
                <ChevronDownIcon className="AccordionChevron" aria-hidden />
                <PartIcon />
                {isUnnamed() ? '(unnamed)' : part.name}
              </div>
              <div>
                <span className="mono">{styleCount()}</span>
                {/* TODO: Button cannot appear as a descendant of button ;) */}
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger className="part-dropdown-trigger">
                    <DotsHorizontalIcon />
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content className="DropdownMenuContent part-dropdown-menu" sideOffset={5}>
                    <DropdownMenu.Item
                      className="DropdownMenuItem"
                      disabled={hasUnresolvedDefinitions}
                      onClick={(event) => {
                        event.preventDefault();
                        startRenamingPartHandler(part);
                      }}
                    >
                      <PencilIcon />
                      Rename
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="DropdownMenuSeparator" />
                    <DropdownMenu.Item
                      className="DropdownMenuItem"
                      onClick={() => {
                        partRemoveHandler(part);
                      }}
                    >
                      <TrashCanIcon />
                      Remove
                    </DropdownMenu.Item>
                    {!!assignable && (
                      <>
                        <DropdownMenu.Separator className="DropdownMenuSeparator" />
                        <DropdownMenu.Item
                          className="DropdownMenuItem"
                          disabled={hasUnresolvedDefinitions}
                          onClick={() => {
                            assignableDefinitions.forEach((definition) => {
                              itemAddHandler(definition);
                            });
                          }}
                        >
                          <PlusIcon />
                          Assign
                        </DropdownMenu.Item>
                      </>
                    )}
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </div>
            </>
          )}
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        {isReady && (
          <>
            {hasUnresolvedDefinitions ? (
              <Callout.Root size={'1'} color={'red'} role={'alert'} mt={'3'}>
                <Callout.Icon>
                  <InfoCircledIcon />
                </Callout.Icon>
                <Callout.Text>
                  Unable to resolve the part. This may be due to one or more nodes being removed, renamed, or differing
                  from other variations. To fix this issue, please remove the part and re-add it.
                </Callout.Text>
              </Callout.Root>
            ) : (
              <Tabs.Root defaultValue="definition-0" className="part-wrapper">
                <div className="AccordionContentText">
                  {hasMultipleDefinitions && (
                    <Tabs.List className="part-nodes">
                      {listIterator((_definition, _active, index) => (
                        <Tabs.Trigger key={index} value={`definition-${index}`}>
                          {partNodes.length > 0 && partNodes[index]?.name}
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
                          isExportItemAllowed={isExportItemAllowed}
                          definitionItemUpdateHandler={itemUpdateHandler}
                        />
                      </Tabs.Content>
                    ))}
                  </div>
                </div>
              </Tabs.Root>
            )}
          </>
        )}
      </Accordion.Content>
    </Accordion.Item>
  );
});

interface IRenamePartItemProps extends React.HTMLAttributes<HTMLDivElement> {
  part: IComponentPart;
  index: number;
  PartIcon: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
  partItemUpdateHandler: (part: IComponentPart, index: number) => void;
  stopRenamingPartHandler: () => void;
  partNameValidator: (name: string) => boolean;
};

const RenamePartItem: React.FunctionComponent<IRenamePartItemProps> = ({
  PartIcon,
  part,
  index,
  partItemUpdateHandler,
  stopRenamingPartHandler,
  partNameValidator,
}) => {
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fieldRef.current) {
      fieldRef.current.focus();
    }
  }, []);

  return (
    <>
      <div>
        <ChevronDownIcon className="AccordionChevron" aria-hidden />
        <PartIcon />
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
            fieldRef.current?.setCustomValidity('');
            if (event.key === 'Enter') {
              event.preventDefault();
              // Validate part name, allow confirming the same name
              if (fieldRef.current?.value === part.name || partNameValidator(fieldRef.current?.value ?? '')) {
                fieldRef.current?.blur();
                partItemUpdateHandler({
                  ...part,
                  name: fieldRef.current?.value ?? 'New Part',
                }, index);
              } else {
                fieldRef.current?.setCustomValidity('Part name must be unique and not empty');
              }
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
  );
}

export default PartListItem;