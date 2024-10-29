import { isBooleanVariableValue, isNumberVariableValue, isRGBAVariableValue, isRGBVariableValue, isStringVariableValue, isVariableAlias, UiVariable, UiVariableType, UiVariableCollectionsList, UiVariableValuesByMode, isUiVariableAlias, IUserPluginSettings } from "../../../common/types";
import { setDebug } from "../../../common/utilities";
import { getUserPluginSettings } from "../settings";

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

export async function getVariableCollection(id: string, settings: VariableSettings) {

  const collection = await figma.variables.getVariableCollectionByIdAsync(id);
  if (collection) {
    const variables: UiVariable[] = await Promise.all(collection.variableIds.map(async (variable) => {
      const variableData = await figma.variables.getVariableByIdAsync(variable);
      try {
        return await getUiVariableValues(variableData, settings);
      } catch (error) {
        debug.error(error);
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

export type VariableSettings = Pick<IUserPluginSettings, 'useVariableAlias' | 'addVariableFallback' | 'variablesColorMode' | 'variablesUnit'>;

export async function getUiVariableValues(variable: Variable, settings: VariableSettings): Promise<UiVariable> {
  let valuesByMode: UiVariableValuesByMode = {};

  for (const mode in variable.valuesByMode) {
    if (isRGBAVariableValue(variable.valuesByMode[mode])) {
      const rgbaValue = variable.valuesByMode[mode] as RGBA;
      valuesByMode[mode] = {
        value: settings.variablesColorMode === 'hex' ? getCssRGBAHexValue(rgbaValue) : getCssRGBAValue(rgbaValue),
        type: UiVariableType.COLOR,
      };
    } else if (isRGBVariableValue(variable.valuesByMode[mode])) {
      const rgbValue = variable.valuesByMode[mode] as RGB;
      valuesByMode[mode] = {
        value: settings.variablesColorMode === 'hex' ? getCssRGBHexValue(rgbValue) : getCssRGBValue(rgbValue),
        type: UiVariableType.COLOR
      };
    } else if (isVariableAlias(variable.valuesByMode[mode])) {
      const aliasValue = variable.valuesByMode[mode] as VariableAlias;
      const aliasedVariable = await figma.variables.getVariableByIdAsync(aliasValue.id);
      const aliasedUiVariable = await getUiVariableValues(aliasedVariable, settings);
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
        value: `'${String(variable.valuesByMode[mode])}'`,
        type: UiVariableType.STRING,
      };
    } else if (isNumberVariableValue(variable.valuesByMode[mode])) {
      let value: string;
      const variableNumericValue = variable.valuesByMode[mode] as number;

      // Variable scopes array should not include any of these
      const nonTransformableScopes = ['OPACITY', 'FONT_WEIGHT', 'LINE_HEIGHT', 'EFFECT_FLOAT'];
      const shouldTransform = !nonTransformableScopes.some(scope => {
        return variable.scopes[0].includes(scope);
      });

      if (!shouldTransform) {
        value = String(variableNumericValue);
      } else {
        switch (settings.variablesUnit) {
          case 'rem':
            value = getCssVariableRemValue(variableNumericValue, 16);
            break;
          case 'px':
            value = getCssVariablePxValue(variableNumericValue);
            break;
          default:
            value = String(variableNumericValue);
        }
      }
      
      valuesByMode[mode] = {
        value,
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
function getCssRGBAHexValue(value: RGBA): string {
  const r = Math.round(value.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(value.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(value.b * 255).toString(16).padStart(2, '0');
  const a = Math.round(value.a * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}${a}`;
}

function getCssRGBAValue(value: RGBA): string {
  // Round to two decimal places
  const r = Math.round(value.r * 100) / 100;
  const g = Math.round(value.g * 100) / 100;
  const b = Math.round(value.b * 100) / 100;
  const a = Math.round(value.a * 100) / 100;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function getCssRGBHexValue(value: RGB): string {
  const r = Math.round(value.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(value.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(value.b * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function getCssRGBValue(value: RGB): string {
  // Round to two decimal places
  const r = Math.round(value.r * 100) / 100;
  const g = Math.round(value.g * 100) / 100;
  const b = Math.round(value.b * 100) / 100;
  return `rgb(${r}, ${g}, ${b})`;
}

function getCssVariableRemValue(value: number, base: number): string {
  // Round to two decimal places
  const rem = Math.round(value / base * 100) / 100;
  return `${rem}rem`;
}

function getCssVariablePxValue(value: number): string {
  return `${value}px`;
}

export async function getVariableCollectionCss(id: string) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const userSettings = await getUserPluginSettings();
  const useVariableAlias = userSettings.useVariableAlias ?? true;
  const addVariableFallback = userSettings.addVariableFallback ?? false;
  const variablesColorMode = userSettings.variablesColorMode ?? 'hex';
  const variablesUnit = userSettings.variablesUnit ?? 'px';

  const allModes = new Map<string, string>();
  for (const collection of collections) {
    for (const mode of collection.modes) {
      allModes.set(mode.modeId, mode.name);
    }
  }

  const collection = await getVariableCollection(id, {
    useVariableAlias,
    addVariableFallback,
    variablesColorMode,
    variablesUnit,
  });

  let css: string = `/* ${collection.name} Variables */ \n`;


  for (const mode of collection.modes) {
    if (collection.modes.length > 1) {
      css += `[data-mode="${mode.name}"] { \n`;
    } else {
      css += `:root { \n`;
    }

    for (const variable of collection.variables) {
      const modeValue = variable.valuesByMode[mode.modeId];
      if (!isUiVariableAlias(modeValue)) {
        css += `  ${cssVariableName(variable.name)}: ${modeValue.value};\n`;
      } else {
        // Use value or alias depending on settings
        const value = !useVariableAlias ? modeValue.value : `var(${cssVariableName(modeValue.name)}${addVariableFallback ? `, ${modeValue.value}` : ''})`;

        // TODO: figure out how to handle mixed-mode aliases
        css += `  ${cssVariableName(variable.name)}: ${value};\n`;
      }
    }

    css += '}\n\n';
  };


  return {
    css,
  };
}

export async function getAllVariableCollectionsCss() {
  const collections = await getVariableCollections();
  const css = await Promise.all(collections.map(async (collection) => {
    return await getVariableCollectionCss(collection.id);
  }));

  return {
    css: css.map((c) => c.css).join('\n\n'),
  };
}

function cssVariableName(name: string): string {
  // Remove square brackets from name
  name = name.replace(/\[|\]/g, '');
  // Convert spaces or slashes with dashes, lowercase everything
  name = name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();

  return `--${name}`;
}