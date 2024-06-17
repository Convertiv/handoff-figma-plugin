import React, { useEffect } from "react";
import { ReactComponent as SquareGridIcon } from '../assets/icons/square-grid.svg';
import * as Form from '@radix-ui/react-form';
import TokenStructuresList from "../components/lists/token-structures";
import { IHandoffComponentNode, ISharedComponentVariant, VariantDefaults, VariantReplacements } from "../../common/types";
import useRpcCall from "../hooks/useRpcCall";
import { getAllTokenNameSegmentsFromMain } from "../../common/messages/definitions";
import { ButtonWithConfirmation } from "../components/button-with-confirmation";
import { useListController } from "../hooks/useListController";
import { listToRecord, slugify } from "../utils";
import { Badge, Button, Separator } from "@radix-ui/themes";
import { usePluginContext } from "../contexts/plugin-context";

export interface IComponentOptionsViewProps {
  component: IHandoffComponentNode;
  tokenNamesUpdateHandler: (tokenNames: string[]) => void;
  componentNameUpdateHandler: (name: string) => void;
  componentCssRootClassUpdateHandler: (cssRootClass: string) => void;
  componentDefaultsUpdateHandler: (defaults: VariantDefaults) => void;
  componentReplaceRulesUpdateHandler: (replacements: VariantReplacements) => void;
  componentSharedVariantsUpdateHandler: (sharedVariants: ISharedComponentVariant[]) => void;
  componentResetHandler: () => void;
  componentRemoveHandler: () => void;
};

