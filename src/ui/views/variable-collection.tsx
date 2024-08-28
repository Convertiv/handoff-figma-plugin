import React from "react";
import { UiVariableCollection } from "../../common/types";

export type IVariableCollectionProps = {
  collection: UiVariableCollection;
};

export const VariableCollection: React.FunctionComponent<IVariableCollectionProps> = ({ collection }) => {
  
  return (
    <div>
      <p>{ collection.name }</p>      
      <table className="variables-table">
        <thead>
          <tr>
            <th>Name</th>
            { collection.modes.map((mode) => (
              <th key={mode.modeId}>{mode.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          { collection.variables.map((variable) => (
            <tr key={variable.name}>
              <td>{variable.name}</td>
              { collection.modes.map((mode) => (
                <td key={mode.modeId}>{String(variable.valuesByMode[mode.modeId])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}