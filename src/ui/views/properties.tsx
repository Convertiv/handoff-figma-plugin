import React, { useCallback, useEffect, useMemo, useState } from "react";
import * as Form from '@radix-ui/react-form';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDownIcon, PlusIcon, TrashIcon } from '@radix-ui/react-icons';
import {
  IHandoffComponentNode,
  IHandoffProperty,
  IHandoffComponentMeta,
  HandoffPropertyType,
  HandoffPropertyTypes,
  IDetectedProperty,
} from "../../common/types";
import {
  setHandoffMetadataFromMain,
  getComponentPropertiesFromMain,
  getHandoffLinkFromMain,
  setHandoffLinkFromMain,
  exportImageFromMain,
  getFileKeyFromMain,
} from "../../common/messages/definitions";
import figmaMessages from "../../common/messages/bus";
import { FigmaRpc } from "../../common/messages/rpc";
import useRpcCall from "../hooks/useRpcCall";
import { generateComponentJs } from "../generators/component-js";
import { CodeExport } from "../components/code-export";
import { slugify } from "../utils";
import { usePluginContext } from "../contexts/plugin-context";
import {
  pushComponent,
  updateComponent,
  listComponents,
  linkFigmaComponent,
  uploadAsset,
  type HandoffComponent,
} from "../services/handoff-api";

interface IPropertiesViewProps {
  component: IHandoffComponentNode;
}

function detectedToHandoff(detected: IDetectedProperty): IHandoffProperty {
  return {
    key: detected.key,
    name: detected.name,
    type: detected.suggestedType,
    linkedNodePath: detected.nodePath,
    linkedPropertyName: detected.figmaPropertyName,
    description: '',
    default: detected.defaultValue,
    rules: detected.width ? {
      dimensions: {
        min: { width: Math.round(detected.width), height: Math.round(detected.height) },
      },
    } : undefined,
  };
}

const defaultMeta: IHandoffComponentMeta = {
  id: '',
  version: '1.0.0',
  title: '',
  description: '',
  type: 'block',
  group: 'Content',
  tags: [],
  should_do: [],
  should_not_do: [],
};

