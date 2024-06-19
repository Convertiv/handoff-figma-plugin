import React from 'react';
import { VariantDefaults } from '../../common/types';
import { useListController } from '../hooks/useListController';
import { OptionSelector } from './option-selector';
import { listToRecord } from '../utils';

interface IComponentDefaultsProps {
  defaults: VariantDefaults;
  availableVariantProperties: ComponentSetNode['variantGroupProperties'];
  onDefaultUpdate?: (variantProperty: string, defaultValue: string) => void;
}

export const ComponentDefaults: React.FunctionComponent<IComponentDefaultsProps> = ({
  defaults,
  availableVariantProperties,
  onDefaultUpdate,
}) => {
  const { listIterator } = useListController(Object.entries(availableVariantProperties));

  return (
    <>
      {listIterator((variantProperty, _, index) => (
        <div key={`defaults-${index}`} className="FormField">
          <label className="FormLabel">{variantProperty[0]}</label>
          <OptionSelector
            value={defaults[variantProperty[0]]}
            options={listToRecord(variantProperty[1].values)}
            onSelect={(value) => {
              onDefaultUpdate(variantProperty[0], value);
            }}
          />
        </div>
      ))}
    </>
  );
};
