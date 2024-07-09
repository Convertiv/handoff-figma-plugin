import React from 'react';
import { VariantReplacements } from '../../common/types';
import { useListController } from '../hooks/useListController';
import { OptionSelector } from './option-selector';
import { Button, Separator } from '@radix-ui/themes';
import { listToRecord } from '../utils';

interface IComponentReplaceRulesProps {
  replaceRules: VariantReplacements;
  availableVariantProperties: ComponentSetNode['variantGroupProperties'];
  replaceRulesUpdateHandler?: (replaceRules: VariantReplacements) => void;
}

export const ComponentReplaceRules: React.FunctionComponent<IComponentReplaceRulesProps> = ({
  replaceRules,
  availableVariantProperties,
  replaceRulesUpdateHandler,
}) => {
  const { listIterator, itemAddHandler, itemRemoveHandler, itemUpdateHandler } = useListController(
    replaceRules ?? [],
    replaceRulesUpdateHandler
  );

  return (
    <>
      {listIterator((o, _, index) => (
        <div key={`replaceRules[${index}]`}>
          <div key={`replaceRules[${index}].variantProperty`} className="FormField">
            <label className="FormLabel">Variant property</label>
            <OptionSelector
              value={o[0]}
              options={listToRecord(Object.keys(availableVariantProperties))}
              onSelect={(val) => {
                itemUpdateHandler([val, '', ''], index);
              }}
            />
          </div>
          <div key={`replaceRules[${index}].search`} className="FormField">
            <label className="FormLabel">Search</label>
            <OptionSelector
              value={o[1]}
              disabled={!o[0]}
              options={listToRecord(availableVariantProperties[o[0]]?.values ?? [])}
              onSelect={(val) => {
                itemUpdateHandler([o[0], val, ''], index);
              }}
            />
          </div>
          <div key={`replaceRules[${index}].replace`} className="FormField">
            <label className="FormLabel">Replace</label>
            <input
              className="Input"
              disabled={!o[1]}
              value={o[2]}
              required
              onChange={(e) => itemUpdateHandler([o[0], o[1], e.currentTarget.value], index)}
              placeholder={'(empty value)'}
            />
          </div>
          <Button
            size={'1'}
            color="red"
            variant="surface"
            highContrast
            onClick={(event) => {
              event.preventDefault();
              itemRemoveHandler([o[0], o[1], o[2]]);
            }}
          >
            Remove replace rule
          </Button>
          <Separator mt={'3'} decorative={true} style={{ marginBottom: '12' }} />
        </div>
      ))}
      <Button
        size={'1'}
        color="gray"
        variant="surface"
        highContrast
        onClick={(e) => {
          e.preventDefault();
          itemAddHandler(['', '', '']);
        }}
      >
        Add new replace rule
      </Button>
    </>
  );
};
