import React, { useEffect } from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart, IHandoffComponentNode, UiBaseNode } from '../../../common/types';
import { useListController } from '../../hooks/useListController';
import { usePluginContext } from '../../contexts/plugin-context';
import { FigmaRpc } from '../../../common/messages/rpc';
import { getNodeByIdFromMain } from '../../../common/messages/definitions';
import AddPartItem from '../items/add-part';

export type IPartsListProps = {
  component: IHandoffComponentNode;
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler, component }) => {
  const [ addingPart, setAddingPart ] = React.useState(false);
  const [ partsSelectedNode, setPartsSelectedNode ] = React.useState<UiBaseNode | null>(null);
  const { selection } = usePluginContext();
  const { list, itemUpdateHandler, listIterator, itemAddHandler } = useListController(parts, partsUpdateHandler);

  useEffect(() => {
    const getNode = async (nodeId: string) => {
      const node = await FigmaRpc.call(getNodeByIdFromMain, {
        nodeId,
      });
      setPartsSelectedNode(node);
    };

    if (selection.length > 0 && selection[0].componentSetId && selection[0].path) {
      getNode(selection[0].nodeId);
    } else {
      setPartsSelectedNode(null);
    }
  }, [selection, parts]);

  const addeablePart = () => {
    return {
      name: 'New Part',
      definitions: [
        {
          from: partsSelectedNode?.path,
          export: [],
        },
      ],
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
  
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>
        Parts
        <span style={{ marginLeft: '12px', fontSize: '12px', color: 'var(--gray-600)' }}>
          {partsSelectedNode && (
            <a href="#" onClick={addPartClickHandler}>Add Part ({partsSelectedNode.name})</a>
          )}
        </span>
      </p>
      <Accordion.Root
        className="AccordionRoot"
        type="single"
        defaultValue="part-0"
        collapsible
      >
      {addingPart && (
        <AddPartItem
          part={addeablePart()}
          addPartHandler={addPartHandler}
          stopAddingPartHandler={() => setAddingPart(false)}
        />
      )}
        {listIterator((part, active, index) => (
          <PartListItem
            componentId={component.id}
            index={index}
            partItemUpdateHandler={itemUpdateHandler}
            part={part}
            key={index}
          />
        ))}
        {!list || list.length === 0 && (
          <p>No parts right now.</p>
        )}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;