import React, { useState } from "react";
import { Table, Tabs, ContextMenu } from '@radix-ui/themes';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import useRpcCall from "../hooks/useRpcCall";
import { getVariableCollectionFromMain } from "../../common/messages/definitions";
import VariableTokenPreviewView from "./variable-token-preview";
import { ReactComponent as HashtagIcon } from '../assets/icons/hashtag.svg';
import { ReactComponent as ColorsIcon } from '../assets/icons/colors.svg';
import { ReactComponent as TextIcon } from '../assets/icons/text.svg';
import { ReactComponent as SearchIcon } from '../assets/icons/search.svg';
import { isUiVariableAlias, UiVariableAlias, UiVariableType, UiVariableValue } from "../../common/types";

export type IVariableCollectionProps = {
  id: string;
};

export const VariableCollection: React.FunctionComponent<IVariableCollectionProps> = ({ id }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchVisible, setSearchVisible] = useState(false);
  const collection = useRpcCall(getVariableCollectionFromMain, { collectionId: id }, []);

  if (!collection) {
    return <p>Loading...</p>;
  }
  
  // Only apply filter if search is visible
  const filteredVariables = searchVisible
    ? collection.variables.filter(variable =>
        variable.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : collection.variables;

  const toggleSearch = () => {
    setSearchVisible(!searchVisible);
    if (searchVisible) {
      setSearchTerm(""); // Clear search term when hiding search
    }
  };

  return (
    <div>
      <h2 className="breadcrumbTitle"><span>Variables</span> / <span>{collection.name}</span></h2>
      <Tabs.Root orientation="horizontal" defaultValue="variables" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="variables"><LayersTwoIcon/>Variables</Tabs.Trigger>
          <Tabs.Trigger value="code"><BracketsIcon/>Code</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="variables">
          <div className="searchContainer">
            <div>
              {searchVisible && (
                <div>
                  <input
                    type="text"
                    placeholder="Search variables..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="searchInput"
                    autoFocus
                  />
                  <p className="searchResults">
                    {filteredVariables.length} variable{filteredVariables.length !== 1 ? 's' : ''} found
                  </p>
                </div>
              )}
            </div>
            <SearchIcon onClick={toggleSearch} />
          </div>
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
              {(() => {
                const categorizedVariables = filteredVariables.reduce<Record<string, (typeof filteredVariables[number] & { displayName: string })[]>>((acc, variable) => {
                  const parts = variable.name.split('/');
                  const category = parts.length > 1 ? parts.slice(0, -1).join('/') : 'Uncategorized';
                  const name = parts[parts.length - 1];
                  
                  if (!acc[category]) {
                    acc[category] = [];
                  }
                  acc[category].push({...variable, displayName: name});
                  return acc;
                }, {});

                const sortedCategories = Object.entries(categorizedVariables).sort(([a], [b]) => {
                  if (a === 'Uncategorized') return -1;
                  if (b === 'Uncategorized') return 1;
                  return a.localeCompare(b);
                });

                return sortedCategories.map(([category, variables]) => (
                  <React.Fragment key={category}>
                    {category !== 'Uncategorized' && (
                      <Table.Row className="categoryName">
                        <Table.Cell colSpan={collection.modes.length + 1}>
                          <h3>{category.split('/').map((part, index) => (
                            <span key={index}>{part}</span>
                          )).reduce((prev, curr) => <>{prev} / {curr}</>)}</h3>
                        </Table.Cell>
                      </Table.Row>
                    )}
                    {variables.map((variable) => (
                      <ContextMenu.Root>
                        <ContextMenu.Trigger>
                          <Table.Row key={variable.name}>
                            <Table.Cell>
                              <div>
                                <VariableType value={variable.valuesByMode[collection.modes[0].modeId]} />
                                <p>
                                  {variable.displayName}
                                </p>
                              </div>
                            </Table.Cell>
                            {collection.modes.map((mode) => (
                              <Table.Cell key={mode.modeId}>
                                <VariableValue value={variable.valuesByMode[mode.modeId]} />
                              </Table.Cell>
                            ))}
                          </Table.Row>
                        </ContextMenu.Trigger>
                        <ContextMenu.Content>
                          <ContextMenu.Item onSelect={() => navigator.clipboard.writeText(variable.name)}>
                            Copy Variable Name
                          </ContextMenu.Item>
                          {collection.modes.map((mode) => (
                            <ContextMenu.Item 
                              key={mode.modeId} 
                              onSelect={() => navigator.clipboard.writeText(JSON.stringify(variable.valuesByMode[mode.modeId]))}>
                              Copy {mode.name} Value
                            </ContextMenu.Item>
                          ))}
                        </ContextMenu.Content>
                      </ContextMenu.Root>
                    ))}
                  </React.Fragment>
                ));
              })()}
            </Table.Body>
          </Table.Root>
        </Tabs.Content>
        <Tabs.Content value="code" className="code-preview-wrapper">
          <VariableTokenPreviewView id={id} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

type IVariableValueProps = {
  value: UiVariableValue | UiVariableAlias;
};

const VariableValue: React.FunctionComponent<IVariableValueProps> = ({ value }) => {
  if (!isUiVariableAlias(value)) {
    switch (value.type) {
      case UiVariableType.COLOR:
        return <div><span className="colorPreview" style={{ backgroundColor: value.value }}></span><p>{value.value}</p></div>;
        break;
      case UiVariableType.BOOLEAN:
        return <p>{value.value}</p>;
      case UiVariableType.NUMBER:
        return <p>{value.value}</p>;
      case UiVariableType.STRING:
        return <p>{value.value}</p>;
      default:
        throw new Error(`Unknown variable ${value}`);
    }
  } else {
    return <div className="aliasPreview"><p>{value.name}</p></div>
  }
}

const VariableType: React.FunctionComponent<IVariableValueProps> = ({ value }) => {
  if (isUiVariableAlias(value)) {
    return <HashtagIcon />;
  } else {
    switch (value.type) {
      case UiVariableType.COLOR:
        return <ColorsIcon />;
      case UiVariableType.BOOLEAN:
        return <HashtagIcon />;
      case UiVariableType.NUMBER:
        return <HashtagIcon />;
      case UiVariableType.STRING:
        return <TextIcon />;
      default:
        throw new Error(`Unknown variable type.`);
    }
  }
}