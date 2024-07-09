import React, { useEffect } from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart, IHandoffComponentNode, UiBaseNode } from '../../../common/types';
import { useListController } from '../../hooks/useListController';
import { usePluginContext } from '../../contexts/plugin-context';
import { FigmaRpc } from '../../../common/messages/rpc';
import { changeSelection, getNodeByIdFromMain } from '../../../common/messages/definitions';
import AddPartItem from '../items/add-part';
import classNames from 'classnames';
import EmptyStateImg from '../../assets/empty-state.png';
import { motion } from "framer-motion";
import figmaMessages from '../../../common/messages/bus';
import { generateItemKey } from '../../utils';

export type IPartsListProps = {
  component: IHandoffComponentNode;
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler, component }) => {
  const [ accordionValue, setAccordionValue ] = React.useState('part-0');
  const [ _prevAccordionValue, setPrevAccordionValue ] = React.useState('part-0');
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
      const filteredNodes = nodes.filter((node) => node.type !== 'COMPONENT_SET');
      if (filteredNodes.length === 0) {
        setPartsSelectedNode(null);
      } else {
        setPartsSelectedNode(filteredNodes);
      }
    };

    // Check if all selected nodes are in our current component set
    if (selection?.length > 0 && selection.every((selected) => selected.componentSetId === component.id)) {
      const nodes: string[] = selection.map((selected) => selected.nodeId);
      async(nodes);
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
      key: generateItemKey(),
      definitions,
    };
  }

  const assignableDefinitions = React.useCallback(
    (part: IComponentPart) => {
      if (partsSelectedNode && !addingPart) {
        const existingNodePathsForDefinitions = part.definitions.map((definition) => definition.from);
        return partsSelectedNode
          .filter((node) => !existingNodePathsForDefinitions.includes(node.path))
          .map((node) => ({
            from: node.path,
            export: [],
          }));
      }

      return [];
    },
    [partsSelectedNode]
  );

  const componentIsUsingIntegration = React.useMemo(() => !!component.metadata.integration, [component]);

  const addPartClickHandler = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPrevAccordionValue(accordionValue);
    setAddingPart(true);
  }

  const addPartHandler = (part: IComponentPart) => {
    setPartsSelectedNode(null);
    figmaMessages.publish(changeSelection({ nodeId: undefined }));
    itemAddHandler(part, true);
    setAccordionValue(`${part.name}-0`);
    setAddingPart(false);
  }

  const startRenamingPartHandler = (part: IComponentPart) => {
    // setPrevAccordionValue(accordionValue);
    setRenamingPart(part.name);
  }

  const stopRenamingPartHandler = () => {
    setRenamingPart(null);
    // setAccordionValue(prevAccordionValue);
  };

  const isRenaming = (part: IComponentPart) => {
    return renamingPart === part.name;
  }

  // Concatinate the node names for display in the selection hint
  const getPartNodeNames = () => {
    return partsSelectedNode?.map((node) => node.name).join(', ');
  }

  const partNameValidator = (value: string) => {
    const allNames = parts.map((part) => part.name);
    if (allNames.includes(value) || value.length > 24) {
      return false;
    } else {
      return true;
    }
  };

  return (
    <div>
      {partsSelectedNode && !addingPart && !componentIsUsingIntegration && (
        <motion.a layout
          className="add-part" href="#" onClick={addPartClickHandler}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.1 }}
        >Click to add part ({getPartNodeNames()})</motion.a>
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
          partNameValidator={partNameValidator}
        />
      )}
        {listIterator((part, _active, index) => (
          <PartListItem
            isRenaming={isRenaming(part)}
            assignableDefinitions={assignableDefinitions(part)}
            componentId={component.id}
            index={index}
            partItemUpdateHandler={itemUpdateHandler}
            startRenamingPartHandler={startRenamingPartHandler}
            partRemoveHandler={itemRemoveHandler}
            stopRenamingPartHandler={stopRenamingPartHandler}
            partNameValidator={partNameValidator}
            part={part}
            key={part.key}
          />
        ))}
        {!list || list.length === 0 && (
          <div style={{ textAlign: 'center' }}>
            <img src={EmptyStateImg} alt="empty state" />
            <h3>No Parts Yet</h3>
            <p style={{ marginBottom: '4px', marginTop: '8px' }}>Components are made out of smaller parts, at least one.</p>
            <p>Start defining a component structure by adding parts from Figma.</p>
          </div>
        )}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;