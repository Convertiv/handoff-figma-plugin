import React from 'react';
import { Box, Checkbox, DataList, Text } from '@radix-ui/themes';
import { usePluginContext } from '../contexts/plugin-context';
import { setDebug } from '../../common/utilities';
import figmaMessages from '../../common/messages/bus';
import { setUserPluginSettingsFromUi } from '../../common/messages/definitions';
import { IUserPluginSettings } from '../../common/types';

const debug = setDebug('settings');

export const SettingsView: React.FunctionComponent = () => {
  const { userPluginSettings } = usePluginContext();

  const settingChangeHandler = (settingKey: keyof IUserPluginSettings, value: string | boolean) => {
    
    if (typeof value === 'boolean') {
      debug.log('Setting change:', settingKey, value);
      figmaMessages.publish(setUserPluginSettingsFromUi({
        ...userPluginSettings,
        [settingKey]: value,
      }));
    }
  }
  return (
    <Box>
      { userPluginSettings && (
        <DataList.Root>
          <DataList.Item>
            <DataList.Label>Auto select component sets</DataList.Label>
            <DataList.Value>
              <Checkbox
                defaultChecked={userPluginSettings.autoselectComponent}
                onCheckedChange={(checked) => settingChangeHandler('autoselectComponent', checked)}
              />
            </DataList.Value>
          </DataList.Item>
        </DataList.Root>
      )}
      </Box>
  );  
};

export default SettingsView;