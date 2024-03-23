import React, { ElementRef, forwardRef } from "react";
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { IHandoffComponentNode } from "../../../../common/types";

export interface IComponentItemProps extends React.HTMLAttributes<HTMLDivElement> {
  component: IHandoffComponentNode;
  checked: boolean;
  clickHandler?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>, component:IHandoffComponentNode) => void;
};

export const ComponentItem: React.FunctionComponent<IComponentItemProps> = forwardRef<
ElementRef<typeof Checkbox.Root>,
IComponentItemProps
>(({ component, checked, clickHandler }, forwardedRef) => {
  return (
    <li>
      <div className="checkbox-wrapper">
        <Checkbox.Root className="CheckboxRoot" checked={checked} id={component.node.id} ref={forwardedRef} onClick={(event) => {
          if (clickHandler) {
            clickHandler(event, component);
          }
        }}>
          <Checkbox.Indicator className="CheckboxIndicator">
            <CheckIcon />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <label className="Label" htmlFor={component.node.id}>
          {component.name}
        </label>
      </div>
    </li>
  );
});

export default ComponentItem;