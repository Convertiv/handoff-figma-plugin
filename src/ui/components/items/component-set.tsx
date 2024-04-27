import React, { ElementRef, forwardRef } from "react";
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { ReactComponent as SquareGridIcon } from '../../assets/icons/square-grid.svg';
import { IHandoffComponentNode } from "../../../common/types";
import { getComponentName } from "../../utils";

export interface IComponentItemProps extends React.HTMLAttributes<HTMLDivElement> {
  component: IHandoffComponentNode;
  checked: boolean;
  index: number
  onCheckedChangeHandler: (component: IHandoffComponentNode, index: number) => void;
};

export const ComponentSetItem: React.FunctionComponent<IComponentItemProps> = forwardRef<
ElementRef<typeof Checkbox.Root>,
IComponentItemProps
>(({ component, checked, onCheckedChangeHandler, index }, forwardedRef) => {
  return (
    <li>
      <label className="checkbox-wrapper Label" htmlFor={component.id}>
        <SquareGridIcon />
        <span>
          {getComponentName(component)}
        </span>
        <Checkbox.Root className="CheckboxRoot" checked={checked} id={component.id} ref={forwardedRef} onCheckedChange={() => {
          onCheckedChangeHandler(component, index);
        }}>
          <Checkbox.Indicator className="CheckboxIndicator">
            <CheckIcon />
          </Checkbox.Indicator>
        </Checkbox.Root>
      </label>
    </li>
  );
});

export default ComponentSetItem;