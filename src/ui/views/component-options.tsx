import React from "react";
import { ReactComponent as SquareGridIcon } from '../assets/icons/square-grid.svg';
import * as Form from '@radix-ui/react-form';
import * as Badge from './badges';
import TokenStructuresList from "../components/lists/token-structures";
import { IHandoffComponentNode, ISharedComponentVariant, VariantDefaults, VariantReplacements } from "../../common/types";
import useRpcCall from "../hooks/useRpcCall";
import { getAllTokenNameSegmentsFromMain, getVariantNodes } from "../../common/messages/definitions";
import { ButtonWithConfirmation } from "../components/button-with-confirmation";
import { getKeyOfValue, valuesMatch, slugify } from "../utils";
import { usePluginContext } from "../contexts/plugin-context";
import { ComponentDefaults } from "./component-defaults";
import { ComponentReplaceRules } from "./component-replace-rules";
import { ComponentSharedVariants } from "./component-shared-variants";
import { ComponentIntegration } from "./component-integration";

export interface IComponentOptionsViewProps {
  component: IHandoffComponentNode;
  tokenNamesUpdateHandler: (tokenNames: string[]) => void;
  componentNameUpdateHandler: (name: string) => void;
  componentCssRootClassUpdateHandler: (cssRootClass: string) => void;
  componentDefaultsUpdateHandler: (defaults: VariantDefaults) => void;
  componentReplaceRulesUpdateHandler: (replacements: VariantReplacements) => void;
  componentSharedVariantsUpdateHandler: (sharedVariants: ISharedComponentVariant[]) => void;
  componentResetHandler: () => void;
  componentIntegrationHandler: (recipeId: string) => { success: boolean; message?: string };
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
  componentIntegrationHandler,
  componentRemoveHandler,
}) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties, [component]);
  const variantNodes = useRpcCall(getVariantNodes, { componentSetId: component.id }, [component]);
  const [componentName, setComponentName] = React.useState<string>(component.metadata.name);
  const [componentCssRootClass, setComponentCssRootClass] = React.useState<string>(component.metadata.cssRootClass ?? '');
  const [defaults, setDefaults] = React.useState(component.metadata.defaults);
  const [replaceRules, setReplaceRules] = React.useState(component.metadata.replacements ?? []);
  const [sharedVariants, setSharedVariants] = React.useState(component.metadata.sharedVariants);
  const [integration, setIntegration] = React.useState(component.metadata.integration);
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

  React.useEffect(() => {
    const metadata = component.metadata;
    !valuesMatch(metadata.cssRootClass, componentCssRootClass) && setComponentCssRootClass(metadata.cssRootClass ?? '');
    !valuesMatch(metadata.defaults, defaults) && setDefaults(metadata.defaults);
    !valuesMatch(metadata.replacements, replaceRules) && setReplaceRules(metadata.replacements ?? []);
    !valuesMatch(metadata.sharedVariants, sharedVariants) && setSharedVariants(metadata.sharedVariants);
    !valuesMatch(metadata.integration, integration) && setIntegration(metadata.integration);
  }, [component.metadata]);

  const useExperimentalFeatures = React.useMemo(() => userPluginSettings.useExperimentalFeatures, [userPluginSettings]);
  const useIntegrationRecipes = React.useMemo(
    () => userPluginSettings.useExperimentalFeatures && !!userPluginSettings.integrations,
    [userPluginSettings]
  );

  return (
    <>
      {useIntegrationRecipes && (
        <div className="option-row">
          <div>
            <h5>
              Integration <Badge.Lab />
            </h5>
            <p style={{ marginBottom: '14' }}>Easily prepare the component for integration by selecting any supported integration recipe.</p>
          </div>
          <div>
            <ComponentIntegration value={integration} componentIntegrationHandler={componentIntegrationHandler} key={getKeyOfValue(integration)} />
          </div>
        </div>
      )}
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
          <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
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
          </Form.Root>
        </div>
      </div>
      {useExperimentalFeatures && (
        <>
          <div className="option-row">
            <div>
              <h5>
                Root CSS Selector <Badge.Lab />
              </h5>
              <p style={{ marginBottom: '14' }}>Class selector that contains the generated CSS variables.</p>
            </div>
            <div>
              <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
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
              </Form.Root>
            </div>
          </div>
          <div className="option-row">
            <div>
              <h5>
                Defaults <Badge.Lab />
              </h5>
              <p style={{ marginBottom: '14' }}>Specify default values for Figma variant properties to omit them from generated token names.</p>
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
                Replace rules <Badge.Lab />
              </h5>
              <p style={{ marginBottom: '14' }}>Replace variant property values with custom ones.</p>
            </div>
            <div>
              <ComponentReplaceRules
                key={getKeyOfValue(replaceRules)}
                replaceRules={replaceRules}
                availableVariantProperties={getAvailableVariantProperties()}
                replaceRulesUpdateHandler={componentReplaceRulesUpdateHandler}
              />
            </div>
          </div>
          {variantNodes && (
            <div className="option-row">
              <div>
                <h5>
                  Shared Variants <Badge.Lab />
                </h5>
                <p style={{ marginBottom: '14' }}>Select nodes representing variants that should be shared across other variant types.</p>
              </div>
              <div>
                <ComponentSharedVariants
                  key={getKeyOfValue(sharedVariants)}
                  sharedVariants={sharedVariants}
                  availableVariantNodes={variantNodes}
                  availableVariantProperties={getAvailableVariantProperties()}
                  variantPropsWithoutDefaults={getVariantPropsWithoutDefaults()}
                  sharedVariantsUpdateHandler={componentSharedVariantsUpdateHandler}
                />
              </div>
            </div>
          )}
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
    </>
  );
};