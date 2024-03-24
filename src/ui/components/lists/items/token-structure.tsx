import React, { ElementRef, Ref, forwardRef, useMemo } from "react";
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';

export interface ITokenStructureItemProps extends React.HTMLAttributes<HTMLDivElement> {
  token: string;
  checked?: boolean;
  toggleHandler?: (token: string) => void;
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

export const TokenStructureItem: React.FunctionComponent<ITokenStructureItemProps> = ({ token, checked, toggleHandler }) => {
  const tokenName = useMemo(() => normalizeTokenName(token), [token]);

  return (
    <li>
      <div className="checkbox-wrapper">
        <Checkbox.Root className="CheckboxRoot"
          checked={checked}
          id={tokenName}
          onCheckedChange={() => {toggleHandler && toggleHandler(token)}}
        >
          <Checkbox.Indicator className="CheckboxIndicator">
            <CheckIcon />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <label className="Label" htmlFor={tokenName}>
          {tokenName}
        </label>
        <span className="drag-handle"></span>
      </div>
    </li>
  );
};

export default TokenStructureItem;