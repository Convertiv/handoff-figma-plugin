import React from "react";
import { UiVariableCollection } from "../../common/types";
import { Table } from '@radix-ui/themes';

export type IVariableCollectionProps = {
  collection: UiVariableCollection;
};

export const VariableCollection: React.FunctionComponent<IVariableCollectionProps> = ({ collection }) => {
  
  return (
    <div>
      <p>{ collection.name }</p>      
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
            {collection.modes.map((mode) => (
              <Table.ColumnHeaderCell key={mode.modeId}>{mode.name}</Table.ColumnHeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {collection.variables.map((variable) => (
            <Table.Row key={variable.name}>
              <Table.Cell>{variable.name}</Table.Cell>
              {collection.modes.map((mode) => (
                <Table.Cell key={mode.modeId}>{String(variable.valuesByMode[mode.modeId])}</Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}