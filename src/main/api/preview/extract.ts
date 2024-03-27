import { ComponentInstance, DocumentComponentDefinitions } from './handoff/exporters/components/types';
import extractComponentInstances from './handoff/exporters/components/extractor';
import { ComponentDefinition } from './handoff/types';
import { slugify } from './handoff/utils';
import * as FigmaTypes from './handoff/figma/types';
import { getHandoffMetadata } from '../metadata';

type ComponentTokens = {
  [key: string]: {
    instances: ComponentInstance[];
    definitions: DocumentComponentDefinitions;
  }
}

export const processComponentSet = (node: ComponentSetNode): ComponentTokens => {
  let componentsMetadata = new Map<string, FigmaTypes.ComponentMetadata>();
  node.children.forEach((component) => {
    componentsMetadata.set(component.id, {
      key: component.id,
      name: component.name,
      description: null,
      documentationLinks: [],
    });
  });

  const definition = getComponentSetComponentDefinition(node);
  const components = getComponentNodesWithMetadata(node, componentsMetadata);

  const componentTokens: ComponentTokens = {};
  if (!componentTokens[definition.name]) {
    componentTokens[definition.name] = {
      instances: [],
      definitions: {},
    };
  }

  componentTokens[definition.name].instances = [
    ...componentTokens[definition.name].instances,
    ...extractComponentInstances(components, definition),
  ];

  componentTokens[definition.name].definitions[node.id] = definition;

  return componentTokens;
}

const getComponentNodesWithMetadata = (
  componentSet: ComponentSetNode,
  componentsMetadata: ReadonlyMap<string, FigmaTypes.ComponentMetadata>
) => {
  return componentSet.children.map((component) => {
    return {
      node: component as unknown as FigmaTypes.Component,
      metadata: componentsMetadata.get(component.id),
    };
  });
};

const getComponentSetComponentDefinition = (componentSet: ComponentSetNode): ComponentDefinition | null => {
  const metadata = getHandoffMetadata(componentSet);
  console.log('metadata', metadata);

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
      tokens: part.definitions.map((definition) => ({
        from: definition.from,
        export: definition.export,
      })),
    })),
  };
};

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