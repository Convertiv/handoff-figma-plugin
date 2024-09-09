import React from 'react';
import { Select, Switch } from '@radix-ui/themes';
import { usePluginContext } from '../contexts/plugin-context';
import { IUserPluginSettings } from '../../common/types';
import { setDebug } from '../../common/utilities';
import figmaMessages from '../../common/messages/bus';
import { setUserPluginSettingsFromUi } from '../../common/messages/definitions';
import { CodeBlock } from '../components/codeblock';

const debug = setDebug(true);

export const VariableSettingsView: React.FunctionComponent = () => {
  const { userPluginSettings } = usePluginContext();
  const unit = userPluginSettings.variablesUnit ?? 'px';
  const colorMode = userPluginSettings.variablesColorMode ?? 'hex';
  const useVariableAlias = userPluginSettings.useVariableAlias ?? true;
  const addVariableFallback = userPluginSettings.addVariableFallback ?? false;

  const settingChangeHandler = (settingKey: keyof IUserPluginSettings, value: string | boolean) => {
    if (typeof value === 'boolean') {
      debug.log('Setting change:', settingKey, value);
      figmaMessages.publish(setUserPluginSettingsFromUi({
        ...userPluginSettings,
        [settingKey]: value,
      }));
    }
  }
  
  const previewCode = `:root {
/* Typography unit preview*/
--heading-1-font-size: ${unit === 'rem' ? 24 / 16 : 24}${unit === 'none' ? '' : unit};

/* Color mode preview */
--primary-color: ${colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)'};

/* Variable reference preview */
--button-background: ${useVariableAlias ? `var(--primary-color${addVariableFallback ? `, ${colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)'}` : ''})` : (colorMode === 'hex' ? '#ff5733' : 'rgba(255, 87, 51, 1)')};
}`;

  return (
    <>
      <h2>Global Variables Options</h2>
      <hr />
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px', marginBottom: '20px' }}>

          <div style={{ flex: '1 1 0' }}>
            <label className="FormLabel" htmlFor="unit-select">Unit</label>
            <Select.Root
              defaultValue={unit}
              onValueChange={(value) => settingChangeHandler('variablesUnit', value)}
            >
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
            <Select.Root
              defaultValue={colorMode}
              onValueChange={(value) => settingChangeHandler('variablesColorMode', value)}
            >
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
                onCheckedChange={(checked) => settingChangeHandler('useVariableAlias', checked)}
                id="use-variable-alias"
              />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 0' }}>
            <label className={`rt-SwitchLabel`} htmlFor="add-variable-fallback" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: '1 1 0' }}>
              Add variable fallback
              <Switch
                checked={addVariableFallback}
                onCheckedChange={(checked) => settingChangeHandler('addVariableFallback', checked)}
                id="add-variable-fallback"
              />
            </label>
          </div>
        </div>

        <div className="code-preview-wrapper codePreviewVariables" style={{ marginTop: '38px' }}>
          <CodeBlock code={previewCode} />
        </div>
      </div>
    </>
  );
}