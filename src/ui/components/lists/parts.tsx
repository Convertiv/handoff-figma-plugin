import React, { useEffect } from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart, IHandoffComponentNode, UiBaseNode } from '../../../common/types';
import { useListController } from '../../hooks/useListController';
import { usePluginContext } from '../../contexts/plugin-context';
import { FigmaRpc } from '../../../common/messages/rpc';
import { getNodeByIdFromMain } from '../../../common/messages/definitions';
import AddPartItem from '../items/add-part';
import RenamePartItem from '../items/rename-part';
import classNames from 'classnames';
import EmptyStateImg from '../../assets/empty-state.png';

export type IPartsListProps = {
  component: IHandoffComponentNode;
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler, component }) => {
  const [ accordionValue, setAccordionValue ] = React.useState('part-0');
  const [ prevAccordionValue, setPrevAccordionValue ] = React.useState('part-0');
  const [ addingPart, setAddingPart ] = React.useState(false);
  const [ renamingPart, setRenamingPart ] = React.useState<string | null>(null);
  const [ partsSelectedNode, setPartsSelectedNode ] = React.useState<UiBaseNode[] | null>(null);
  const { selection } = usePluginContext();
  const { list, itemUpdateHandler, listIterator, itemAddHandler, itemRemoveHandler } = useListController(parts, partsUpdateHandler);

  // Part selection handling
  useEffect(() => {
    // Selected nodes are used to create parts from the partsSelectedNode state
    const async = async (nodeIds: string[]) => {
      const nodes = await Promise.all(nodeIds.map(async (nodeId) => FigmaRpc.call(getNodeByIdFromMain, { nodeId })));
      setPartsSelectedNode(nodes);
    };

    if (selection.length > 0) {
      if (selection.length === 1) {
        // Handle single node selection
        async([selection[0].nodeId]);
      } else {
        // Check whether all selected nodes are part of the same component set
        const isSameComponentSet = selection.every((selected) => selected.componentSetId === selection[0].componentSetId);
        if (isSameComponentSet) {
          const nodes: string[] = selection.map((selected) => selected.nodeId);
          async(nodes);
        } else {
          setPartsSelectedNode(null);
        }
      }
    } else {
      setPartsSelectedNode(null);
    }
  }, [selection, parts]);

  // Set some default part data to be added when the user confirms the name
  const addeablePart = () => {
    // Create an empty definition for each selected node
    const definitions = partsSelectedNode?.map((node) => ({
      from: node.path,
      export: [],
    }));

    return {
      name: 'New Part',
      definitions,
    };
  }

  const addPartClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPrevAccordionValue(accordionValue);
    setAddingPart(true);
  }

  const addPartHandler = (part: IComponentPart) => {
    itemAddHandler(part, true);
    setAccordionValue(`${part.name}-0`);
    setAddingPart(false);
  }

  const startRenamingPartHandler = (part: IComponentPart) => {
    setPrevAccordionValue(accordionValue);
    setRenamingPart(part.name);
  }

  const stopRenamingPartHandler = () => {
    setRenamingPart(null);
    setAccordionValue(prevAccordionValue);
  };

  const isRenaming = (part: IComponentPart) => {
    return renamingPart === part.name;
  }

  // Concatinate the node names for display in the selection hint
  const getPartNodeNames = () => {
    return partsSelectedNode?.map((node) => node.name).join(', ');
  }
  
  return (
    <div>
      {partsSelectedNode && !addingPart && (
        <a className="add-part" href="#" onClick={addPartClickHandler}>Click to add part ({getPartNodeNames()})</a>
      )}
      <Accordion.Root
        className={classNames([
          "AccordionRoot",
          "PartsList",
          {
            'fade': addingPart || renamingPart !== null,
          }
        ])}
        type="single"
        collapsible
        value={accordionValue}
        onValueChange={setAccordionValue}
      >
      {addingPart && (
        <AddPartItem
          componentId={component.id}
          part={addeablePart()}
          addPartHandler={addPartHandler}
          stopAddingPartHandler={() => setAddingPart(false)}
        />
      )}
        {listIterator((part, _active, index) => (
          isRenaming(part)? (
            <RenamePartItem
              componentId={component.id}
              part={part}
              index={index}
              renamePartHandler={itemUpdateHandler}
              stopRenamingPartHandler={stopRenamingPartHandler}
              key={`${part.name}-${index}`}
            />
          ):(
            <PartListItem
              componentId={component.id}
              index={index}
              partItemUpdateHandler={itemUpdateHandler}
              startRenamingPartHandler={startRenamingPartHandler}
              partRemoveHandler={itemRemoveHandler}
              part={part}
              key={`${part.name}-${index}`}
            />
          )
        ))}
        {!list || list.length === 0 && (
          <div style={{ textAlign: 'center' }}>
            <img src={EmptyStateImg} alt="empty state" />
            <p style={{ marginBottom: '6px' }}>Components are made out of smaller parts, at least one.</p>
            <p>Start by adding parts to define the structure of the component.</p>
          </div>
        )}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;