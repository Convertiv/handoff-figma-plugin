import { isBooleanVariableValue, isNumberVariableValue, isRGBAVariableValue, isRGBVariableValue, isStringVariableValue, isVariableAlias, UiVariable, UiVariableType, UiVariableCollectionsList, UiVariableValuesByMode, isUiVariableAlias, UiVariableValue } from "../../../common/types";
import { setDebug } from "../../../common/utilities";

const debug = setDebug("variables");

export async function getVariableCollections(): Promise<UiVariableCollectionsList> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();

  return collections.map((collection) => {
    return {
      id: collection.id,
      name: collection.name,
    };
  });
}

export async function getVariableCollection(id: string) {
  const collection = await figma.variables.getVariableCollectionByIdAsync(id);
  if (collection) {
    const variables: UiVariable[] = await Promise.all(collection.variableIds.map(async (variable) => {
      const variableData = await figma.variables.getVariableByIdAsync(variable);
      try {
        return await getUiVariableValues(variableData);
      } catch (error) {
        console.error(error);
        throw error;
      }
    }));

    return {
      id: collection.id,
      name: collection.name,
      modes: collection.modes,
      variables,
    };

  } else {
    throw new Error(`Failed to get variable collection with id: ${id}`);
  }
}

export async function getUiVariableValues(variable: Variable): Promise<UiVariable> {
  let valuesByMode: UiVariableValuesByMode = {};

  for (const mode in variable.valuesByMode) {
    if (isRGBAVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = {
        value: getCssRGBAValue(variable.valuesByMode[mode]),
        type: UiVariableType.COLOR,
      };
    } else if (isRGBVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = {
        value: getCssRGBValue(variable.valuesByMode[mode]),
        type: UiVariableType.COLOR
      };
    } else if (isVariableAlias(variable.valuesByMode[mode])) {
      const aliasedVariable = await figma.variables.getVariableByIdAsync(variable.valuesByMode[mode].id);
      const aliasedUiVariable = await getUiVariableValues(aliasedVariable);
      const alias = {
        id: aliasedUiVariable.id,
        name: aliasedUiVariable.name,
        value: String(Object.values(aliasedUiVariable.valuesByMode)[0].value),
      };
      // TODO: Figure out what the alias should default to when its from a collection with different modes
      valuesByMode[mode] = {
        ...alias,
        type: UiVariableType.ALIAS,
      };
    } else if (isStringVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = {
        value: String(variable.valuesByMode[mode]),
        type: UiVariableType.STRING,
      };
    } else if (isNumberVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = {
        value: String(variable.valuesByMode[mode]),
        type: UiVariableType.NUMBER,
      };
    } else if (isBooleanVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = {
        value: String(variable.valuesByMode[mode]),
        type: UiVariableType.BOOLEAN,
      };
    }
  }

  return {
    id: variable.id,
    name: variable.name,
    description: variable.description,
    hiddenFromPublishing: variable.hiddenFromPublishing,
    valuesByMode,
  }
}

// Return CSS HEX (e.g. #AARRGGBB) value from RGBA object
function getCssRGBAValue(value: RGBA): string {
  const r = Math.round(value.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(value.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(value.b * 255).toString(16).padStart(2, '0');
  const a = Math.round(value.a * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}${a}`;
}

function getCssRGBValue(value: RGB): string {
  const r = Math.round(value.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(value.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(value.b * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

export async function getVariableCollectionCss(id: string) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const allModes = new Map<string, string>();
  for (const collection of collections) {
    for (const mode of collection.modes) {
      allModes.set(mode.modeId, mode.name);
    }
  }
  let css: string = '\n /* Variables */ \n';
  css += ':root { \n';

  const collection = await getVariableCollection(id);
  for (const variable of collection.variables) {
    for (const mode in variable.valuesByMode) {
      if (!isUiVariableAlias(variable.valuesByMode[mode])) {
        css += `  ${cssVariableName(variable.name, allModes.get(mode))}: ${variable.valuesByMode[mode].value};\n`;
      } else {
        const alias = variable.valuesByMode[mode];
        // TODO: figure out how to handle mixed-mode aliases
        css += `  ${cssVariableName(variable.name, allModes.get(mode))}: var(${cssVariableName(alias.name, 'TODO')});\n`;
      }
    }
  };

  css += '}\n';

  return {
    css,
  };
}

function cssVariableName(name: string, mode: string): string {
  // Convert spaces or slashes with dashes, lowercase everything

  name = name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  mode = mode.toLowerCase();

  return `--${name}-${mode}`;
}