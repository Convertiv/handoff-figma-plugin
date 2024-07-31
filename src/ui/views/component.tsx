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
import { findFirstCompatibleRecipe, flattenNestedStringRecord, generateItemKey, getComponentName } from "../utils";
import { usePluginContext } from "../contexts/plugin-context";
import { isExportable } from "../../main/api/preview/handoff/exporters/utils";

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
    const normalizedParts = parts.map(part => {
      let exported = [];

      for (const definition of part.definitions) {
        definition.export = definition.export.filter(e => !exported.includes(e) && isExportable(e));
        exported = [...exported, ...definition.export];
      }

      return part;
    });

    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        parts: normalizedParts,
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

        const result = findFirstCompatibleRecipe(component, integration);

        if (!result || !result.recipe) {
          return {
            success: false,
            message: `Component ${component.id} is not compatible with any of the recipes for ${
              integration.name
            }. Details: ${result?.errors.join('; ')}`,
          };
        }

        figmaMessages.publish(
          setHandoffMetadataFromMain({
            nodeId: component.id,
            metadata: {
              ...component.metadata,
              name: integration.name,
              cssRootClass: result.recipe.cssRootClass,
              parts:
                result.recipe.parts?.map((part) => ({
                  key: generateItemKey(),
                  name: typeof part === 'string' ? part : part.name,
                  definitions: [],
                })) ?? [],
              replacements: flattenNestedStringRecord(result.recipe.replaceRules ?? {}),
              tokenNameSegments: result.recipe.tokenNameSegments,
              defaults: result.recipe.defaults,
              integration: integration.name,
            },
          })
        );

        return { success: true };
      } catch (error) {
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