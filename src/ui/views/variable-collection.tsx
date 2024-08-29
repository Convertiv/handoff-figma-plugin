import React from "react";
import { Table, Tabs } from '@radix-ui/themes';
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import useRpcCall from "../hooks/useRpcCall";
import { getVariableCollectionFromMain } from "../../common/messages/definitions";
import VariableTokenPreviewView from "./variable-token-preview";
import { ReactComponent as HashtagIcon } from '../assets/icons/hashtag.svg';
import { isUiVariableAlias, UiVariableAlias, UiVariableType } from "../../common/types";

export type IVariableCollectionProps = {
  id: string;
};

export const VariableCollection: React.FunctionComponent<IVariableCollectionProps> = ({ id }) => {
  const collection = useRpcCall(getVariableCollectionFromMain, { collectionId: id }, []);

  if (!collection) {
    return <p>Loading...</p>;
  }
  
  return (
    <div>
      <h2><span>Variables</span> / {collection.name}</h2>
      <Tabs.Root orientation="horizontal" defaultValue="variables" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="variables"><LayersTwoIcon/>Variables</Tabs.Trigger>
          <Tabs.Trigger value="options"><SettingsSliderThreeIcon/>Options</Tabs.Trigger>
          <Tabs.Trigger value="code"><BracketsIcon/>Code</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="variables">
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
                  <Table.Cell>
                    <div>
                      <HashtagIcon /><p>{variable.name}</p>
                    </div>
                  </Table.Cell>
                  {collection.modes.map((mode) => (
                    <Table.Cell key={mode.modeId}>
                      <VariableValue type={variable.type} value={variable.valuesByMode[mode.modeId]} />
                    </Table.Cell>
                  ))}
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Tabs.Content>
        <Tabs.Content value="options">
          <p>Options to be added here.</p>
        </Tabs.Content>
        <Tabs.Content value="code" className="code-preview-wrapper">
          <VariableTokenPreviewView id={id} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

type IVariableValueProps = {
  value: string | UiVariableAlias;
  type: UiVariableType;
};

const VariableValue: React.FunctionComponent<IVariableValueProps> = ({ value, type}) => {
  if (!isUiVariableAlias(value)) {
    switch (type) {
      case UiVariableType.COLOR:
        return <div><span className="colorPreview" style={{ backgroundColor: value }}></span><p>{value}</p></div>;
        break;
      case UiVariableType.BOOLEAN:
        return <p>{value}</p>;
        break;
      case UiVariableType.NUMBER:
        return <p>{value}</p>;
        break
      case UiVariableType.STRING:
        return <p>{value}</p>;
        break;
      default:
        throw new Error(`Unknown variable type: ${type}`);
    }
  } else {
    return <div className="aliasPreview"><p>{value.name}</p></div>
  }
}