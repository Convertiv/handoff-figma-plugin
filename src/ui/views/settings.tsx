import React from 'react';
import { Badge, Checkbox, DataList } from '@radix-ui/themes';
import { usePluginContext } from '../contexts/plugin-context';
import { setDebug } from '../../common/utilities';
import figmaMessages from '../../common/messages/bus';
import { setUserPluginSettingsFromUi } from '../../common/messages/definitions';
import { IUserPluginSettings } from '../../common/types';
import { SettingsIntegration } from './settings-integration';

const debug = setDebug('settings');

export const SettingsView: React.FunctionComponent = () => {
  const { userPluginSettings } = usePluginContext();

  const settingChangeHandler = (settingKey: keyof IUserPluginSettings, value: string | boolean) => {
    if (typeof value === 'boolean' || typeof value === 'string') {
      debug.log('Setting change:', settingKey, value);
      figmaMessages.publish(
        setUserPluginSettingsFromUi({
          ...userPluginSettings,
          [settingKey]: typeof value === 'boolean' ? value : value,
        })
      );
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
        {userPluginSettings && userPluginSettings.useExperimentalFeatures && (
          <SettingsIntegration
            value={userPluginSettings.integrations}
            onSave={(value) => {
              try {
                settingChangeHandler('integrations', value);
              } catch (error) {
                console.error('Error processing base64 string:', error);
              }
            }}
          />
        )}
      </div>

      <h2 style={{ marginBottom: '16', marginTop: '24' }}>Handoff Service</h2>
      <div className="option-row">
        {userPluginSettings && (
          <DataList.Root>
            <DataList.Item>
              <DataList.Label>Service URL</DataList.Label>
              <DataList.Value>
                <input
                  className="Input"
                  type="url"
                  placeholder="https://your-handoff-service.com"
                  value={userPluginSettings.handoffServiceUrl || ''}
                  onChange={(e) => settingChangeHandler('handoffServiceUrl', e.target.value)}
                  style={{ width: '100%', minWidth: '200px' }}
                />
              </DataList.Value>
            </DataList.Item>
            <DataList.Item>
              <DataList.Label>API Key</DataList.Label>
              <DataList.Value>
                <input
                  className="Input"
                  type="password"
                  placeholder="Enter API key"
                  value={userPluginSettings.handoffApiKey || ''}
                  onChange={(e) => settingChangeHandler('handoffApiKey', e.target.value)}
                  style={{ width: '100%', minWidth: '200px' }}
                />
              </DataList.Value>
            </DataList.Item>
          </DataList.Root>
        )}
        <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>
          Configure the Handoff service to enable image uploads during page generation.
          When configured, images will be uploaded to the service and URLs inserted into the exported page.
        </p>
      </div>
    </div>
  );
};

export default SettingsView;
