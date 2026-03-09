/**
 * ProjectConnectView
 *
 * Guides the user through connecting the Figma plugin to a Handoff project.
 *
 * Steps:
 *   1. login          — "Connect to Handoff" button; initiates device-code flow
 *   2. awaiting       — Shows userCode + "Open in Browser"; plugin polls for token
 *   3. select-project — User picks one of their accessible projects from a list
 *   4. connecting     — Exchanging user token for a project-scoped token
 *   5. success        — "Connected to [Project Name]"
 *   6. error          — Error with retry option
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import figmaMessages from '../../common/messages/bus';
import { setUserPluginSettingsFromUi } from '../../common/messages/definitions';
import { usePluginContext } from '../contexts/plugin-context';
import {
  HANDOFF_BASE_URL,
  HandoffProject,
  connectProject,
  initiateDeviceCode,
  listProjects,
  pollForToken,
} from '../services/handoff-api';

type Step = 'login' | 'awaiting' | 'select-project' | 'connecting' | 'success' | 'error';

interface ProjectConnectViewProps {
  onDone: () => void;
  onCancel: () => void;
}

const POLL_INTERVAL_MS = 5000;

export const ProjectConnectView: React.FC<ProjectConnectViewProps> = ({ onDone, onCancel }) => {
  const { userPluginSettings, setActiveProjectId } = usePluginContext();

  const [step, setStep] = useState<Step>('login');
  const [initiating, setInitiating] = useState(false);

  // Device code state
  const [userCode, setUserCode] = useState('');
  const [verificationUrl, setVerificationUrl] = useState('');

  // User-level token (held in state only, never persisted)
  const [userToken, setUserToken] = useState('');

  // Project picker state
  const [projects, setProjects] = useState<HandoffProject[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState('');

  // Connect state
  const [connectedProjectName, setConnectedProjectName] = useState('');
  const [connectingProjectId, setConnectingProjectId] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPolling = useRef(false);

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    isPolling.current = false;
  };

  // ── Step 1 → 2: Initiate device-code flow ─────────────────────────────────

  const handleStartLogin = async () => {
    setInitiating(true);
    try {
      const result = await initiateDeviceCode();
      setUserCode(result.userCode);
      // Always use HANDOFF_BASE_URL to build the verification URL so that the
      // browser page matches the service the plugin is talking to, regardless
      // of what NEXTAUTH_URL the server has configured.
      setVerificationUrl(`${HANDOFF_BASE_URL}/figma-plugin/authorize`);
      setStep('awaiting');
      startPolling(result.deviceCode);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to initiate login';
      setErrorMessage(msg);
      setStep('error');
    } finally {
      setInitiating(false);
    }
  };

  // ── Step 2: Poll for user-level token ─────────────────────────────────────

  const startPolling = useCallback((dCode: string) => {
    if (isPolling.current) return;
    isPolling.current = true;

    pollingRef.current = setInterval(async () => {
      try {
        const result = await pollForToken(dCode);

        if (result.status === 'approved') {
          stopPolling();
          setUserToken(result.token);
          // Immediately fetch the project list
          fetchProjects(result.token);
          setStep('select-project');
        }
      } catch (err: unknown) {
        stopPolling();
        const msg = err instanceof Error ? err.message : 'Authorization failed';
        setErrorMessage(
          msg === 'expired_token' ? 'The code expired. Please try again.' : msg
        );
        setStep('error');
      }
    }, POLL_INTERVAL_MS);
  }, []);

  // ── Step 3: Fetch project list using user-level token ─────────────────────

  const fetchProjects = useCallback(async (token: string) => {
    setLoadingProjects(true);
    setProjectsError('');
    try {
      const list = await listProjects(token);
      setProjects(list);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load projects';
      setProjectsError(msg);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  // ── Step 3 → 4: User picks a project ──────────────────────────────────────

  const handleSelectProject = useCallback(async (project: HandoffProject) => {
    setConnectingProjectId(project.id);
    setStep('connecting');

    try {
      const result = await connectProject(project.id, userToken);

      const updatedSettings = {
        ...userPluginSettings,
        handoffConnectedProjects: {
          ...(userPluginSettings?.handoffConnectedProjects ?? {}),
          [result.projectId]: {
            token: result.token,
            projectName: result.projectName,
            connectedAt: new Date().toISOString(),
            siteUrl: result.siteUrl ?? undefined,
          },
        },
      };

      figmaMessages.publish(setUserPluginSettingsFromUi(updatedSettings));

      // Associate this file with the newly connected project
      await setActiveProjectId(result.projectId);

      setConnectedProjectName(result.projectName);
      setStep('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to project';
      setErrorMessage(msg);
      setStep('error');
    }
  }, [userToken, userPluginSettings, setActiveProjectId]);

  const handleOpenBrowser = () => {
    const url = `${verificationUrl}?code=${encodeURIComponent(userCode)}`;
    window.open(url, '_blank');
  };

  const handleCancel = () => {
    stopPolling();
    onCancel();
  };

  const handleReset = () => {
    stopPolling();
    setStep('login');
    setErrorMessage('');
    setUserCode('');
    setUserToken('');
    setProjects([]);
    setProjectsError('');
    setConnectingProjectId('');
  };

  // ──────────────────────────────────────────────────────────────────────────

  if (step === 'login') {
    return (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '14px' }}>Connect to Handoff</h3>
        <p style={{ fontSize: '11px', color: '#666', margin: '0 0 20px' }}>
          Log in to your Handoff account at{' '}
          <strong>platform.handoff.com</strong> to link this plugin to one of your
          projects.
        </p>
        <button
          onClick={handleStartLogin}
          disabled={initiating}
          style={{
            display: 'block',
            width: '100%',
            padding: '9px',
            fontSize: '13px',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: initiating ? 'not-allowed' : 'pointer',
            opacity: initiating ? 0.6 : 1,
            marginBottom: '8px',
          }}
        >
          {initiating ? 'Starting…' : 'Connect to Handoff'}
        </button>
        <button
          onClick={handleCancel}
          style={{
            display: 'block',
            width: '100%',
            padding: '8px',
            fontSize: '12px',
            background: 'none',
            color: '#666',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  if (step === 'awaiting') {
    return (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '14px' }}>Authorize in Your Browser</h3>
        <p style={{ fontSize: '11px', color: '#666', margin: '0 0 16px' }}>
          Click the button below to open the Handoff platform. Log in if prompted,
          then enter the code shown here to grant access.
        </p>

        <div
          style={{
            background: '#f7f7f7',
            border: '1px solid #ddd',
            borderRadius: '6px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '10px', color: '#999', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Your verification code
          </div>
          <div
            style={{
              fontSize: '28px',
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: '#000',
            }}
          >
            {userCode}
          </div>
          <div style={{ fontSize: '10px', color: '#999', marginTop: '6px' }}>
            This code expires in 15 minutes
          </div>
        </div>

        <button
          onClick={handleOpenBrowser}
          style={{
            display: 'block',
            width: '100%',
            padding: '8px',
            fontSize: '12px',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: '8px',
          }}
        >
          Open platform.handoff.com →
        </button>

        <p style={{ fontSize: '10px', color: '#999', textAlign: 'center', margin: '8px 0 12px' }}>
          Waiting for you to approve in the browser…
        </p>

        <button
          onClick={handleCancel}
          style={{
            display: 'block',
            width: '100%',
            padding: '7px',
            fontSize: '12px',
            background: 'none',
            color: '#666',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  if (step === 'select-project') {
    return (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 8px', fontSize: '14px' }}>Select a Project</h3>
        <p style={{ fontSize: '11px', color: '#666', margin: '0 0 16px' }}>
          Choose which Handoff project to connect to this plugin session.
        </p>

        {loadingProjects && (
          <p style={{ fontSize: '12px', color: '#999', textAlign: 'center' }}>
            Loading your projects…
          </p>
        )}

        {projectsError && (
          <div style={{ marginBottom: '12px' }}>
            <p style={{ fontSize: '11px', color: '#cc0000', margin: '0 0 8px' }}>
              {projectsError}
            </p>
            <button
              onClick={() => fetchProjects(userToken)}
              style={{
                fontSize: '11px',
                padding: '5px 10px',
                background: 'none',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          </div>
        )}

        {!loadingProjects && !projectsError && projects.length === 0 && (
          <p style={{ fontSize: '11px', color: '#999' }}>
            No projects found. Make sure you are a member of at least one Handoff
            project on{' '}
            <a
              href={HANDOFF_BASE_URL}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#0969da' }}
            >
              platform.handoff.com
            </a>
            .
          </p>
        )}

        {!loadingProjects && projects.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleSelectProject(project)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  marginBottom: '6px',
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                <div style={{ fontWeight: 500 }}>{project.name}</div>
                <div style={{ fontSize: '10px', color: '#999', fontFamily: 'monospace', marginTop: '2px' }}>
                  {project.slug}
                </div>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={handleCancel}
          style={{
            display: 'block',
            width: '100%',
            padding: '7px',
            fontSize: '12px',
            background: 'none',
            color: '#666',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  if (step === 'connecting') {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <p style={{ fontSize: '13px', color: '#555', margin: '0 0 4px' }}>
          Connecting to project…
        </p>
        <p style={{ fontSize: '11px', color: '#999' }}>
          {connectingProjectId}
        </p>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>✓</div>
        <h3 style={{ margin: '0 0 8px', fontSize: '14px' }}>Connected!</h3>
        <p style={{ fontSize: '12px', color: '#555', margin: '0 0 20px' }}>
          Successfully connected to{' '}
          <strong>{connectedProjectName}</strong>.
        </p>
        <button
          onClick={onDone}
          style={{
            padding: '7px 24px',
            fontSize: '12px',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Done
        </button>
      </div>
    );
  }

  // error
  return (
    <div style={{ padding: '24px', textAlign: 'center' }}>
      <div style={{ fontSize: '32px', marginBottom: '12px' }}>✗</div>
      <h3 style={{ margin: '0 0 8px', fontSize: '14px', color: '#cc0000' }}>Connection Failed</h3>
      <p style={{ fontSize: '12px', color: '#555', margin: '0 0 20px' }}>{errorMessage}</p>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
        <button
          onClick={handleReset}
          style={{
            padding: '7px 16px',
            fontSize: '12px',
            background: '#000',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Try Again
        </button>
        <button
          onClick={handleCancel}
          style={{
            padding: '7px 16px',
            fontSize: '12px',
            background: 'none',
            color: '#333',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ProjectConnectView;
