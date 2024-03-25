import React from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart } from '../../../common/types';
import { useListController } from '../../hooks/useListController';

export type IPartsListProps = {
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler }) => {
  const { list, itemUpdateHandler, listIterator } = useListController(parts, partsUpdateHandler);
  
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Parts</p>
      <Accordion.Root
        className="AccordionRoot"
        type="single"
        defaultValue="part-0"
        collapsible
      >
        {listIterator((part, active, index) => (
          <PartListItem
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