export const ComponentOptionsView: React.FunctionComponent<IComponentOptionsViewProps> = ({
  component,
  tokenNamesUpdateHandler,
  componentNameUpdateHandler,
  componentCssRootClassUpdateHandler,
  componentDefaultsUpdateHandler,
  componentReplaceRulesUpdateHandler,
  componentSharedVariantsUpdateHandler,
  componentResetHandler,
  componentRemoveHandler,
}) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties, [component]);
  const [componentName, setComponentName] = React.useState<string>(component.metadata.name);
  const [componentCssRootClass, setComponentCssRootClass] = React.useState<string>(component.metadata.cssRootClass);
  const [defaults, setDefaults] = React.useState(component.metadata.defaults);
  const { userPluginSettings } = usePluginContext();

  const updateVariantPropertyDefaultValue = React.useCallback(
    (variantProperty: string, defaultValue: string) => {
      setDefaults({ ...defaults, [variantProperty]: defaultValue });
    },
    [component]
  );

  const getAvailableVariantProperties = React.useCallback(() => {
    return component.variantGroupProperties;
  }, [component]);

  const getAvailableVariantNodes = React.useCallback(() => {
    return component.variantNodes;
  }, [component]);

  const getVariantPropsWithoutDefaults = React.useCallback(() => {
    return Object.entries(defaults)
      .filter(([_, defaultValue]) => !defaultValue)
      .map(([variantProperty, _]) => variantProperty);
  }, [component, defaults]);

  // Debounce the name update before calling the componentNameUpdateHandler
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      const name = componentName.trim();
      if (name.length > 2 && name.length < 24 && /^[a-zA-Z0-9\s]+$/.test(name)) {
        componentNameUpdateHandler(name);
      };
    }, 500);
    return () => clearTimeout(timeout);
  }, [componentName]);

  // Debounce the cssRootClass update before calling the componentCssRootClassUpdateHandler
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      const cssRootClass = (componentCssRootClass ?? '').trim();
      if (cssRootClass === '') {
        componentCssRootClassUpdateHandler(undefined);
      } else if (cssRootClass.length > 2 && cssRootClass.length < 24 && /^[a-zA-Z0-9\s]+$/.test(cssRootClass)) {
        componentCssRootClassUpdateHandler(cssRootClass);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [componentCssRootClass]);

  React.useEffect(() => {
    componentDefaultsUpdateHandler(defaults);
  }, [defaults]);

  return (
    <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
      {component.metadata.parts.length > 0 && availableTokenNames && (
        <TokenStructuresList
          tokensNameList={component.metadata.tokenNameSegments ?? []}
          availableTokenNames={availableTokenNames}
          tokenNamesUpdateHandler={tokenNamesUpdateHandler}
        />
      )}
      <div className="option-row">
        <div>
          <h5>Component Options</h5>
          <p style={{ marginBottom: '14' }}>
            Basic information about the component, does not affect the Figma project.
          </p>
          <small>Original name</small>
          <ul className="text-component">
            <li>
              <SquareGridIcon />
              {component.name}
            </li>
          </ul>
        </div>
        <div>
          <Form.Field className="FormField" name="name" style={{ marginBottom: '12' }}>
            <Form.Label className="FormLabel">Name</Form.Label>
            <Form.Control asChild minLength={2} maxLength={24} pattern="^[a-zA-Z0-9\s]+$" required>
              <input
                className="Input"
                placeholder="Component name..."
                value={componentName}
                required
                onChange={(e) => setComponentName(e.target.value)}
              />
            </Form.Control>
            <Form.Message className="FormMessage" match="tooShort">
              Must be longer than 2 characters.
            </Form.Message>
            <Form.Message className="FormMessage" match="tooLong">
              Must be shorter than 24 characters.
            </Form.Message>
            <Form.Message className="FormMessage" match="valueMissing">
              Name cannot be empty.
            </Form.Message>
            <Form.Message className="FormMessage" match="patternMismatch">
              Must contain only alphanumeric characters.
            </Form.Message>
          </Form.Field>
          <Form.Field className="FormField" name="description">
            <Form.Label className="FormLabel">Description</Form.Label>
            <Form.Control asChild>
              <textarea
                className="Textarea"
                placeholder="Component description..."
                readOnly
                value={component.description}
              />
            </Form.Control>
          </Form.Field>
        </div>
      </div>
      {userPluginSettings.useExperimentalFeatures && (
        <>
          <div className="option-row">
            <div>
              <h5>
                CSS Root Class <ExperimentalFeatureBadge />
              </h5>
              <p style={{ marginBottom: '14' }}>Lorem ipsum dolor sit amet.</p>
            </div>
            <div>
              <Form.Field className="FormField" name="cssRootClass" style={{ marginBottom: '12' }}>
                <Form.Label className="FormLabel">Value</Form.Label>
                <Form.Control asChild minLength={2} maxLength={24} pattern="^[a-zA-Z0-9\s]+$">
                  <input
                    className="Input"
                    placeholder={slugify(componentName)}
                    value={componentCssRootClass}
                    required
                    onChange={(e) => setComponentCssRootClass(e.target.value)}
                  />
                </Form.Control>
                <Form.Message className="FormMessage" match="tooShort">
                  Must be longer than 2 characters.
                </Form.Message>
                <Form.Message className="FormMessage" match="tooLong">
                  Must be shorter than 24 characters.
                </Form.Message>
                <Form.Message className="FormMessage" match="patternMismatch">
                  Must contain only alphanumeric characters.
                </Form.Message>
              </Form.Field>
            </div>
          </div>
          <div className="option-row">
            <div>
              <h5>
                Defaults <ExperimentalFeatureBadge />
              </h5>
              <p style={{ marginBottom: '14' }}>Lorem ipsum dolor sit amet.</p>
            </div>
            <div>
              {getAvailableVariantProperties() && (
                <ComponentDefaults
                  defaults={defaults}
                  availableVariantProperties={getAvailableVariantProperties()}
                  onDefaultUpdate={(variantProperty, defaultValue) => {
                    updateVariantPropertyDefaultValue(variantProperty, defaultValue);
                  }}
                />
              )}
            </div>
          </div>
          <div className="option-row">
            <div>
              <h5>
                Replace rules <ExperimentalFeatureBadge />
              </h5>
              <p style={{ marginBottom: '14' }}>Lorem ipsum dolor sit amet.</p>
            </div>
            <div>
              <ComponentReplaceRules
                replaceRules={component.metadata.replacements ?? []}
                availableVariantProperties={getAvailableVariantProperties()}
                replaceRulesUpdateHandler={componentReplaceRulesUpdateHandler}
              />
            </div>
          </div>
          <div className="option-row">
            <div>
              <h5>
                Shared Variants <ExperimentalFeatureBadge />
              </h5>
              <p style={{ marginBottom: '14' }}>Lorem ipsum dolor sit amet.</p>
            </div>
            <div>
              <ComponentSharedVariants
                sharedVariants={component.metadata.sharedVariants}
                availableVariantNodes={getAvailableVariantNodes()}
                availableVariantProperties={getAvailableVariantProperties()}
                variantPropsWithoutDefaults={getVariantPropsWithoutDefaults()}
                sharedVariantsUpdateHandler={componentSharedVariantsUpdateHandler}
              />
            </div>
          </div>
        </>
      )}

      <div className="option-row" style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: '0' }}>
        <ButtonWithConfirmation
          label="Reset"
          title="Reset Component"
          description="Are you sure you want to reset the component to its default state?"
          confirmLabel="Reset"
          cancelLabel="Cancel"
          onConfirm={componentResetHandler}
        />
        <ButtonWithConfirmation
          label="Remove"
          title="Remove Component"
          description="Are you sure you want to remove the component from the Handoff?"
          confirmLabel="Remove"
          cancelLabel="Cancel"
          onConfirm={componentRemoveHandler}
        />
      </div>
    </Form.Root>
  );
};

