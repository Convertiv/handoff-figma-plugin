import React, { useState } from "react";
import { Table, Tabs, ContextMenu, Select, Tooltip } from '@radix-ui/themes';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import useRpcCall from "../hooks/useRpcCall";
import { getVariableCollectionFromMain } from "../../common/messages/definitions";
import VariableTokenPreviewView from "./variable-token-preview";
import { ReactComponent as BooleanIcon } from '../assets/icons/boolean.svg';
import { ReactComponent as ColorsIcon } from '../assets/icons/colors.svg';
import { ReactComponent as HashtagIcon } from '../assets/icons/hashtag.svg';
import { ReactComponent as TextIcon } from '../assets/icons/text.svg';
import { ReactComponent as SearchIcon } from '../assets/icons/search.svg';
import { isUiVariableAlias, UiVariableAlias, UiVariableType, UiVariableValue } from "../../common/types";

export type IVariableCollectionProps = {
  id: string;
};

export const VariableCollection: React.FunctionComponent<IVariableCollectionProps> = ({ id }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchVisible, setSearchVisible] = useState(false);
  const [selectedType, setSelectedType] = useState<UiVariableType | 'all'>('all');
  const collection = useRpcCall(getVariableCollectionFromMain, { collectionId: id }, []);

  if (!collection) {
    return <p>Loading...</p>;
  }
  
  // Only apply filter if search is visible
  const filteredVariables = searchVisible || selectedType !== 'all'
    ? collection.variables.filter(variable =>
        (searchVisible ? variable.name.toLowerCase().includes(searchTerm.toLowerCase()) : true) &&
        (selectedType !== 'all' ? getVariableType(variable.valuesByMode[collection.modes[0].modeId]) === selectedType : true)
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
          <div className="filterContainer">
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
              <a href="#" onClick={toggleSearch} className='searchTrigger'>
                <SearchIcon />
              </a>
            </div>
            <Select.Root value={selectedType} onValueChange={(value) => setSelectedType(value as UiVariableType | 'all')}>
              <Select.Trigger />
              <Select.Content>
                <Select.Item value="all">All Types</Select.Item>
                <Select.Item value={UiVariableType.COLOR}>Color</Select.Item>
                <Select.Item value={UiVariableType.BOOLEAN}>Boolean</Select.Item>
                <Select.Item value={UiVariableType.NUMBER}>Number</Select.Item>
                <Select.Item value={UiVariableType.STRING}>String</Select.Item>
              </Select.Content>
            </Select.Root>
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
                      <ContextMenu.Root key={variable.id}>
                        <ContextMenu.Trigger>
                          <Table.Row>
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
    return (
      <Tooltip content={value.value} side="bottom">
        <div className="aliasPreview">
          <p>{value.name}</p>
        </div>
      </Tooltip>
    );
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
        return <BooleanIcon />;
      case UiVariableType.NUMBER:
        return <HashtagIcon />;
      case UiVariableType.STRING:
        return <TextIcon />;
      default:
        throw new Error(`Unknown variable type.`);
    }
  }
}

function getVariableType(value: UiVariableValue | UiVariableAlias): UiVariableType | 'alias' {
  if (isUiVariableAlias(value)) {
    return 'alias';
  }
  return value.type;
}