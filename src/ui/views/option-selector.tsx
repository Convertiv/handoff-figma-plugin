import React from 'react';
import { useListController } from '../hooks/useListController';
import * as Select from '@radix-ui/react-select';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@radix-ui/react-icons';

interface IOptionSelectorProps {
  value?: string;
  options: { [key: string]: string };
  disabled?: boolean;
  disabledOptions?: string[];
  disabledReason?: string;
  onSelect?: (value: string) => void;
}

export const OptionSelector: React.FunctionComponent<IOptionSelectorProps> = ({
  value,
  options,
  onSelect,
  disabled,
  disabledOptions,
  disabledReason,
}) => {
  const { listIterator, setUpdatedList } = useListController(Object.entries(options));

  React.useEffect(() => {
    setUpdatedList(Object.entries(options));
  }, [options]);

  return (
    <Select.Root
      value={value ?? ''}
      disabled={!!disabled}
      onValueChange={(value) => {
        !!onSelect && onSelect(value);
      }}
    >
      <Select.Trigger className="SelectTrigger" aria-label="Food">
        <Select.Value placeholder="(none)" />
        <Select.Icon className="SelectIcon">
          <ChevronDownIcon />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="SelectContent">
          <Select.ScrollUpButton className="SelectScrollButton">
            <ChevronUpIcon />
          </Select.ScrollUpButton>
          <Select.Viewport className="SelectViewport">
            <Select.Group>
              <Select.Item key={`option_undefined`} className={'SelectItem'} value={undefined}>
                <Select.ItemText>(none)</Select.ItemText>
                <Select.ItemIndicator className="SelectItemIndicator">
                  <CheckIcon />
                </Select.ItemIndicator>
              </Select.Item>
              {listIterator((option, _, index) => {
                const isDisabled = disabledOptions?.includes(option[0]);
                return (
                  <Select.Item
                    key={`option_${index + 1}`}
                    className={'SelectItem'}
                    value={option[0]}
                    disabled={isDisabled}
                  >
                    <Select.ItemText>
                      {option[1]}
                      {isDisabled && disabledReason && <>({disabledReason})</>}
                    </Select.ItemText>
                    <Select.ItemIndicator className="SelectItemIndicator">
                      <CheckIcon />
                    </Select.ItemIndicator>
                  </Select.Item>
                );
              })}
            </Select.Group>
          </Select.Viewport>
          <Select.ScrollDownButton className="SelectScrollButton">
            <ChevronDownIcon />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
};

// interface SelectItemProps extends React.ComponentPropsWithoutRef<'div'> {
//   children: React.ReactNode;
//   value: string;
//   // disabled?: boolean;
// }

// const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(({ children, value, ...props }, forwardedRef) => {
//   return (

//   );
// });