interface IComponentDefaultsProps {
  defaults: VariantDefaults;
  availableVariantProperties: ComponentSetNode["variantGroupProperties"];
  onDefaultUpdate?: (variantProperty: string, defaultValue: string) => void;
}

const ComponentDefaults: React.FunctionComponent<IComponentDefaultsProps> = ({defaults, availableVariantProperties, onDefaultUpdate}) => {
  const { listIterator } = useListController(
    Object.entries(availableVariantProperties)
  );

  return (
    <>
      {listIterator((variantProperty, _, index) => (
        <Form.Field key={`defaults-${index}`} className="FormField" name="name" style={{ marginBottom: '12' }}>
          <Form.Label className="FormLabel">{variantProperty[0]}</Form.Label>
          <Form.Control asChild>
            <OptionSelector
              value={defaults[variantProperty[0]]}
              options={listToRecord(variantProperty[1].values)}
              onSelect={(value) => {
                onDefaultUpdate(variantProperty[0], value);
              }}
            />
          </Form.Control>
        </Form.Field>
      ))}
    </>
  );
};

interface IComponentReplaceRulesProps {
  replaceRules: VariantReplacements;
  availableVariantProperties: ComponentSetNode["variantGroupProperties"];
  replaceRulesUpdateHandler?: (replaceRules: VariantReplacements) => void;
}

const ComponentReplaceRules: React.FunctionComponent<IComponentReplaceRulesProps> = ({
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

interface IComponentSharedVariantsProps {
  sharedVariants: ISharedComponentVariant[];
  availableVariantNodes: { [nodeId: string]: string };
  availableVariantProperties: ComponentSetNode["variantGroupProperties"];
  variantPropsWithoutDefaults?: string[];
  sharedVariantsUpdateHandler: (sharedVariants: ISharedComponentVariant[]) => void;
}

const ComponentSharedVariants: React.FunctionComponent<IComponentSharedVariantsProps> = ({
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

interface IOptionSelectorProps {
  value: string;
  options: { [key: string]: string };
  disabled?: boolean;
  disabledOptions?: string[];
  disabledReason?: string;
  onSelect?: (value: string) => void;
}

const OptionSelector: React.FunctionComponent<IOptionSelectorProps> = ({ value, options, onSelect, disabled, disabledOptions, disabledReason }) => {
  const { listIterator, setUpdatedList } = useListController(Object.entries(options));

  useEffect(() => {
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

const ExperimentalFeatureBadge: React.FunctionComponent = () => <Badge color={"yellow"} variant={"surface"} ml={"1"}>Lab</Badge>;