import React from 'react';
import { ISharedComponentVariant } from '../../common/types';
import { useListController } from '../hooks/useListController';
import { OptionSelector } from './option-selector';
import { listToRecord } from '../utils';
import { Button, Separator } from '@radix-ui/themes';

interface IComponentSharedVariantsProps {
  sharedVariants: ISharedComponentVariant[];
  availableVariantNodes: { [nodeId: string]: string };
  availableVariantProperties: ComponentSetNode['variantGroupProperties'];
  variantPropsWithoutDefaults?: string[];
  sharedVariantsUpdateHandler: (sharedVariants: ISharedComponentVariant[]) => void;
}

export const ComponentSharedVariants: React.FunctionComponent<IComponentSharedVariantsProps> = ({
  sharedVariants,
  availableVariantNodes,
  availableVariantProperties,
  variantPropsWithoutDefaults,
  sharedVariantsUpdateHandler,
}) => {
  const { listIterator, itemAddHandler, itemRemoveHandler, itemUpdateHandler } = useListController(
    sharedVariants,
    sharedVariantsUpdateHandler
  );

  return (
    <>
      {listIterator((item, _checked, index) => (
        <React.Fragment key={index}>
          <div className="FormField">
            <label className="FormLabel">Size</label>
            <OptionSelector
              value={item.componentId}
              options={availableVariantNodes ?? {}}
              onSelect={(value) => {
                itemUpdateHandler(
                  {
                    componentId: value,
                    sharedVariantProperty: '',
                    distinctiveVariantProperties: [],
                  },
                  index
                );
              }}
            />
          </div>
          <div className="FormField">
            <label className="FormLabel">As additional:</label>
            <OptionSelector
              value={item.sharedVariantProperty}
              options={listToRecord(Object.keys(availableVariantProperties ?? []))}
              disabledOptions={variantPropsWithoutDefaults}
              disabledReason="no default specified"
              onSelect={(value) => {
                itemUpdateHandler(
                  {
                    componentId: item.componentId,
                    sharedVariantProperty: value,
                    distinctiveVariantProperties: [],
                  },
                  index
                );
              }}
            />
          </div>
          <div className="FormField">
            <label className="FormLabel">If the variants share the same:</label>
            <OptionSelector
              value={(item.distinctiveVariantProperties ?? [])[0] ?? ''}
              options={listToRecord(
                Object.keys(availableVariantProperties ?? []).filter(
                  (variantProperty) => item.sharedVariantProperty && variantProperty !== item.sharedVariantProperty
                )
              )}
              onSelect={(value) => {
                itemUpdateHandler(
                  {
                    componentId: item.componentId,
                    sharedVariantProperty: item.sharedVariantProperty,
                    distinctiveVariantProperties: [value],
                  },
                  index
                );
              }}
            />
          </div>
          <Button
            size={'1'}
            color="red"
            variant="surface"
            highContrast
            onClick={(event) => {
              event.preventDefault();
              itemRemoveHandler(item);
            }}
          >
            Remove shared variant
          </Button>
          <Separator mt={'3'} decorative={true} style={{ marginBottom: '12' }} />
        </React.Fragment>
      ))}
      <Button
        size={'1'}
        color="gray"
        variant="surface"
        highContrast
        onClick={(e) => {
          e.preventDefault();
          itemAddHandler({
            componentId: '',
            sharedVariantProperty: '',
            distinctiveVariantProperties: [],
          });
        }}
      >
        Add new shared variant
      </Button>
    </>
  );
};
