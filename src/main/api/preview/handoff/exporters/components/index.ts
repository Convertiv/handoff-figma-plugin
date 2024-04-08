import * as FigmaTypes from '../../figma/types';
import { getComponentInstanceNamePart } from '../utils';
import { ComponentDefinition, ComponentDefinitionOptions, LegacyComponentDefinition } from '../../types';
import { slugify } from '../../utils';
import { IComponentSetMetadata } from '../../types/plugin';

const groupReplaceRules = (tupleList: [string, string, string][]): { [key: string]: { [key: string]: string } } => {
  const res: { [key: string]: { [key: string]: string } } = {};

  tupleList.forEach(tuple => {
    const variantProp = tuple[0];
    const find = slugify(tuple[1]);
    const replace = tuple[2];

    if (!res[variantProp]) {
      res[variantProp] = {};
    }

    res[variantProp][find] = replace;
  });

  return res;
}

const getComponentSetComponentDefinition = (componentSet: FigmaTypes.ComponentSet): ComponentDefinition | null => {
  const metadata = JSON.parse(
    componentSet.sharedPluginData[`convertiv_handoff_app`][`node_${componentSet.id}_settings`]
  ) as IComponentSetMetadata;

  const id = componentSet.id;
  const name = slugify(metadata.name);

  if (!componentSet.componentPropertyDefinitions) {
    return null;
  }

  const variantProperties = Object.entries(componentSet.componentPropertyDefinitions)
    .map(([variantPropertyName, variantPropertyDefinition]) => {
      return {
        name: variantPropertyName,
        type: variantPropertyDefinition.type,
        default: variantPropertyDefinition.defaultValue,
        options: variantPropertyDefinition.variantOptions ?? [],
      };
    })
    .filter((variantProperty) => variantProperty.type === 'VARIANT');

  return {
    id,
    name,
    group: '', // TODO
    options: {
      shared: {
        defaults: Object.entries(metadata.defaults).reduce((res, [variantProperty, defaultValue]) => {
          return { ...res, ...{ [variantProperty]: slugify(defaultValue) }}
        }, {}),
      },
      exporter: {
        variantProperties: variantProperties.map((variantProp) => variantProp.name),
        sharedComponentVariants: metadata.sharedVariants,
      },
      transformer: {
        cssRootClass: name === 'button' ? 'btn' : name, // TODO
        tokenNameSegments: metadata.tokenNameSegments,
        replace: groupReplaceRules(metadata.replacements),
      },
    },
    parts: metadata.parts.map((part) => ({
      id: slugify(part.name),
      tokens: part.definitions,
    })),
  };
};

const getComponentNodesWithMetadata = (
  componentSet: FigmaTypes.ComponentSet,
  componentsMetadata: ReadonlyMap<string, FigmaTypes.ComponentMetadata>
) => {
  return componentSet.children.map((component) => ({
    node: component,
    metadata: componentsMetadata.get(component.id),
  }));
};

/**
 * Returns the legacy component definition variant property with all associated parameters.
 * @deprecated Will be removed before 1.0.0 release.
 */
const getComponentPropertyWithParams = (variantProperty: string) => {
  const regex = /^([^:]+)(?:\(([^)]+)\))?$/;
  const matches = variantProperty.match(regex);

  if (!matches || matches.length !== 3) {
    return null; // ignore if format is invalid
  }

  const key = matches[1].trim();
  const value = matches[2]?.trim();

  return {
    variantProperty: key,
    params: value ? value.substring(1).split(':').map(param => param.split(/\/(.*)/s).slice(0, 2) as [string, string]) : undefined,
  };
}

/**
 * Returns the new component definition for the provided component set and respective legacy definition.
 * @deprecated Will be removed before 1.0.0 release.
 */
