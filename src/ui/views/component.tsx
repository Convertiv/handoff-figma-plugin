import React, { useCallback, useMemo } from "react";
import PartsList from "../components/lists/parts";
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import {
  IComponentPart,
  IHandoffComponentNode,
  ISharedComponentVariant,
  ComponentIntegrations,
  VariantDefaults,
  VariantReplacements,
} from '../../common/types';
import { resetHandoffMetadataFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import figmaMessages from "../../common/messages/bus";
import { Tabs } from '@radix-ui/themes';
import TokenPreviewView from "./token-preview";
import { setDebug } from "../../common/utilities";
import { ComponentOptionsView } from "./component-options";
import { arrayContainsArray, flattenNestedStringRecord, generateItemKey, getComponentName } from "../utils";
import { usePluginContext } from "../contexts/plugin-context";

const debug = setDebug(false);

export interface IComponentViewProps {
  component: IHandoffComponentNode;
}

export const ComponentView: React.FunctionComponent<IComponentViewProps> = ({ component }) => {
  const { userPluginSettings } = usePluginContext();

  const tokenNamesUpdateHandler = useCallback((tokenNames: string[]) => {
    debug.log('Token names updated', tokenNames);
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        tokenNameSegments: tokenNames,
      },
    }));
  }, [component]);

  const partsUpdateHandler = useCallback((parts: IComponentPart[]) => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        parts,
      },
    }));
  }, [component]);

  const componentNameUpdateHandler = useCallback((name: string) => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        name,
      },
    }));
  }, [component]);

  const componentCssRootClassUpdateHandler = useCallback(
    (cssRootClass?: string) => {
      figmaMessages.publish(
        setHandoffMetadataFromMain({
          nodeId: component.id,
          metadata: {
            ...component.metadata,
            cssRootClass,
          },
        })
      );
    },
    [component]
  );

  const componentDefaultsUpdateHandler = useCallback(
    (defaults: VariantDefaults) => {
      figmaMessages.publish(
        setHandoffMetadataFromMain({
          nodeId: component.id,
          metadata: {
            ...component.metadata,
            defaults,
          },
        })
      );
    },
    [component]
  );

  const componentReplaceRulesUpdateHandler = useCallback(
    (replacements: VariantReplacements) => {
      figmaMessages.publish(
        setHandoffMetadataFromMain({
          nodeId: component.id,
          metadata: {
            ...component.metadata,
            replacements,
          },
        })
      );
    },
    [component]
  );

  const componentSharedVariantsUpdateHandler = useCallback(
    (sharedVariants: ISharedComponentVariant[]) => {
      figmaMessages.publish(
        setHandoffMetadataFromMain({
          nodeId: component.id,
          metadata: {
            ...component.metadata,
            sharedVariants,
          },
        })
      );
    },
    [component]
  );

  const componentResetHandler = useCallback(() => {
    figmaMessages.publish(resetHandoffMetadataFromMain({
      nodeId: component.id,
    }));
  }, [component]);

  const componentIntegrationHandler = useCallback(
    (integrationName: string): { success: boolean; message?: string } => {
      try {
        if (integrationName === '') {
          figmaMessages.publish(
            setHandoffMetadataFromMain({
              nodeId: component.id,
              metadata: {
                ...component.metadata,
                integration: integrationName,
              },
            })
          );

          return { success: true };
        }

        const integration = (JSON.parse(userPluginSettings.integrations) as ComponentIntegrations).components.filter(
          (recipe) => recipe.name === integrationName
        )[0];

        if (!integration) {
          return {
            success: false,
            message: `Unable to load selected component integration: ${integrationName}`,
          };
        }

        const errors: string[] = [];
        let componentIsCompatible = false;

        integration.recipes?.forEach((recipe) => {
          if (componentIsCompatible) {
            return;
          }

          console.log('[debug]', integration);

          const recipeCssRootClass = recipe.cssRootClass || integration.common?.cssRootClass || '';
          const recipeParts = recipe.parts || integration.common?.parts || [];
          const recipeDefaults = recipe.defaults || {};
          const recipeReplaceRules = recipe.replaceRules || {};
          const recipeTokenNameSegments = recipe.tokenNameSegments || [];
          const recipeRequiredVariantProps = recipe.require?.variantProps;
          const recipeRequiredVariantValues = recipe.require?.variantValues;

          const variantGroupProperties = Object.keys(component.variantGroupProperties);

          // Validate if variant properties are compatible
          const isCompatible =
            recipeRequiredVariantProps?.every((prop) => variantGroupProperties.includes(prop)) ?? true;

          if (!isCompatible) {
            errors.push(
              `This Figma component is not compatible with the "${
                integration.name
              }" integration recipe. The following variant properties required by the recipe were not found: ${recipeRequiredVariantProps.join(
                ', '
              )}`
            );
            return;
          }

          // Validate if variant property values are compatible
          if (recipeRequiredVariantValues) {
            for (const prop in recipeRequiredVariantValues) {
              const requiredVariantValues = recipeRequiredVariantValues[prop];

              if (!requiredVariantValues) {
                continue;
              }

              const componentVariantValues = component.variantGroupProperties[prop]?.values ?? [];

              if (!arrayContainsArray(componentVariantValues, requiredVariantValues)) {
                errors.push(
                  `This Figma component is not compatible with the "${
                    integration.name
                  }" integration recipe. The '${prop}' variant property does not have one of the required values: ${requiredVariantValues.join(
                    ', '
                  )}`
                );
                return;
              }
            }
          }

          // Publish metadata if all validations pass
          console.log('[debug]', {
            nodeId: component.id,
            metadata: {
              ...component.metadata,
              name: integration.name,
              cssRootClass: recipeCssRootClass,
              parts: recipeParts?.map((name) => ({ key: generateItemKey(), name, definitions: [] })) ?? [],
              replacements: flattenNestedStringRecord(recipeReplaceRules ?? {}),
              tokenNameSegments: recipeTokenNameSegments,
              defaults: recipeDefaults,
            },
          });

          figmaMessages.publish(
            setHandoffMetadataFromMain({
              nodeId: component.id,
              metadata: {
                ...component.metadata,
                name: integration.name,
                cssRootClass: recipeCssRootClass,
                parts: recipeParts?.map((name) => ({ key: generateItemKey(), name, definitions: [] })) ?? [],
                replacements: flattenNestedStringRecord(recipeReplaceRules ?? {}),
                tokenNameSegments: recipeTokenNameSegments,
                defaults: recipeDefaults,
                integration: integration.name,
              },
            })
          );

          componentIsCompatible = true;
          return;
        });

        if (!componentIsCompatible) {
          return {
            success: false,
            message: `Component ${component.id} is not compatible with any of the recipes for ${
              integration.name
            }. Details: ${errors.join('; ')}`,
          };
        }

        return { success: true };
      } catch (error) {
        console.error('Error parsing or processing recipe:', error);
        return { success: false, message: 'Error processing recipe configuration.' };
      }
    },
    [component]
  );

  const componentRemoveHandler = useCallback(() => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        exposed: false,
      },
    }));
  }, [component]);

  // Generate unique keys for parts and store them in the metadata.
  // This helps with React redraws when parts are updated.
  const parts = useMemo(() => {
    return component.metadata.parts.map((part) => {
      return {
        ...part,
        key: part.key ?? generateItemKey(),
      };
    });
  }, [component.metadata.parts]);

  return (
    <>
      <h2>
        {getComponentName(component)}
      </h2>
      <p>{component.description}</p>
      <Tabs.Root orientation="horizontal" defaultValue="parts" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="parts"><LayersTwoIcon/>Parts</Tabs.Trigger>
          <Tabs.Trigger value="options"><SettingsSliderThreeIcon/>Options</Tabs.Trigger>
          <Tabs.Trigger value="tokens" disabled={!(component.metadata.tokenNameSegments?.length > 0)}><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
          <Tabs.Content value="parts">
            <PartsList
              component={component}
              parts={parts}
              partsUpdateHandler={partsUpdateHandler}
            />
          </Tabs.Content>
          <Tabs.Content value="options">
            <ComponentOptionsView
              component={component}
              tokenNamesUpdateHandler={tokenNamesUpdateHandler}
              componentNameUpdateHandler={componentNameUpdateHandler}
              componentCssRootClassUpdateHandler={componentCssRootClassUpdateHandler}
              componentDefaultsUpdateHandler={componentDefaultsUpdateHandler}
              componentReplaceRulesUpdateHandler={componentReplaceRulesUpdateHandler}
              componentSharedVariantsUpdateHandler={componentSharedVariantsUpdateHandler}
              componentResetHandler={componentResetHandler}
              componentIntegrationHandler={componentIntegrationHandler}
              componentRemoveHandler={componentRemoveHandler}
            />
          </Tabs.Content>
          <Tabs.Content value="tokens" className="code-preview-wrapper">
            <TokenPreviewView component={component} />
          </Tabs.Content>
        </Tabs.Root>
    </>
  )
};

export default ComponentView;