import React, { useState } from 'react';
import { Badge, Checkbox, DataList } from '@radix-ui/themes';
import { usePluginContext } from '../contexts/plugin-context';
import { setDebug } from '../../common/utilities';
import figmaMessages from '../../common/messages/bus';
import { setUserPluginSettingsFromUi } from '../../common/messages/definitions';
import { IUserPluginSettings, HandoffProjectGrant } from '../../common/types';
import { SettingsIntegration } from './settings-integration';
import { revokeToken } from '../services/handoff-api';

const debug = setDebug('settings');

interface ConnectedProjectsProps {
  settings: IUserPluginSettings;
  onUpdate: (updated: IUserPluginSettings) => void;
  onAddProject: () => void;
}

const ConnectedProjects: React.FC<ConnectedProjectsProps> = ({ settings, onUpdate, onAddProject }) => {
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  const projects = Object.entries(settings.handoffConnectedProjects ?? {});

  const handleDisconnect = async (projectId: string, grant: HandoffProjectGrant) => {
    setDisconnecting(projectId);
    try {
      await revokeToken(grant.token);
    } catch {
      // Revoke on server is best-effort — remove locally regardless
    }
    const updated = { ...settings.handoffConnectedProjects };
    delete updated[projectId];
    onUpdate({ ...settings, handoffConnectedProjects: updated });
    setDisconnecting(null);
  };

  return (
    <div style={{ marginTop: '8px' }}>
      {projects.length === 0 ? (
        <p style={{ fontSize: '11px', color: '#999', margin: '0 0 12px' }}>
          No projects connected. Connect a project to enable pushing components and
          pages to the Handoff platform.
        </p>
      ) : (
        <div style={{ marginBottom: '12px' }}>
          {projects.map(([projectId, grant]) => (
            <div
              key={projectId}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #eee',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 500 }}>{grant.projectName}</div>
                <div style={{ fontSize: '10px', color: '#999', fontFamily: 'monospace' }}>
                  {projectId.slice(0, 8)}...
                </div>
              </div>
              <button
                style={{
                  fontSize: '11px',
                  color: '#cc0000',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 6px',
                }}
                disabled={disconnecting === projectId}
                onClick={() => handleDisconnect(projectId, grant)}
              >
                {disconnecting === projectId ? 'Disconnecting…' : 'Disconnect'}
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        style={{
          fontSize: '12px',
          padding: '6px 12px',
          background: '#000',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
        onClick={onAddProject}
      >
        + Connect a project
      </button>
    </div>
  );
};

export interface SettingsViewProps {
  onConnectProject?: () => void;
}

export const SettingsView: React.FunctionComponent<SettingsViewProps> = ({ onConnectProject }) => {
  const { userPluginSettings } = usePluginContext();

  const settingChangeHandler = (settingKey: keyof IUserPluginSettings, value: string | boolean) => {
    if (typeof value === 'boolean' || typeof value === 'string') {
      debug.log('Setting change:', settingKey, value);
      figmaMessages.publish(
        setUserPluginSettingsFromUi({
          ...userPluginSettings,
          [settingKey]: value,
        })
      );
    }
  };

  const handleSettingsUpdate = (updated: IUserPluginSettings) => {
    figmaMessages.publish(setUserPluginSettingsFromUi(updated));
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

      <h2 style={{ marginBottom: '8', marginTop: '24' }}>Handoff Platform</h2>
      <p style={{ fontSize: '11px', color: '#666', marginTop: '0', marginBottom: '8px' }}>
        Connect this plugin to your Handoff projects at{' '}
        <strong>platform.handoff.com</strong> to push components and page templates
        directly from Figma.
      </p>
      <div className="option-row">
        {userPluginSettings && (
          <ConnectedProjects
            settings={userPluginSettings}
            onUpdate={handleSettingsUpdate}
            onAddProject={onConnectProject ?? (() => {})}
          />
        )}
      </div>
    </div>
  );
};

export default SettingsView;
