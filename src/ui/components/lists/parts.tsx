import React from 'react';
import PartListItem from './items/part';
import * as Accordion from '@radix-ui/react-accordion';
import { IComponentPart } from '../../../common/types';
import { slugify } from '../../utils';

export type IPartsListProps = {
  parts: IComponentPart[];
};

export const PartsList: React.FunctionComponent<IPartsListProps> = ({ parts }) => {
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Parts</p>
      <Accordion.Root className="AccordionRoot" type="single" defaultValue={slugify(parts[0].name)} collapsible>
        {parts.map((part) => (
          <PartListItem part={part} key={slugify(part.name)}/>
        ))}
      </Accordion.Root>
    </div>
  );
};

export default PartsList;