import React from "react";
import { VariantReplacements } from "../../common/types";
import { useListController } from "../hooks/useListController";
import * as Form from '@radix-ui/react-form';
import { OptionSelector } from "./option-selector";
import { Button, Separator } from "@radix-ui/themes";
import { listToRecord } from "../utils";

interface IComponentReplaceRulesProps {
  replaceRules: VariantReplacements;
  availableVariantProperties: ComponentSetNode["variantGroupProperties"];
  replaceRulesUpdateHandler?: (replaceRules: VariantReplacements) => void;
}

export const ComponentReplaceRules: React.FunctionComponent<IComponentReplaceRulesProps> = ({
  replaceRules,
  availableVariantProperties,
  replaceRulesUpdateHandler,
}) => {
  const { listIterator, itemAddHandler, itemRemoveHandler, itemUpdateHandler } = useListController(replaceRules ?? [], replaceRulesUpdateHandler);

  return (
    <>
      {listIterator((o, _, index) => (
        <div key={`replaceRules[${index}]`}>
          <Form.Field
            key={`replaceRules[${index}].variantProperty`}
            className="FormField"
            name={`replaceRules[${index}].variantProperty`}
            style={{ marginBottom: '12' }}
          >
            <Form.Label className="FormLabel">Variant property</Form.Label>
            <Form.Control asChild>
              <OptionSelector
                value={o[0]}
                options={listToRecord(Object.keys(availableVariantProperties))}
                onSelect={(val) => {
                  itemUpdateHandler([val, '', ''], index);
                }}
              />
            </Form.Control>
          </Form.Field>
          <Form.Field
            key={`replaceRules[${index}].search`}
            className="FormField"
            name={`replaceRules[${index}].search`}
            style={{ marginBottom: '12' }}
          >
            <Form.Label className="FormLabel">Search</Form.Label>
            <Form.Control asChild>
              <OptionSelector
                value={o[1]}
                disabled={!o[0]}
                options={listToRecord(availableVariantProperties[o[0]]?.values ?? [])}
                onSelect={(val) => {
                  itemUpdateHandler([o[0], val, ''], index);
                }}
              />
            </Form.Control>
          </Form.Field>
          <Form.Field
            key={`replaceRules[${index}].replace`}
            className="FormField"
            name={`replaceRules[${index}].replace`}
            style={{ marginBottom: '12' }}
          >
            <Form.Label className="FormLabel">Replace</Form.Label>
            <Form.Control asChild>
              <input
                className="Input"
                disabled={!o[1]}
                value={o[2]}
                required
                onChange={(e) => itemUpdateHandler([o[0], o[1], e.currentTarget.value], index)}
              />
            </Form.Control>
          </Form.Field>
          <Button
            size={"1"}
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
          <Separator mt={"3"} decorative={true} style={{ marginBottom: '12' }} />
        </div>
      ))}
      <Button
        size={"1"}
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