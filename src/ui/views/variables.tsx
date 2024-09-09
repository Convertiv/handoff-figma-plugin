import React from 'react';
import { Tabs, Select, Switch } from '@radix-ui/themes';
import useRpcCall from '../hooks/useRpcCall';
import { getVariableCollectionsFromMain } from '../../common/messages/definitions';
import { VariableCollection } from './variable-collection';
import { UiVariableCollection } from '../../common/types';
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';
import { ReactComponent as VariablesIcon } from '../assets/icons/variables.svg';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import prism from 'react-syntax-highlighter/dist/esm/styles/prism/prism';
import scss from "react-syntax-highlighter/dist/esm/languages/prism/scss";

SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('scss', scss);

export const FoundationsView: React.FunctionComponent = () => {
  const variableCollections = useRpcCall(getVariableCollectionsFromMain, null, []);

  const [language, setLanguage] = React.useState("css");
  const [unit, setUnit] = React.useState("px");
  const [colorMode, setColorMode] = React.useState("hex"); // New state for color mode
  const [useVariableAlias, setUseVariableAlias] = React.useState(true); // Define state for useVariableAlias
  const [addVariableFallback, setAddVariableFallback] = React.useState(false); // Define state for addVariableFallback

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
  };

  const handleUnitChange = (value: string) => {
    setUnit(value);
  };

  const handleColorModeChange = (value: string) => {
    setColorMode(value);
  };

  if (!variableCollections) {
    return <p>Loading...</p>;
  }

  console.log(variableCollections);

  return (
    <Tabs.Root orientation="vertical" className="main-content" defaultValue={variableCollections[0]?.id}>
      <Tabs.List className="side-nav">
        <div className="side-nav__wrapper">
          <Tabs.Trigger value="all"><VariablesIcon />All Variables</Tabs.Trigger>
          { variableCollections.map((collection: any) => (
            <Tabs.Trigger className="rt-TabsTriggerIndent" key={collection.id} value={collection.id}>{collection.name}</Tabs.Trigger>
          ))}
          <Tabs.Trigger value="options"><SettingsSliderThreeIcon style={{ opacity: '0.5' }} />Options</Tabs.Trigger>
        </div>
        <div className="side-nav__bottom">
          <p>Variables collections defined inside the current Figma project.</p>
        </div>
      </Tabs.List>
      <div>
        { variableCollections.map((collection: UiVariableCollection) => (
          <Tabs.Content key={collection.id} value={collection.id}>
            <VariableCollection id={collection.id} />
          </Tabs.Content>
        ))}
        <Tabs.Content value="options">
          <h2>Global Variables Options</h2>
          <hr />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '28px', marginBottom: '20px' }}>
              <div style={{ flex: '1 1 0' }}>
                <label className="FormLabel" htmlFor="language-select">Language</label>
                <Select.Root defaultValue="css" onValueChange={handleLanguageChange}>
                  <Select.Trigger id="language-select" />
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="css">CSS</Select.Item>
                      <Select.Item value="scss">SCSS</Select.Item>
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </div>

              <div style={{ flex: '1 1 0' }}>
                <label className="FormLabel" htmlFor="unit-select">Unit</label>
                <Select.Root defaultValue="px" onValueChange={handleUnitChange}>
                  <Select.Trigger id="unit-select" />
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="px">PX</Select.Item>
                      <Select.Item value="rem">REM</Select.Item>
                      <Select.Item value="none">None</Select.Item>
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </div>

              <div style={{ flex: '1 1 0' }}>
                <label className="FormLabel" htmlFor="color-mode-select">Color syntax</label>
                <Select.Root defaultValue="hex" onValueChange={handleColorModeChange}> {/* New Select for color mode */}
                  <Select.Trigger id="color-mode-select" />
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="hex">HEX</Select.Item>
                      <Select.Item value="rgba">RGBA</Select.Item>
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 0' }}>
                <label className="rt-SwitchLabel" htmlFor="use-variable-alias" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: '1 1 0' }}>
                  Use variable alias
                  <Switch
                    checked={useVariableAlias}
                    onCheckedChange={setUseVariableAlias}
                    id="use-variable-alias"
                  />
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 0' }}>
                <label className={`rt-SwitchLabel ${language === 'scss' || !useVariableAlias ? 'isDisabled' : ''}`} htmlFor="add-variable-fallback" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: '1 1 0' }}>
                  Add variable fallback
                  <Switch
                    checked={addVariableFallback}
                    onCheckedChange={setAddVariableFallback}
                    id="add-variable-fallback"
                  />
                </label>
              </div>
            </div>

            <div className="code-preview-wrapper codePreviewVariables" style={{ marginTop: '38px' }}>
              <SyntaxHighlighter language={language} style={prism} showLineNumbers={true}>
                {language === 'css' ? (
`:root {
  /* Typography unit preview*/
  --heading-1-font-size: ${unit === 'rem' ? 24 / 16 : 24}${unit === 'none' ? '' : unit};
  
  /* Color mode preview */
  --primary-color: ${colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)'};
  
  /* Variable reference preview */
  --button-background: ${useVariableAlias ? `var(--primary-color${addVariableFallback ? `, ${colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)'}` : ''})` : (colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)')};
}`
                ) : (
`/* Typography unit preview*/
$heading-1-font-size: ${unit === 'rem' ? 24 / 16 : 24}${unit === 'none' ? '' : unit};

/* Color mode preview */
$primary-color: ${colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)'};

/* Variable reference preview */
$button-background: ${useVariableAlias ? '$primary-color' : (colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)')};`
                )}
              </SyntaxHighlighter>
            </div>
          </div>
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
};

export default FoundationsView;