export const PropertiesView: React.FunctionComponent<IPropertiesViewProps> = ({ component }) => {
  const { userPluginSettings } = usePluginContext();
  const [properties, setProperties] = useState<IHandoffProperty[]>(
    component.metadata.handoffProperties || []
  );
  const [meta, setMeta] = useState<IHandoffComponentMeta>(
    component.metadata.handoffComponentMeta || {
      ...defaultMeta,
      id: slugify(component.metadata.name || component.name),
      title: component.metadata.name || component.name,
      description: component.description || '',
    }
  );
  const [showExport, setShowExport] = useState(false);
  const [tagsInput, setTagsInput] = useState((meta.tags || []).join(', '));
  const [shouldDoInput, setShouldDoInput] = useState('');
  const [shouldNotDoInput, setShouldNotDoInput] = useState('');

  // Push to Handoff state
  const [pushing, setPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [pushMessage, setPushMessage] = useState('');
  const [pushProgress, setPushProgress] = useState('');

  // Handoff component linking state
  const [handoffComponents, setHandoffComponents] = useState<HandoffComponent[]>([]);
  const [linkedComponentId, setLinkedComponentId] = useState<string | null>(null);
  const [linkedProjectId, setLinkedProjectId] = useState<string | null>(null);
  const [linkingInProgress, setLinkingInProgress] = useState(false);

  const detectedProperties = useRpcCall(
    getComponentPropertiesFromMain,
    { componentSetId: component.id },
    [component.id]
  );

  useEffect(() => {
    setProperties(component.metadata.handoffProperties || []);
    setMeta(component.metadata.handoffComponentMeta || {
      ...defaultMeta,
      id: slugify(component.metadata.name || component.name),
      title: component.metadata.name || component.name,
      description: component.description || '',
    });
  }, [component.metadata]);

  const saveProperties = useCallback((updated: IHandoffProperty[]) => {
    setProperties(updated);
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        handoffProperties: updated,
      },
    }));
  }, [component]);

  const saveMeta = useCallback((updated: IHandoffComponentMeta) => {
    setMeta(updated);
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        handoffComponentMeta: updated,
      },
    }));
  }, [component]);

  const addProperty = useCallback(() => {
    const newProp: IHandoffProperty = {
      key: `property${properties.length + 1}`,
      name: `Property ${properties.length + 1}`,
      type: 'text',
    };
    saveProperties([...properties, newProp]);
  }, [properties, saveProperties]);

  const removeProperty = useCallback((index: number) => {
    const updated = [...properties];
    updated.splice(index, 1);
    saveProperties(updated);
  }, [properties, saveProperties]);

  const updateProperty = useCallback((index: number, updates: Partial<IHandoffProperty>) => {
    const updated = [...properties];
    updated[index] = { ...updated[index], ...updates };
    saveProperties(updated);
  }, [properties, saveProperties]);

  const importDetected = useCallback(() => {
    if (!detectedProperties) return;
    const existingKeys = new Set(properties.map(p => p.key));
    const newProps = detectedProperties
      .filter(d => !existingKeys.has(d.key))
      .map(detectedToHandoff);
    if (newProps.length > 0) {
      saveProperties([...properties, ...newProps]);
    }
  }, [detectedProperties, properties, saveProperties]);

  const exportedCode = useMemo(() => {
    if (!showExport) return '';
    return generateComponentJs(meta, properties);
  }, [showExport, meta, properties]);

  const handleTagsBlur = useCallback(() => {
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    saveMeta({ ...meta, tags });
  }, [tagsInput, meta, saveMeta]);

  const addShouldDo = useCallback(() => {
    if (!shouldDoInput.trim()) return;
    saveMeta({ ...meta, should_do: [...(meta.should_do || []), shouldDoInput.trim()] });
    setShouldDoInput('');
  }, [shouldDoInput, meta, saveMeta]);

  const removeShouldDo = useCallback((index: number) => {
    const updated = [...(meta.should_do || [])];
    updated.splice(index, 1);
    saveMeta({ ...meta, should_do: updated });
  }, [meta, saveMeta]);

  const addShouldNotDo = useCallback(() => {
    if (!shouldNotDoInput.trim()) return;
    saveMeta({ ...meta, should_not_do: [...(meta.should_not_do || []), shouldNotDoInput.trim()] });
    setShouldNotDoInput('');
  }, [shouldNotDoInput, meta, saveMeta]);

  const removeShouldNotDo = useCallback((index: number) => {
    const updated = [...(meta.should_not_do || [])];
    updated.splice(index, 1);
    saveMeta({ ...meta, should_not_do: updated });
  }, [meta, saveMeta]);

  const connectedProjects = Object.entries(userPluginSettings?.handoffConnectedProjects ?? {});
  const hasConnectedProject = connectedProjects.length > 0;

  // Fetch Handoff components and check existing link when connected
  useEffect(() => {
    if (!hasConnectedProject) return;
    const [projectId, grant] = connectedProjects[0];

    listComponents(projectId, grant.token)
      .then(setHandoffComponents)
      .catch((err) => console.error('Failed to load components:', err));

    FigmaRpc.call(getHandoffLinkFromMain, { nodeId: component.id })
      .then((link) => {
        if (link.componentId && link.projectId === projectId) {
          setLinkedComponentId(link.componentId);
          setLinkedProjectId(link.projectId);
        } else {
          setLinkedComponentId(null);
          setLinkedProjectId(null);
        }
      })
      .catch(() => {
        setLinkedComponentId(null);
        setLinkedProjectId(null);
      });
  }, [hasConnectedProject, connectedProjects, component.id]);

  const handleLinkComponent = useCallback(async (handoffComponentId: string) => {
    if (connectedProjects.length === 0 || !handoffComponentId) return;
    const [projectId, grant] = connectedProjects[0];

    setLinkingInProgress(true);
    try {
      await FigmaRpc.call(setHandoffLinkFromMain, {
        nodeId: component.id,
        projectId,
        componentId: handoffComponentId,
      });

      await linkFigmaComponent(projectId, grant.token, {
        figmaNodeId: component.id,
        componentId: handoffComponentId,
        name: component.metadata.name || component.name,
      });

      setLinkedComponentId(handoffComponentId);
      setLinkedProjectId(projectId);
    } catch (err) {
      console.error('Failed to link component:', err);
    } finally {
      setLinkingInProgress(false);
    }
  }, [connectedProjects, component]);

  const handlePushToHandoff = useCallback(async () => {
    if (connectedProjects.length === 0) return;
    const [projectId, grant] = connectedProjects[0];

    setPushing(true);
    setPushStatus('idle');
    setPushMessage('');
    setPushProgress('');

    try {
      const pushMeta = { ...meta };

      // Capture a thumbnail of the component
      setPushProgress('Capturing thumbnail…');
      try {
        const thumbExport = await FigmaRpc.call(exportImageFromMain, {
          nodeId: component.id,
          format: 'PNG',
          scale: 1,
        });
        const thumbBytes = new Uint8Array(thumbExport.bytes);
        const thumbFilename = `${slugify(meta.id || meta.title || 'component')}-thumbnail.png`;
        const thumbResult = await uploadAsset(projectId, grant.token, thumbBytes, thumbFilename, 'image/png');
        pushMeta.image = thumbResult.url;
      } catch (err) {
        console.error('Failed to upload component thumbnail:', err);
      }

      // Build the Figma URL for this component
      try {
        const { fileKey } = await FigmaRpc.call(getFileKeyFromMain, null);
        if (fileKey) {
          const encodedNodeId = encodeURIComponent(component.id);
          pushMeta.figma = `https://www.figma.com/design/${fileKey}?node-id=${encodedNodeId}`;
        }
      } catch (err) {
        console.error('Failed to get Figma URL:', err);
      }

      setPushProgress('Pushing component…');
      const configJs = generateComponentJs(pushMeta, properties);

      let result: { id: string; name: string };

      if (linkedComponentId && linkedProjectId === projectId) {
        result = await updateComponent(projectId, linkedComponentId, grant.token, {
          name: pushMeta.title || pushMeta.id,
          configJs,
        });
        setPushMessage(`Updated "${result.name}" in Handoff.`);
      } else {
        result = await pushComponent(projectId, grant.token, {
          name: pushMeta.title || pushMeta.id,
          configJs,
          figmaNodeId: component.id,
        });

        await FigmaRpc.call(setHandoffLinkFromMain, {
          nodeId: component.id,
          projectId,
          componentId: result.id,
        });

        setLinkedComponentId(result.id);
        setLinkedProjectId(projectId);
        setPushMessage(`Created "${result.name}" in Handoff.`);
      }

      setPushStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Push failed';
      setPushMessage(msg);
      setPushStatus('error');
    } finally {
      setPushProgress('');
      setPushing(false);
    }
  }, [connectedProjects, meta, properties, component.id]);

  return (
    <div className="properties-view">
      <div className="option-row">
        <div>
          <h5>Component Metadata</h5>
          <p style={{ marginBottom: '14px' }}>
            Define the identity and documentation for this Handoff component.
          </p>
        </div>
        <div>
          <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
            <Form.Field className="FormField" name="id" style={{ marginBottom: '12px' }}>
              <Form.Label className="FormLabel">ID / Slug</Form.Label>
              <Form.Control asChild>
                <input
                  className="Input"
                  placeholder="component-id"
                  value={meta.id}
                  onChange={(e) => setMeta({ ...meta, id: e.target.value })}
                  onBlur={() => saveMeta(meta)}
                />
              </Form.Control>
            </Form.Field>
            <Form.Field className="FormField" name="title" style={{ marginBottom: '12px' }}>
              <Form.Label className="FormLabel">Title</Form.Label>
              <Form.Control asChild>
                <input
                  className="Input"
                  placeholder="Component Title"
                  value={meta.title}
                  onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                  onBlur={() => saveMeta(meta)}
                />
              </Form.Control>
            </Form.Field>
            <Form.Field className="FormField" name="description" style={{ marginBottom: '12px' }}>
              <Form.Label className="FormLabel">Description</Form.Label>
              <Form.Control asChild>
                <textarea
                  className="Textarea"
                  placeholder="Component description..."
                  value={meta.description}
                  onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                  onBlur={() => saveMeta(meta)}
                />
              </Form.Control>
            </Form.Field>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <Form.Field className="FormField" name="type" style={{ flex: 1 }}>
                <Form.Label className="FormLabel">Type</Form.Label>
                <Form.Control asChild>
                  <select
                    className="Input"
                    value={meta.type}
                    onChange={(e) => {
                      const updated = { ...meta, type: e.target.value };
                      setMeta(updated);
                      saveMeta(updated);
                    }}
                  >
                    <option value="block">Block</option>
                    <option value="layout">Layout</option>
                    <option value="element">Element</option>
                  </select>
                </Form.Control>
              </Form.Field>
              <Form.Field className="FormField" name="group" style={{ flex: 1 }}>
                <Form.Label className="FormLabel">Group</Form.Label>
                <Form.Control asChild>
                  <input
                    className="Input"
                    placeholder="Content"
                    value={meta.group}
                    onChange={(e) => setMeta({ ...meta, group: e.target.value })}
                    onBlur={() => saveMeta(meta)}
                  />
                </Form.Control>
              </Form.Field>
              <Form.Field className="FormField" name="version" style={{ flex: 1 }}>
                <Form.Label className="FormLabel">Version</Form.Label>
                <Form.Control asChild>
                  <input
                    className="Input"
                    placeholder="1.0.0"
                    value={meta.version}
                    onChange={(e) => setMeta({ ...meta, version: e.target.value })}
                    onBlur={() => saveMeta(meta)}
                  />
                </Form.Control>
              </Form.Field>
            </div>
            <Form.Field className="FormField" name="tags" style={{ marginBottom: '12px' }}>
              <Form.Label className="FormLabel">Tags (comma-separated)</Form.Label>
              <Form.Control asChild>
                <input
                  className="Input"
                  placeholder="tag1, tag2, tag3"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  onBlur={handleTagsBlur}
                />
              </Form.Control>
            </Form.Field>
          </Form.Root>
        </div>
      </div>

      <div className="option-row">
        <div>
          <h5>Should Do</h5>
          <p style={{ marginBottom: '8px' }}>Usage guidelines for when to use this component.</p>
        </div>
        <div>
          <ul className="guidelines-list">
            {(meta.should_do || []).map((item, i) => (
              <li key={i}>
                <span>{item}</span>
                <a href="#" onClick={(e) => { e.preventDefault(); removeShouldDo(i); }}>
                  <TrashIcon />
                </a>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', gap: '4px' }}>
            <input
              className="Input"
              style={{ flex: 1 }}
              placeholder="Add a should-do guideline..."
              value={shouldDoInput}
              onChange={(e) => setShouldDoInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addShouldDo(); }}
            />
            <button className="btn-sm" onClick={addShouldDo}><PlusIcon /></button>
          </div>
        </div>
      </div>

      <div className="option-row">
        <div>
          <h5>Should Not Do</h5>
          <p style={{ marginBottom: '8px' }}>Anti-patterns to avoid with this component.</p>
        </div>
        <div>
          <ul className="guidelines-list">
            {(meta.should_not_do || []).map((item, i) => (
              <li key={i}>
                <span>{item}</span>
                <a href="#" onClick={(e) => { e.preventDefault(); removeShouldNotDo(i); }}>
                  <TrashIcon />
                </a>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', gap: '4px' }}>
            <input
              className="Input"
              style={{ flex: 1 }}
              placeholder="Add a should-not-do guideline..."
              value={shouldNotDoInput}
              onChange={(e) => setShouldNotDoInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') addShouldNotDo(); }}
            />
            <button className="btn-sm" onClick={addShouldNotDo}><PlusIcon /></button>
          </div>
        </div>
      </div>

      <div className="option-row">
        <div>
          <h5>Content Properties</h5>
          <p style={{ marginBottom: '8px' }}>
            Define the content schema for this component. Properties describe editable content slots (text, images, buttons, etc.).
          </p>
          {detectedProperties && detectedProperties.length > 0 && (
            <a href="#" onClick={(e) => { e.preventDefault(); importDetected(); }}>
              Auto-detect from Figma ({detectedProperties.length} found)
            </a>
          )}
        </div>
        <div>
          {properties.length > 0 && (
            <Accordion.Root type="multiple" className="AccordionRoot">
              {properties.map((prop, index) => (
                <PropertyItem
                  key={prop.key + index}
                  property={prop}
                  index={index}
                  onUpdate={(updates) => updateProperty(index, updates)}
                  onRemove={() => removeProperty(index)}
                />
              ))}
            </Accordion.Root>
          )}
          {properties.length === 0 && (
            <p className="mono" style={{ fontSize: '11px', color: '#999', marginBottom: '8px' }}>
              No properties defined. Click "Auto-detect" above or add manually.
            </p>
          )}
          <a href="#" onClick={(e) => { e.preventDefault(); addProperty(); }} style={{ fontSize: '12px' }}>
            <PlusIcon style={{ verticalAlign: 'middle', marginRight: '2px' }} />
            Add Property
          </a>
        </div>
      </div>

      <div className="option-row" style={{ paddingBottom: '0' }}>
        <div>
          <h5>Export</h5>
          <p>Generate the component.js file for Handoff.</p>
        </div>
        <div>
          <button
            className="btn-primary"
            onClick={() => setShowExport(!showExport)}
          >
            {showExport ? 'Hide Preview' : 'Generate component.js'}
          </button>
        </div>
      </div>

      {showExport && exportedCode && (
        <div className="code-preview-wrapper" style={{ marginTop: '8px' }}>
          <CodeExport code={exportedCode} filename={`${meta.id || 'component'}.js`} />
        </div>
      )}

      {hasConnectedProject && (
        <div className="option-row" style={{ paddingTop: '12px' }}>
          <div>
            <h5>Handoff Component</h5>
            <p style={{ fontSize: '11px', color: '#666', marginBottom: '8px' }}>
              Link this Figma component to an existing Handoff component.
            </p>
          </div>
          <div>
            <select
              className="Input"
              value={linkedComponentId ?? ''}
              disabled={linkingInProgress || !!linkedComponentId}
              onChange={(e) => {
                if (e.target.value) handleLinkComponent(e.target.value);
              }}
            >
              <option value="">— Select a component —</option>
              {handoffComponents.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {linkedComponentId && (
              <p style={{ fontSize: '10px', color: '#007700', marginTop: '4px' }}>
                Linked to {handoffComponents.find(c => c.id === linkedComponentId)?.name ?? linkedComponentId}
              </p>
            )}
          </div>
        </div>
      )}

      {hasConnectedProject && (
        <div className="option-row" style={{ paddingTop: '12px' }}>
          <div>
            <h5>Push to Handoff</h5>
            <p style={{ fontSize: '11px', color: '#666' }}>
              {linkedComponentId ? 'Update' : 'Send'} this component to the Handoff platform project{' '}
              <strong>{connectedProjects[0][1].projectName}</strong>.
            </p>
            {pushing && pushProgress && (
              <p style={{ fontSize: '11px', color: '#0969da', marginTop: '4px' }}>
                {pushProgress}
              </p>
            )}
          </div>
          <div>
            <button
              className="btn-primary"
              disabled={pushing}
              onClick={handlePushToHandoff}
              style={{ opacity: pushing ? 0.6 : 1 }}
            >
              {pushing ? 'Pushing…' : 'Push to Handoff'}
            </button>
            {pushStatus === 'success' && (
              <p style={{ fontSize: '11px', color: '#007700', marginTop: '6px' }}>
                ✓ {pushMessage}
              </p>
            )}
            {pushStatus === 'error' && (
              <p style={{ fontSize: '11px', color: '#cc0000', marginTop: '6px' }}>
                ✗ {pushMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface IPropertyItemProps {
  property: IHandoffProperty;
  index: number;
  onUpdate: (updates: Partial<IHandoffProperty>) => void;
  onRemove: () => void;
}

const PropertyItem: React.FunctionComponent<IPropertyItemProps> = ({
  property,
  index,
  onUpdate,
  onRemove,
}) => {
  const [name, setName] = useState(property.name);
  const [key, setKey] = useState(property.key);
  const [description, setDescription] = useState(property.description || '');
  const [defaultVal, setDefaultVal] = useState(
    typeof property.default === 'string' ? property.default : (property.default ? JSON.stringify(property.default) : '')
  );
  const [required, setRequired] = useState(property.rules?.required || false);

  useEffect(() => {
    setName(property.name);
    setKey(property.key);
    setDescription(property.description || '');
    setDefaultVal(typeof property.default === 'string' ? property.default : (property.default ? JSON.stringify(property.default) : ''));
    setRequired(property.rules?.required || false);
  }, [property]);

  const commitUpdates = useCallback(() => {
    let parsedDefault: any = defaultVal;
    if (property.type === 'object' || property.type === 'button' || property.type === 'link' || property.type === 'image') {
      try {
        parsedDefault = JSON.parse(defaultVal);
      } catch {
        parsedDefault = defaultVal;
      }
    }

    onUpdate({
      name,
      key,
      description: description || undefined,
      default: parsedDefault || undefined,
      rules: required ? { ...property.rules, required } : property.rules,
    });
  }, [name, key, description, defaultVal, required, property, onUpdate]);

  return (
    <Accordion.Item value={`prop-${index}`} className="AccordionItem">
      <Accordion.Header className="AccordionHeader">
        <Accordion.Trigger className="AccordionTrigger">
          <div>
            <ChevronDownIcon className="AccordionChevron" aria-hidden />
            {property.name || '(unnamed)'}
          </div>
          <div>
            <span className="mono">{property.type}</span>
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="AccordionContent">
        <div className="AccordionContentText" style={{ padding: '8px 0' }}>
          <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <Form.Field className="FormField" name="propName" style={{ flex: 1 }}>
                <Form.Label className="FormLabel">Name</Form.Label>
                <Form.Control asChild>
                  <input
                    className="Input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={commitUpdates}
                  />
                </Form.Control>
              </Form.Field>
              <Form.Field className="FormField" name="propKey" style={{ flex: 1 }}>
                <Form.Label className="FormLabel">Key</Form.Label>
                <Form.Control asChild>
                  <input
                    className="Input"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    onBlur={commitUpdates}
                  />
                </Form.Control>
              </Form.Field>
            </div>
            <Form.Field className="FormField" name="propType" style={{ marginBottom: '8px' }}>
              <Form.Label className="FormLabel">Type</Form.Label>
              <Form.Control asChild>
                <select
                  className="Input"
                  value={property.type}
                  onChange={(e) => onUpdate({ type: e.target.value as HandoffPropertyType })}
                >
                  {HandoffPropertyTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Form.Control>
            </Form.Field>
            <Form.Field className="FormField" name="propDescription" style={{ marginBottom: '8px' }}>
              <Form.Label className="FormLabel">Description</Form.Label>
              <Form.Control asChild>
                <input
                  className="Input"
                  placeholder="Property description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={commitUpdates}
                />
              </Form.Control>
            </Form.Field>
            {property.linkedNodePath && (
              <div style={{ marginBottom: '8px' }}>
                <small className="mono" style={{ color: '#999' }}>
                  Linked: {property.linkedNodePath}
                </small>
              </div>
            )}
            {property.linkedPropertyName && (
              <div style={{ marginBottom: '8px' }}>
                <small className="mono" style={{ color: '#999' }}>
                  Figma Property: {property.linkedPropertyName}
                </small>
              </div>
            )}
            <Form.Field className="FormField" name="propDefault" style={{ marginBottom: '8px' }}>
              <Form.Label className="FormLabel">Default Value</Form.Label>
              <Form.Control asChild>
                <textarea
                  className="Textarea"
                  placeholder="Default value..."
                  value={defaultVal}
                  rows={2}
                  onChange={(e) => setDefaultVal(e.target.value)}
                  onBlur={commitUpdates}
                />
              </Form.Control>
            </Form.Field>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => {
                  setRequired(e.target.checked);
                  onUpdate({ rules: { ...property.rules, required: e.target.checked } });
                }}
              />
              <label className="FormLabel" style={{ margin: 0 }}>Required</label>
            </div>
          </Form.Root>
          <div style={{ textAlign: 'right', marginTop: '4px' }}>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); onRemove(); }}
              style={{ fontSize: '11px', color: '#e54d2e' }}
            >
              Remove Property
            </a>
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
};

export default PropertiesView;
