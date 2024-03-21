import React, { forwardRef } from 'react';
import PartListItem from './items/part';
import * as Accordion from '@radix-ui/react-accordion';

export const PartsList: React.FunctionComponent = forwardRef(() => {
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Parts</p>
      <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
        <PartListItem />
      </Accordion.Root>
    </div>
  );
});

export default PartsList;