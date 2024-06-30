import React from 'react';
import { Badge, Checkbox, DataList } from '@radix-ui/themes';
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
  };

  return (
    <div style={{ padding: '32' }}>
      <h2 style={{ marginBottom: '16' }}>Plugin Settings</h2>
      <div className="option-row">
        {userPluginSettings && (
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
            <DataList.Item>
              <DataList.Label>
                Use experimental features{' '}
                <Badge color={'yellow'} variant={'surface'} ml={'2'}>
                  Lab
                </Badge>
              </DataList.Label>
              <DataList.Value>
                <Checkbox
                  defaultChecked={userPluginSettings.useExperimentalFeatures}
                  onCheckedChange={(checked) => settingChangeHandler('useExperimentalFeatures', checked)}
                />
              </DataList.Value>
            </DataList.Item>
          </DataList.Root>
        )}
      </div>
    </div>
  );
};

export default SettingsView;
