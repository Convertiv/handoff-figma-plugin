import { isVariableAlias, UiVariableCollection } from "../../../common/types";
import { setDebug } from "../../../common/utilities";

const debug = setDebug("variables");

export async function getVariableCollections(): Promise<UiVariableCollection[]> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();

  let result: UiVariableCollection[] = [];
  
  for (const collection of collections) {
    const data = await figma.variables.getVariableCollectionByIdAsync(collection.id);
    if (data) {
      const variables = await Promise.all(data.variableIds.map(async (variable) => {
        const variableData = await figma.variables.getVariableByIdAsync(variable);

        return {
          id: variableData.id,
          name: variableData.name,
          description: variableData.description,
          valuesByMode: variableData.valuesByMode,
          hiddenFromPublishing: variableData.hiddenFromPublishing,
        }
      }));

      // update variables of type VARIABLE_ALIAS to contain the resolved value
      for (const variable of variables) {
        if (variable.valuesByMode) {
          for (const mode in variable.valuesByMode) {
            if (isVariableAlias(variable.valuesByMode[mode])) {
              // Format of the ID is "VariableID:5524:6572"
              const alias = variable.valuesByMode[mode];
              const resolvedVariable = variables.find((v) => v.id === alias.id);
              if (resolvedVariable) {
                variable.valuesByMode[mode] = resolvedVariable.valuesByMode[mode];
              } else {
                const resolvedVariableData = await figma.variables.getVariableByIdAsync(alias.id);
                if (resolvedVariableData) {
                  variable.valuesByMode[mode] = resolvedVariableData.valuesByMode[mode];
                } else {
                  throw new Error(`Failed to get variable with id: ${alias.id}`);
                }
              }
            }
          }
        }
      }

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