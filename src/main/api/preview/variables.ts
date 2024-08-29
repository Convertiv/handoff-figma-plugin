import { isBooleanVariableValue, isNumberVariableValue, isRGBAVariableValue, isRGBVariableValue, isStringVariableValue, isVariableAlias, UiVariable, UIVariableAlias, UiVariableCollection, UiVariableType } from "../../../common/types";
import { setDebug } from "../../../common/utilities";

const debug = setDebug("variables");

export async function getVariableCollections(): Promise<UiVariableCollection[]> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();

  let result: UiVariableCollection[] = [];
  
  for (const collection of collections) {
    const data = await figma.variables.getVariableCollectionByIdAsync(collection.id);
    if (data) {
      const variables: UiVariable[] = await Promise.all(data.variableIds.map(async (variable) => {
        const variableData = await figma.variables.getVariableByIdAsync(variable);
        try {
          return await getUiVariableValues(variableData);
        } catch (error) {
          console.error(error);
          throw error;
        }
      }));

      result.push({
        id: data.id,
        name: data.name,
        modes: data.modes,
        variables,
      });

    } else {
      throw new Error(`Failed to get variable collection with id: ${collection.id}`);
    }
  }

  return result;
}

export async function getUiVariableValues(variable: Variable): Promise<UiVariable> {
  let type: UiVariableType;
  let alias: UIVariableAlias | undefined;
  let valuesByMode: {
    [modeId: string]: VariableValue
  } = {};

  for (const mode in variable.valuesByMode) {
    if (isRGBAVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = getCssRGBAValue(variable.valuesByMode[mode]);
      type = UiVariableType.COLOR;
    } else if (isRGBVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = getCssRGBValue(variable.valuesByMode[mode]);
      type = UiVariableType.COLOR;
    } else if (isVariableAlias(variable.valuesByMode[mode])) {
      const aliasedVariable = await figma.variables.getVariableByIdAsync(variable.valuesByMode[mode].id);
      const aliasedUiVariable = await getUiVariableValues(aliasedVariable);
      alias = {
        id: aliasedUiVariable.id,
        name: aliasedUiVariable.name,
      };
      // TODO: Figure out what the alias should default to when its from a collection with different modes
      valuesByMode[mode] = Object.values(aliasedUiVariable.valuesByMode)[0];
      type = UiVariableType.ALIAS;
    } else if (isStringVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = variable.valuesByMode[mode];
      type = UiVariableType.STRING;
    } else if (isNumberVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = variable.valuesByMode[mode];
      type = UiVariableType.NUMBER;
    } else if (isBooleanVariableValue(variable.valuesByMode[mode])) {
      valuesByMode[mode] = variable.valuesByMode[mode];
      type = UiVariableType.BOOLEAN;
    }
  }

  return {
    id: variable.id,
    name: variable.name,
    description: variable.description,
    hiddenFromPublishing: variable.hiddenFromPublishing,
    valuesByMode,
    type,
    alias,
  }
}

// Return CSS HEX (e.g. #AARRGGBB) value from RGBA object
function getCssRGBAValue(value: RGBA): string {
  return `#${Math.round(value.r * 255).toString(16).padStart(2, '0')}${Math.round(value.g * 255).toString(16).padStart(2, '0')}${Math.round(value.b * 255).toString(16).padStart(2, '0')}${Math.round(value.a * 255).toString(16).padStart(2, '0')}`;
}

function getCssRGBValue(value: RGB): string {
  return `#${Math.round(value.r * 255).toString(16).padStart(2, '0')}${Math.round(value.g * 255).toString(16).padStart(2, '0')}${Math.round(value.b * 255).toString(16).padStart(2, '0')}`;
}