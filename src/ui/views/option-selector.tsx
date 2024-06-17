import React from "react";
import { useListController } from "../hooks/useListController";

interface IOptionSelectorProps {
  value: string;
  options: { [key: string]: string };
  disabled?: boolean;
  disabledOptions?: string[];
  disabledReason?: string;
  onSelect?: (value: string) => void;
}

export const OptionSelector: React.FunctionComponent<IOptionSelectorProps> = ({ value, options, onSelect, disabled, disabledOptions, disabledReason }) => {
  const { listIterator, setUpdatedList } = useListController(Object.entries(options));

  React.useEffect(() => {
    setUpdatedList(Object.entries(options))
  }, [options]);

  return (
    <select
      value={value}
      className="Input"
      onChange={(e) => {
        !!onSelect && onSelect(e.currentTarget.value);
      }}
      disabled={!!disabled}
    >
      <option value={''}>(none)</option>
      {listIterator((o, _, index) => {
        const isDisabled = disabledOptions?.includes(o[0]);
        return (
          <option disabled={isDisabled} key={index} value={o[0]}>
            {o[1]}{isDisabled && disabledReason && <> ({disabledReason})</>}
          </option>
        );
      })}
    </select>
  );
};