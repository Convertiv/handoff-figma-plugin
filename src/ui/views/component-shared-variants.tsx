import React from "react";
import { ISharedComponentVariant } from "../../common/types";
import { useListController } from "../hooks/useListController";
import * as Form from '@radix-ui/react-form';
import { OptionSelector } from "./option-selector";
import { listToRecord } from "../utils";
import { Button, Separator } from "@radix-ui/themes";

interface IComponentSharedVariantsProps {
  sharedVariants: ISharedComponentVariant[];
  availableVariantNodes: { [nodeId: string]: string };
  availableVariantProperties: ComponentSetNode["variantGroupProperties"];
  variantPropsWithoutDefaults?: string[];
  sharedVariantsUpdateHandler: (sharedVariants: ISharedComponentVariant[]) => void;
}

export const ComponentSharedVariants: React.FunctionComponent<IComponentSharedVariantsProps> = ({
  sharedVariants,
  availableVariantNodes,
  availableVariantProperties,
  variantPropsWithoutDefaults,
  sharedVariantsUpdateHandler
}) => {
  const { listIterator, itemAddHandler, itemRemoveHandler, itemUpdateHandler } = useListController(sharedVariants, sharedVariantsUpdateHandler);

  return (
    <>
      {listIterator((item, _checked, index) => (
        <>
          <Form.Field className="FormField" name="use" style={{ marginBottom: '12' }}>
            <Form.Label className="FormLabel">Use:</Form.Label>
            <Form.Control asChild>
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
            </Form.Control>
          </Form.Field>
          <Form.Field className="FormField" name="as" style={{ marginBottom: '12' }}>
            <Form.Label className="FormLabel">As additional:</Form.Label>
            <Form.Control asChild>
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
            </Form.Control>
          </Form.Field>
          <Form.Field className="FormField" name="as" style={{ marginBottom: '12' }}>
            <Form.Label className="FormLabel">If the variants share the same:</Form.Label>
            <Form.Control asChild>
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
            </Form.Control>
          </Form.Field>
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
        </>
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
          });
        }}
      >
        Add new shared variant
      </Button>
    </>
  );
};