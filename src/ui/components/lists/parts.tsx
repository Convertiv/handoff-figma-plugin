import React, { useEffect } from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart, IHandoffComponentNode, UiBaseNode } from '../../../common/types';
import { useListController } from '../../hooks/useListController';
import { usePluginContext } from '../../contexts/plugin-context';
import { FigmaRpc } from '../../../common/messages/rpc';
import { getNodeByIdFromMain } from '../../../common/messages/definitions';
import { setDebug } from '../../../common/utilities';
import AddPartItem from '../items/add-part';
import RenamePartItem from '../items/rename-part';
import { stringHash } from '../../utils';
import classNames from 'classnames';
import EmptyStateImg from '../../assets/empty-state.png';

const debug = setDebug(false);

export type IPartsListProps = {
  component: IHandoffComponentNode;
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler, component }) => {
  const [ accordionValue, setAccordionValue ] = React.useState('part-0');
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
    setAddingPart(true);
  }

  const addPartHandler = (part: IComponentPart) => {
    itemAddHandler(part, true);
    setAddingPart(false);
  }

  const startRenamingPartHandler = (part: IComponentPart) => {
    setRenamingPart(part.name);
  }

  const stopRenamingPartHandler = () => {
    setRenamingPart(null);
  };

  const isRenaming = (part: IComponentPart) => {
    return renamingPart === part.name;
  }

  // Concatinate the node names for display in the selection hint
  const getPartNodeNames = () => {
    return partsSelectedNode?.map((node) => node.name).join(', ');
  }

  const keyForPart = (part: IComponentPart) => {
    return stringHash(part.name + part.definitions?.map((definition) => definition.from).join(''));
  };
  
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>
        Parts
        <span style={{ marginLeft: '12px', fontSize: '12px', color: 'var(--gray-600)' }}>
          {partsSelectedNode && (
            <a href="#" onClick={addPartClickHandler}>Add Part ({getPartNodeNames()})</a>
          )}
        </span>
      </p>
      <Accordion.Root
        className={classNames([
          "AccordionRoot",
          "PartsList",
          {
            'fade': addingPart,
          }
        ])}
        type="single"
        defaultValue="part-0"
        collapsible
        value={accordionValue}
        onValueChange={setAccordionValue}
      >
      {addingPart && (
        <AddPartItem
          part={addeablePart()}
          addPartHandler={addPartHandler}
          stopAddingPartHandler={() => setAddingPart(false)}
        />
      )}
        {listIterator((part, _active, index) => (
          isRenaming(part)? (
            <RenamePartItem
              part={part}
              index={index}
              renamePartHandler={itemUpdateHandler}
              stopRenamingPartHandler={stopRenamingPartHandler}
              key={keyForPart(part)}
            />
          ):(
            <PartListItem
              componentId={component.id}
              index={index}
              partItemUpdateHandler={itemUpdateHandler}
              startRenamingPartHandler={startRenamingPartHandler}
              partRemoveHandler={itemRemoveHandler}
              part={part}
              key={keyForPart(part)}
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