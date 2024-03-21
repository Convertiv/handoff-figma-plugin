import React, { forwardRef } from "react";
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';

export const TokenStructureItem: React.FunctionComponent = forwardRef(() => {
  return (
    <li>
      <div className="checkbox-wrapper">
        <Checkbox.Root className="CheckboxRoot" defaultChecked id="component">
          <Checkbox.Indicator className="CheckboxIndicator">
            <CheckIcon />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <label className="Label" htmlFor="component">
          component
        </label>
        <span className="drag-handle"></span>
      </div>
    </li>
  );
});

export default TokenStructureItem;