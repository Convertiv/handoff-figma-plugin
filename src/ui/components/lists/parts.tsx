import React from 'react';
import PartListItem from '../items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart } from '../../../common/types';
import { slugify } from '../../utils';
import { useListController } from '../../hooks/useListController';

export type IPartsListProps = {
  parts: IComponentPart[];
  partsUpdateHandler: (parts: IComponentPart[]) => void;
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts, partsUpdateHandler }) => {
  const { list, itemUpdateHandler } = useListController(parts, partsUpdateHandler);
  
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Parts</p>
      <Accordion.Root
        className="AccordionRoot"
        type="single"
        defaultValue={slugify(parts[0].name)}
        collapsible
      >
        {list.map((part, index) => (
          <PartListItem
            index={index}
            partItemUpdateHandler={itemUpdateHandler}
            part={part}
            key={index}
          />
        ))}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;