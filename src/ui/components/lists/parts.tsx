import React from 'react';
import PartListItem from './items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart } from '../../../common/types';

export type IPartsListProps = {
  parts: IComponentPart[];
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts }) => {
  console.log("parts", parts);
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Parts</p>
      <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
        {parts.map((part) => (
          <PartListItem part={part} key={part.name}/>
        ))}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;