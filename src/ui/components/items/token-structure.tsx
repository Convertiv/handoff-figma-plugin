import React, { useMemo } from "react";
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { Reorder, useDragControls } from 'framer-motion';
import { DragHandleDots2Icon } from '@radix-ui/react-icons';

export interface ITokenStructureItemProps extends React.HTMLAttributes<HTMLLIElement> {
  token: string;
  checked?: boolean;
  index: number;
  toggleHandler?: (token: string, index: number) => void;
};

// Normalize token name. Examples:
// "${Component}" => "Component"
// "${Variant.Type}" => "Type"
const normalizeTokenName = (token: string) => {
  let name = token.replace(/\${.*?(.*?)}/, '$1');
  if (name.includes('.')) {
    name = name.split('.').pop() as string;
  }
  return name;
};

export const TokenStructureItem: React.FunctionComponent<ITokenStructureItemProps> = ({ token, checked, toggleHandler, index }) => {
  const dragControls = useDragControls();
  const tokenName = useMemo(() => normalizeTokenName(token), [token]);

  return (
    <Reorder.Item
      key={token}
      value={token}
      dragControls={dragControls}
      dragListener={false}
    >
      <div className="checkbox-wrapper">
        <Checkbox.Root className="CheckboxRoot"
          checked={checked}
          id={tokenName}
          onCheckedChange={() => {toggleHandler && toggleHandler(token, index)}}
        >
          <Checkbox.Indicator className="CheckboxIndicator">
            <CheckIcon />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <label className="Label" htmlFor={tokenName}>
          {tokenName}
        </label>
        <span className="drag-handle" onPointerDown={(event) => dragControls.start(event)}>
          <DragHandleDots2Icon />
        </span>
      </div>
    </Reorder.Item>
  );
};

export default TokenStructureItem;