const getComponentDefinitionForLegacyComponentDefinition = (componentSet: FigmaTypes.ComponentSet, legacyDefinition: LegacyComponentDefinition): ComponentDefinition => {
  const supportedVariantProps = [
    ...legacyDefinition?.options?.exporter?.supportedVariantProps?.design ?? [],
    ...legacyDefinition?.options?.exporter?.supportedVariantProps?.layout ?? [],
  ];

  const definitionSupportedVariantProperties = supportedVariantProps.map((variantProp) => variantProp.replace(/ *\([^)]*\) */g, ''));
  const definitionSupportedVariantPropertiesWithShareParams = supportedVariantProps.filter(variantProperty => variantProperty.match((/ *\([^)]*\) */g)));
  
  const variantProperties = Object.entries(componentSet.componentPropertyDefinitions)
    .map(([variantPropertyName, variantPropertyDefinition]) => {
      return {
        name: variantPropertyName,
        type: variantPropertyDefinition.type,
        default: variantPropertyDefinition.defaultValue,
        options: variantPropertyDefinition.variantOptions ?? [],
      };
    })
    .filter((variantProperty) => variantProperty.type === 'VARIANT' && definitionSupportedVariantProperties.includes(variantProperty.name));

  const sharedComponentVariants: ComponentDefinitionOptions["exporter"]["sharedComponentVariants"] = [];

  if (definitionSupportedVariantPropertiesWithShareParams.length > 0) {
    definitionSupportedVariantPropertiesWithShareParams.forEach((item) => {
      const shareDefinition = getComponentPropertyWithParams(item);
      shareDefinition.params.forEach(([searchValue, distinctiveVariantPropertiesStr]) => {
        componentSet.children
          .filter((component) => {
            return slugify(getComponentInstanceNamePart(component.name, shareDefinition.variantProperty) ?? '') === slugify(searchValue);
          })
          .forEach((component) =>
            sharedComponentVariants.push({
              componentId: component.id,
              distinctiveVariantProperties: distinctiveVariantPropertiesStr.split(','),
              sharedVariantProperty: shareDefinition.variantProperty,
            })
          );
      });
    });
  }
    
  return {
    id: componentSet.id,
    name: legacyDefinition.id,
    group: legacyDefinition.group,
    options: {
      shared: {
        defaults: legacyDefinition.options.shared.defaults,
      },
      exporter: {
        variantProperties: variantProperties.map((variantProp) => variantProp.name),
        sharedComponentVariants,
      },
      transformer: {
        cssRootClass: legacyDefinition.options.transformer.cssRootClass,
        tokenNameSegments: legacyDefinition.options.transformer.tokenNameSegments,
        replace: legacyDefinition.options.transformer.replace,
      },
    },
    parts: legacyDefinition.parts,
  };
}

/**
 * Returns the array of component sets that match the search critera of the provided legacy component definition.
 * @deprecated Will be removed before 1.0.0 release.
 */
const getComponentSetsForLegacyComponentDefinition = (
  componentSets: ReadonlyArray<FigmaTypes.ComponentSet>,
  componentSetsMetadata: ReadonlyArray<FigmaTypes.FullComponentMetadata>,
  legacyDefinition: LegacyComponentDefinition
) => {
  // Retrieve the component set with the given name (search)
  const primaryComponentSet = componentSets.find((componentSet) => componentSet.name === legacyDefinition.options.exporter.search);
  // Check if the component set exists
  if (!primaryComponentSet) {
    throw new Error(`No component set found for ${name}`);
  }
  // Locate component set metadata
  const primaryComponentSetMetadata = componentSetsMetadata.find((metadata) => metadata.node_id === primaryComponentSet.id);
  // Find other component sets located within the same containing frame of the found component set
  const releavantComponentSets = primaryComponentSetMetadata
    ? componentSetsMetadata
      .filter(
        (metadata) =>
          metadata.node_id !== primaryComponentSetMetadata.node_id &&
          metadata.containing_frame.nodeId === primaryComponentSetMetadata.containing_frame.nodeId
      )
      .map((meta) => componentSets.find((componentSet) => componentSet.id === meta.node_id))
    : [];
  // Return the result
  return [primaryComponentSet, ...releavantComponentSets];
};