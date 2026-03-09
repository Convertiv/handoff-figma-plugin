import React, { useCallback, useEffect, useMemo, useState } from "react";
import * as Form from '@radix-ui/react-form';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDownIcon, ChevronUpIcon, ExclamationTriangleIcon, Link2Icon, FrameIcon } from '@radix-ui/react-icons';
import { usePluginContext } from "../contexts/plugin-context";
import {
  IHandoffPage,
  IHandoffPageMeta,
  IFrameInstanceInfo,
  IDetectedImage,
} from "../../common/types";
import {
  getFrameInstancesFromMain,
  navigateToComponentProperties,
  exportImageFromMain,
  getFileKeyFromMain,
  changeSelection,
  getHandoffLinksFromMain,
} from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";
import figmaMessages from "../../common/messages/bus";
import { generatePageJs, ImageUrlMap, resolveImagePlaceholders } from "../generators/page-js";
import { CodeExport } from "../components/code-export";
import { slugify } from "../utils";
import {
  uploadAsset,
  pushPattern,
  updatePattern,
  listPatterns,
  updatePatternPluginMeta,
  type HandoffPattern,
} from "../services/handoff-api";
import { buildImageZip, downloadBlob, ZipImageEntry } from "../services/image-zip";

const PagesView: React.FunctionComponent = () => {
  const { selection, activeProject } = usePluginContext();
  const [instances, setInstances] = useState<IFrameInstanceInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [scannedFrameId, setScannedFrameId] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageProgress, setImageProgress] = useState('');
  const [exportedCode, setExportedCode] = useState('');

  const [pushing, setPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [pushMessage, setPushMessage] = useState('');

  const [meta, setMeta] = useState<IHandoffPageMeta>({
    title: '',
    description: '',
    group: 'Templates',
  });

  // Platform patterns sidebar state
  const [platformPatterns, setPlatformPatterns] = useState<HandoffPattern[]>([]);
  const [patternsLoading, setPatternsLoading] = useState(false);
  const [linkingPatternId, setLinkingPatternId] = useState<string | null>(null);

  // Pattern link state
  const [linkedPatternId, setLinkedPatternId] = useState<string | null>(null);
  const [patternViewMode, setPatternViewMode] = useState<'scan' | 'gate' | 'edit'>('scan');

  // Component link validation
  const [linkCheckDone, setLinkCheckDone] = useState(false);

  const selectedFrameId = useMemo(() => {
    if (selection && selection.length === 1) {
      const sel = selection[0];
      if (!sel.componentSetId && sel.nodeId) {
        return sel.nodeId;
      }
    }
    return null;
  }, [selection]);

  const hasConnectedProject = !!activeProject;

  // Fetch patterns from the platform when connected
  useEffect(() => {
    if (!hasConnectedProject) {
      setPlatformPatterns([]);
      return;
    }
    const { projectId, grant } = activeProject!;
    setPatternsLoading(true);
    listPatterns(projectId, grant.token)
      .then(setPlatformPatterns)
      .catch((err) => console.error('Failed to load patterns:', err))
      .finally(() => setPatternsLoading(false));
  }, [hasConnectedProject, activeProject]);

  // Check component links after scanning
  const checkComponentLinks = useCallback(async (scannedInstances: IFrameInstanceInfo[]) => {
    if (!hasConnectedProject) {
      setLinkCheckDone(true);
      return scannedInstances;
    }

    const uniqueSetIds = [...new Set(
      scannedInstances
        .map(inst => inst.componentSetId)
        .filter((id): id is string => !!id)
    )];

    if (uniqueSetIds.length === 0) {
      setLinkCheckDone(true);
      return scannedInstances;
    }

    try {
      const links = await FigmaRpc.call(getHandoffLinksFromMain, { nodeIds: uniqueSetIds });

      const enriched = scannedInstances.map(inst => {
        if (!inst.componentSetId) return { ...inst, handoffLink: null };
        const link = links[inst.componentSetId];
        if (link?.componentId && link?.projectId) {
          return {
            ...inst,
            handoffLink: { componentId: link.componentId, projectId: link.projectId },
            handoffComponentId: inst.handoffComponentId || link.componentId,
          };
        }
        return { ...inst, handoffLink: null };
      });

      setLinkCheckDone(true);
      return enriched;
    } catch (err) {
      console.error('Failed to check component links:', err);
      setLinkCheckDone(true);
      return scannedInstances;
    }
  }, [hasConnectedProject]);

  const scanFrame = useCallback(async () => {
    if (!selectedFrameId) return;
    setLoading(true);
    setLinkCheckDone(false);
    try {
      const result = await FigmaRpc.call(getFrameInstancesFromMain, { frameNodeId: selectedFrameId });
      const enriched = await checkComponentLinks(result);
      setInstances(enriched);
      setScannedFrameId(selectedFrameId);

      // Check if this frame is already linked to a platform pattern
      if (hasConnectedProject) {
        const linkedPattern = platformPatterns.find(p =>
          (p.pluginMeta as any)?.figmaFrameNodeId === selectedFrameId
        );
        if (linkedPattern) {
          setLinkedPatternId(linkedPattern.id);
          const config = linkedPattern.configJson ?? {};
          setMeta({
            title: (config.title as string) || linkedPattern.name,
            description: (config.description as string) || '',
            group: (config.group as string) || 'Templates',
            image: config.image as string | undefined,
            figma: config.figma as string | undefined,
          });
          setPatternViewMode('edit');
        } else {
          setLinkedPatternId(null);
          setPatternViewMode(hasConnectedProject ? 'gate' : 'edit');
        }
      } else {
        setPatternViewMode('edit');
      }
    } catch (error) {
      console.error("Failed to scan frame:", error);
      setInstances([]);
    }
    setLoading(false);
  }, [selectedFrameId, checkComponentLinks, hasConnectedProject, platformPatterns]);

  // Counts
  const unlinkedInstances = useMemo(
    () => hasConnectedProject && linkCheckDone
      ? instances.filter(i => !i.handoffLink)
      : [],
    [instances, hasConnectedProject, linkCheckDone]
  );

  const allComponentsLinked = useMemo(
    () => !hasConnectedProject || (linkCheckDone && unlinkedInstances.length === 0),
    [hasConnectedProject, linkCheckDone, unlinkedInstances]
  );

  const undefinedCount = useMemo(
    () => instances.filter(i => !i.propertiesDefined).length,
    [instances]
  );

  const updateInstanceComponentId = useCallback((index: number, newId: string) => {
    setInstances(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], handoffComponentId: newId };
      return updated;
    });
  }, []);

  const moveInstance = useCallback((index: number, direction: 'up' | 'down') => {
    setInstances(prev => {
      const updated = [...prev];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= updated.length) return prev;
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return updated;
    });
  }, []);

  const removeInstance = useCallback((index: number) => {
    setInstances(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleDefineProperties = useCallback((componentSetId: string | null) => {
    if (!componentSetId) return;
    figmaMessages.publish(navigateToComponentProperties({ componentSetId }));
  }, []);

  const allImages = useMemo(() => {
    const images: (IDetectedImage & { instanceIndex: number })[] = [];
    instances.forEach((inst, idx) => {
      inst.images.forEach(img => {
        images.push({ ...img, instanceIndex: idx });
      });
    });
    return images;
  }, [instances]);

  const totalImageCount = allImages.length;

  // ── Pattern sidebar handlers ──

  const handlePatternClick = useCallback(async (pattern: HandoffPattern) => {
    const frameNodeId = (pattern.pluginMeta as any)?.figmaFrameNodeId as string | undefined;
    if (frameNodeId) {
      figmaMessages.publish(changeSelection({ nodeId: frameNodeId }));
      const config = pattern.configJson ?? {};
      setMeta({
        title: (config.title as string) || pattern.name,
        description: (config.description as string) || '',
        group: (config.group as string) || 'Templates',
        image: config.image as string | undefined,
        figma: config.figma as string | undefined,
      });
      setLinkedPatternId(pattern.id);
    } else {
      setLinkingPatternId(pattern.id);
    }
  }, []);

  const handleLinkFrame = useCallback(async (patternId: string) => {
    if (!selectedFrameId || !activeProject) return;
    const { projectId, grant } = activeProject;

    try {
      const { fileKey } = await FigmaRpc.call(getFileKeyFromMain, null);
      const encodedNodeId = encodeURIComponent(selectedFrameId);
      const figmaUrl = fileKey
        ? `https://www.figma.com/design/${fileKey}?node-id=${encodedNodeId}`
        : undefined;

      await updatePatternPluginMeta(projectId, patternId, grant.token, {
        figmaFrameNodeId: selectedFrameId,
      });

      if (figmaUrl) {
        const pattern = platformPatterns.find(p => p.id === patternId);
        if (pattern) {
          const existingConfig = pattern.configJson ?? {};
          const updatedConfig = { ...existingConfig, figma: figmaUrl };
          const lines: string[] = [];
          lines.push('module.exports = {');
          for (const [k, v] of Object.entries(updatedConfig)) {
            lines.push(`  ${k}: ${JSON.stringify(v)},`);
          }
          lines.push('};');
          await updatePattern(projectId, patternId, grant.token, {
            configJs: lines.join('\n'),
          });
        }
      }

      setPlatformPatterns(prev =>
        prev.map(p =>
          p.id === patternId
            ? { ...p, pluginMeta: { ...(p.pluginMeta ?? {}), figmaFrameNodeId: selectedFrameId } }
            : p
        )
      );

      setLinkedPatternId(patternId);
      setLinkingPatternId(null);

      const pattern = platformPatterns.find(p => p.id === patternId);
      if (pattern) {
        const config = pattern.configJson ?? {};
        setMeta({
          title: (config.title as string) || pattern.name,
          description: (config.description as string) || '',
          group: (config.group as string) || 'Templates',
          image: config.image as string | undefined,
          figma: config.figma as string | undefined,
        });
      }
      setPatternViewMode('edit');
    } catch (err) {
      console.error('Failed to link frame:', err);
    }
  }, [selectedFrameId, activeProject, platformPatterns]);

  // ── Pattern gate handlers ──

  const handleLinkToPattern = useCallback((patternId: string) => {
    const pattern = platformPatterns.find(p => p.id === patternId);
    if (!pattern || !activeProject) return;
    const { projectId, grant } = activeProject;

    setLinkedPatternId(patternId);

    const config = pattern.configJson ?? {};
    setMeta({
      title: (config.title as string) || pattern.name,
      description: (config.description as string) || '',
      group: (config.group as string) || 'Templates',
      image: config.image as string | undefined,
      figma: config.figma as string | undefined,
    });

    if (scannedFrameId) {
      updatePatternPluginMeta(projectId, patternId, grant.token, {
        figmaFrameNodeId: scannedFrameId,
      }).then(() => {
        setPlatformPatterns(prev =>
          prev.map(p =>
            p.id === patternId
              ? { ...p, pluginMeta: { ...(p.pluginMeta ?? {}), figmaFrameNodeId: scannedFrameId } }
              : p
          )
        );
      }).catch(err => console.error('Failed to save pattern link:', err));
    }

    setPatternViewMode('edit');
  }, [platformPatterns, activeProject, scannedFrameId]);

  const handleCreateNewPattern = useCallback(() => {
    setLinkedPatternId(null);
    setMeta({
      title: '',
      description: '',
      group: 'Templates',
    });
    setPatternViewMode('edit');
  }, []);

  // ── Build page data ──

  const buildPageData = useCallback((urlMap: ImageUrlMap, thumbnailUrl?: string, figmaUrl?: string): IHandoffPage => {
    const components = instances
      .map(inst => {
        if (inst.handoffLink?.componentId) {
          const slug = inst.handoffComponentId || inst.componentSetName || inst.instanceName;
          return slugify(slug);
        }
        return slugify(inst.handoffComponentId || inst.componentSetName || inst.instanceName);
      });

    const values = instances.map(inst => {
      const resolved = resolveImagePlaceholders(inst.propertyValues, urlMap);

      for (const img of inst.images) {
        const key = img.propertyKey || slugify(img.nodeName);
        if (!(key in resolved)) {
          const url = urlMap[img.imageHash];
          if (url) {
            resolved[key] = { src: url, alt: img.nodeName };
          }
        }
      }

      return resolved;
    });

    const pageMeta: IHandoffPageMeta = { ...meta };
    if (thumbnailUrl) {
      pageMeta.image = thumbnailUrl;
    }
    if (figmaUrl) {
      pageMeta.figma = figmaUrl;
    }

    return {
      meta: pageMeta,
      components,
      previews: {
        default: {
          title: 'Default',
          values,
        },
      },
    };
  }, [meta, instances]);

  const getFigmaUrl = useCallback(async (): Promise<string | undefined> => {
    if (!scannedFrameId) return undefined;
    try {
      const { fileKey } = await FigmaRpc.call(getFileKeyFromMain, null);
      if (fileKey) {
        const encodedNodeId = encodeURIComponent(scannedFrameId);
        return `https://www.figma.com/design/${fileKey}?node-id=${encodedNodeId}`;
      }
    } catch (error) {
      console.error('Failed to get file key:', error);
    }
    return undefined;
  }, [scannedFrameId]);

  const handleGeneratePreview = useCallback(async () => {
    setShowExport(true);

    const figmaUrl = await getFigmaUrl();

    if (totalImageCount === 0) {
      const pageData = buildPageData({}, undefined, figmaUrl);
      setExportedCode(generatePageJs(pageData));
      return;
    }

    setImageProcessing(true);

    const uniqueImages = new Map<string, IDetectedImage & { instanceIndex: number }>();
    for (const img of allImages) {
      if (!uniqueImages.has(img.imageHash)) {
        uniqueImages.set(img.imageHash, img);
      }
    }

    const urlMap: ImageUrlMap = {};

    if (hasConnectedProject && activeProject) {
      const { projectId, grant } = activeProject;
      let processed = 0;
      const total = uniqueImages.size;

      for (const [hash, img] of uniqueImages) {
        processed++;
        setImageProgress(`Uploading image ${processed}/${total}: ${img.nodeName}...`);

        try {
          const exportResult = await FigmaRpc.call(exportImageFromMain, {
            nodeId: img.nodeId,
            format: 'PNG',
            scale: 2,
          });

          const bytes = new Uint8Array(exportResult.bytes);
          const result = await uploadAsset(
            projectId,
            grant.token,
            bytes,
            exportResult.filename,
            exportResult.mimeType
          );

          urlMap[hash] = result.url;
        } catch (error) {
          console.error(`Failed to upload image ${img.nodeName}:`, error);
          const safeName = img.nodeName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
          urlMap[hash] = `/images/${safeName}.png`;
        }
      }
    } else {
      const zipEntries: ZipImageEntry[] = [];
      let processed = 0;
      const total = uniqueImages.size;

      for (const [hash, img] of uniqueImages) {
        processed++;
        setImageProgress(`Exporting image ${processed}/${total}: ${img.nodeName}...`);

        try {
          const exportResult = await FigmaRpc.call(exportImageFromMain, {
            nodeId: img.nodeId,
            format: 'PNG',
            scale: 2,
          });

          const bytes = new Uint8Array(exportResult.bytes);
          zipEntries.push({ filename: exportResult.filename, bytes });
          urlMap[hash] = `/images/${exportResult.filename}`;
        } catch (error) {
          console.error(`Failed to export image ${img.nodeName}:`, error);
          const safeName = img.nodeName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
          urlMap[hash] = `/images/${safeName}.png`;
        }
      }

      if (zipEntries.length > 0) {
        setImageProgress('Building zip file...');
        try {
          const zipBlob = await buildImageZip(zipEntries);
          const zipName = `${slugify(meta.title || 'pattern')}-images.zip`;
          downloadBlob(zipBlob, zipName);
        } catch (error) {
          console.error('Failed to create zip:', error);
        }
      }
    }

    setImageProgress('');
    setImageProcessing(false);

    const pageData = buildPageData(urlMap, undefined, figmaUrl);
    setExportedCode(generatePageJs(pageData));
  }, [allImages, totalImageCount, hasConnectedProject, activeProject, buildPageData, meta.title, getFigmaUrl]);

  const handlePushToHandoff = useCallback(async () => {
    if (!activeProject) return;
    const { projectId, grant } = activeProject;

    setPushing(true);
    setPushStatus('idle');
    setPushMessage('');

    try {
      setImageProgress('Uploading images…');

      const uniqueImages = new Map<string, IDetectedImage & { instanceIndex: number }>();
      for (const img of allImages) {
        if (!uniqueImages.has(img.imageHash)) {
          uniqueImages.set(img.imageHash, img);
        }
      }

      const urlMap: ImageUrlMap = {};
      let processed = 0;
      const total = uniqueImages.size;

      for (const [hash, img] of uniqueImages) {
        processed++;
        setImageProgress(`Uploading image ${processed}/${total}: ${img.nodeName}…`);
        try {
          const exportResult = await FigmaRpc.call(exportImageFromMain, {
            nodeId: img.nodeId,
            format: 'PNG',
            scale: 2,
          });
          const bytes = new Uint8Array(exportResult.bytes);
          const result = await uploadAsset(projectId, grant.token, bytes, exportResult.filename, exportResult.mimeType);
          urlMap[hash] = result.url;
        } catch (error) {
          console.error(`Failed to upload image ${img.nodeName}:`, error);
          const safeName = img.nodeName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
          urlMap[hash] = `/images/${safeName}.png`;
        }
      }

      let thumbnailUrl: string | undefined;
      if (scannedFrameId) {
        setImageProgress('Capturing frame thumbnail…');
        try {
          const thumbExport = await FigmaRpc.call(exportImageFromMain, {
            nodeId: scannedFrameId,
            format: 'PNG',
            scale: 1,
          });
          const thumbBytes = new Uint8Array(thumbExport.bytes);
          const thumbFilename = `${slugify(meta.title || 'pattern')}-thumbnail.png`;
          const thumbResult = await uploadAsset(projectId, grant.token, thumbBytes, thumbFilename, 'image/png');
          thumbnailUrl = thumbResult.url;
        } catch (error) {
          console.error('Failed to upload thumbnail:', error);
        }
      }

      setImageProgress('Pushing pattern…');

      const figmaUrl = await getFigmaUrl();
      const pageData = buildPageData(urlMap, thumbnailUrl, figmaUrl);
      const configJs = generatePageJs(pageData);

      let result: HandoffPattern;

      if (linkedPatternId) {
        result = await updatePattern(projectId, linkedPatternId, grant.token, {
          name: meta.title || 'Untitled Pattern',
          configJs,
        });
        setPushMessage(`Updated "${result.name}" in Handoff.`);
      } else {
        result = await pushPattern(projectId, grant.token, {
          name: meta.title || 'Untitled Pattern',
          configJs,
        });

        if (scannedFrameId) {
          await updatePatternPluginMeta(projectId, result.id, grant.token, {
            figmaFrameNodeId: scannedFrameId,
          });
        }

        setLinkedPatternId(result.id);
        setPushMessage(`Created "${result.name}" in Handoff.`);
      }

      setExportedCode(configJs);
      setShowExport(true);
      setPushStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Push failed';
      setPushMessage(msg);
      setPushStatus('error');
    } finally {
      setImageProgress('');
      setPushing(false);
    }
  }, [activeProject, allImages, scannedFrameId, buildPageData, meta.title, getFigmaUrl, linkedPatternId]);

  return (
    <div className="main-content">
      {/* Sidebar — platform patterns */}
      {hasConnectedProject && (
        <div className="patterns-sidebar" style={{
          width: '180px',
          minWidth: '180px',
          borderRight: '1px solid #e5e5e5',
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{ padding: '10px 10px 6px', borderBottom: '1px solid #eee' }}>
            <h5 style={{ fontSize: '11px', margin: 0, color: '#333' }}>Platform Patterns</h5>
          </div>
          {patternsLoading && (
            <p style={{ fontSize: '10px', color: '#999', padding: '10px', textAlign: 'center' }}>Loading…</p>
          )}
          {!patternsLoading && platformPatterns.length === 0 && (
            <p style={{ fontSize: '10px', color: '#999', padding: '10px' }}>No patterns in project.</p>
          )}
          <div style={{ flex: 1, overflow: 'auto' }}>
            {platformPatterns.map((pattern) => {
              const isLinked = !!(pattern.pluginMeta as any)?.figmaFrameNodeId;
              const isLinking = linkingPatternId === pattern.id;
              const isActive = linkedPatternId === pattern.id;
              return (
                <div key={pattern.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <button
                    onClick={() => handlePatternClick(pattern)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 10px',
                      border: 'none',
                      background: isActive ? '#e8f0fe' : isLinking ? '#f0f7ff' : 'transparent',
                      cursor: 'pointer',
                      fontSize: '11px',
                    }}
                    title={isLinked ? 'Navigate to linked frame' : 'Click to link a frame'}
                  >
                    {isLinked ? (
                      <Link2Icon style={{ flexShrink: 0, color: '#0969da' }} />
                    ) : (
                      <FrameIcon style={{ flexShrink: 0, color: '#999' }} />
                    )}
                    <span style={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: isLinked ? '#333' : '#666',
                    }}>
                      {pattern.name}
                    </span>
                  </button>
                  {isLinking && (
                    <div style={{ padding: '4px 10px 8px', fontSize: '10px' }}>
                      {selectedFrameId ? (
                        <>
                          <p style={{ color: '#666', margin: '0 0 4px' }}>
                            Link to selected frame?
                          </p>
                          <button
                            className="btn-sm"
                            onClick={() => handleLinkFrame(pattern.id)}
                            style={{ fontSize: '10px', marginRight: '4px' }}
                          >
                            Link Frame
                          </button>
                          <button
                            className="btn-sm"
                            onClick={() => setLinkingPatternId(null)}
                            style={{ fontSize: '10px' }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <p style={{ color: '#999', margin: 0 }}>
                          Select a frame in Figma first, then click here again.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, flexDirection: 'column', display: 'flex', minWidth: 0 }}>
      <div style={{ padding: '16px', overflow: 'auto', flex: 1, minHeight: 0 }}>
        <h2>Patterns</h2>
        <p style={{ marginBottom: '16px' }}>
          Select a frame in Figma that contains component instances, then scan it to generate a Handoff pattern definition.
        </p>

        <div className="option-row">
          <div>
            <h5>Frame Selection</h5>
            <p style={{ marginBottom: '8px' }}>
              {selectedFrameId
                ? `Frame selected: ${selectedFrameId}`
                : 'Select a frame (not a component set) in Figma to begin.'
              }
            </p>
          </div>
          <div>
            <button
              className="btn-primary"
              disabled={!selectedFrameId || loading}
              onClick={scanFrame}
            >
              {loading ? 'Scanning...' : 'Scan Frame'}
            </button>
          </div>
        </div>

        {scannedFrameId && instances.length > 0 && (
          <>
            {/* Pattern gate: link or create (only when connected and not yet linked) */}
            {hasConnectedProject && patternViewMode === 'gate' && (
              <div className="option-row">
                <div>
                  <h5>Link to Handoff Pattern</h5>
                  <p style={{ marginBottom: '14px' }}>
                    Link this frame to an existing Handoff pattern in{' '}
                    <strong>{activeProject?.grant?.projectName}</strong>, or create a new one.
                  </p>
                </div>
                <div>
                  <select
                    className="Input"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) handleLinkToPattern(e.target.value);
                    }}
                    style={{ marginBottom: '12px' }}
                  >
                    <option value="">— Select a pattern —</option>
                    {platformPatterns
                      .filter(p => !(p.pluginMeta as any)?.figmaFrameNodeId)
                      .map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))
                    }
                  </select>
                  <button
                    className="btn-primary"
                    onClick={handleCreateNewPattern}
                    style={{ width: '100%' }}
                  >
                    Create New Pattern
                  </button>
                </div>
              </div>
            )}

            {/* Show the edit form when in edit mode (or when not connected to platform) */}
            {(patternViewMode === 'edit' || !hasConnectedProject) && (
              <>
                {/* Pattern link indicator */}
                {hasConnectedProject && linkedPatternId && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    backgroundColor: '#f0f7ff',
                    borderRadius: '4px',
                    marginBottom: '12px',
                    fontSize: '11px',
                    color: '#0550ae',
                  }}>
                    <span style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#0969da',
                      flexShrink: 0,
                    }} />
                    Linked to pattern: <strong>
                      {platformPatterns.find(p => p.id === linkedPatternId)?.name || linkedPatternId}
                    </strong>
                  </div>
                )}
                {hasConnectedProject && !linkedPatternId && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    backgroundColor: '#fffce0',
                    borderRadius: '4px',
                    marginBottom: '12px',
                    fontSize: '11px',
                    color: '#6f5d00',
                  }}>
                    <span>New pattern — will be created on first push</span>
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); setPatternViewMode('gate'); }}
                      style={{ fontSize: '11px', color: '#0969da' }}
                    >
                      Link existing instead
                    </a>
                  </div>
                )}

                <div className="option-row">
                  <div>
                    <h5>Pattern Metadata</h5>
                    <p style={{ marginBottom: '8px' }}>Basic pattern information for the Handoff export.</p>
                  </div>
                  <div>
                    <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
                      <Form.Field className="FormField" name="pageTitle" style={{ marginBottom: '12px' }}>
                        <Form.Label className="FormLabel">Title</Form.Label>
                        <Form.Control asChild>
                          <input
                            className="Input"
                            placeholder="Pattern Title"
                            value={meta.title}
                            onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                          />
                        </Form.Control>
                      </Form.Field>
                      <Form.Field className="FormField" name="pageDescription" style={{ marginBottom: '12px' }}>
                        <Form.Label className="FormLabel">Description</Form.Label>
                        <Form.Control asChild>
                          <textarea
                            className="Textarea"
                            placeholder="Pattern description..."
                            value={meta.description}
                            onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                          />
                        </Form.Control>
                      </Form.Field>
                      <Form.Field className="FormField" name="pageGroup" style={{ marginBottom: '12px' }}>
                        <Form.Label className="FormLabel">Group</Form.Label>
                        <Form.Control asChild>
                          <input
                            className="Input"
                            placeholder="Templates"
                            value={meta.group}
                            onChange={(e) => setMeta({ ...meta, group: e.target.value })}
                          />
                        </Form.Control>
                      </Form.Field>
                    </Form.Root>
                  </div>
                </div>

                <div className="option-row">
                  <div>
                    <h5>Component Instances ({instances.length})</h5>
                    <p style={{ marginBottom: '8px' }}>
                      Detected component instances in the frame. You can reorder, remove, or adjust component IDs.
                    </p>

                    {/* Unlinked component warning */}
                    {hasConnectedProject && linkCheckDone && unlinkedInstances.length > 0 && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 10px',
                        backgroundColor: '#fee2e2',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        fontSize: '11px',
                        color: '#991b1b',
                      }}>
                        <ExclamationTriangleIcon />
                        <span>
                          {unlinkedInstances.length} component{unlinkedInstances.length !== 1 ? 's' : ''} not linked to Handoff.
                          Link all components before pushing this pattern.
                        </span>
                      </div>
                    )}

                    {undefinedCount > 0 && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 10px',
                        backgroundColor: '#fff3cd',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        fontSize: '11px',
                        color: '#856404',
                      }}>
                        <ExclamationTriangleIcon />
                        <span>
                          {undefinedCount} component{undefinedCount !== 1 ? 's' : ''} without defined properties.
                          Values may be incomplete.
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <Accordion.Root type="multiple" className="AccordionRoot">
                      {instances.map((inst, index) => {
                        const isUnlinked = hasConnectedProject && linkCheckDone && !inst.handoffLink;
                        return (
                          <Accordion.Item key={inst.instanceNodeId + index} value={`inst-${index}`} className="AccordionItem">
                            <Accordion.Header className="AccordionHeader">
                              <Accordion.Trigger className="AccordionTrigger">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <ChevronDownIcon className="AccordionChevron" aria-hidden />
                                  <span className="mono" style={{ marginRight: '4px' }}>{index + 1}.</span>
                                  {inst.instanceName}
                                  {isUnlinked && (
                                    <ExclamationTriangleIcon style={{ color: '#dc2626', marginLeft: '4px' }} />
                                  )}
                                  {!inst.propertiesDefined && !isUnlinked && (
                                    <ExclamationTriangleIcon style={{ color: '#e5a00d', marginLeft: '4px' }} />
                                  )}
                                </div>
                                <div>
                                  <span className="mono">{inst.handoffComponentId || inst.componentSetName || '?'}</span>
                                </div>
                              </Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content className="AccordionContent">
                              <div className="AccordionContentText" style={{ padding: '8px 0' }}>
                                {/* Unlinked component warning */}
                                {isUnlinked && (
                                  <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '6px 8px',
                                    backgroundColor: '#fee2e2',
                                    borderRadius: '4px',
                                    marginBottom: '8px',
                                    fontSize: '11px',
                                    color: '#991b1b',
                                  }}>
                                    <span>Not linked to a Handoff component</span>
                                    {inst.componentSetId && (
                                      <a
                                        href="#"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleDefineProperties(inst.componentSetId);
                                        }}
                                        style={{ fontSize: '11px', color: '#0969da', fontWeight: 500 }}
                                      >
                                        Set up in Handoff
                                      </a>
                                    )}
                                  </div>
                                )}

                                {!inst.propertiesDefined && !isUnlinked && (
                                  <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '6px 8px',
                                    backgroundColor: '#fff3cd',
                                    borderRadius: '4px',
                                    marginBottom: '8px',
                                    fontSize: '11px',
                                    color: '#856404',
                                  }}>
                                    <span>Properties not defined — values may be incomplete.</span>
                                    {inst.componentSetId && (
                                      <a
                                        href="#"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleDefineProperties(inst.componentSetId);
                                        }}
                                        style={{ fontSize: '11px', color: '#0969da', fontWeight: 500 }}
                                      >
                                        Define Properties
                                      </a>
                                    )}
                                  </div>
                                )}

                                {inst.handoffLink && (
                                  <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    marginBottom: '8px',
                                    fontSize: '10px',
                                    color: '#0550ae',
                                  }}>
                                    <Link2Icon style={{ width: '10px', height: '10px' }} />
                                    Linked: {inst.handoffLink.componentId}
                                  </div>
                                )}

                                <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
                                  <Form.Field className="FormField" name="componentId" style={{ marginBottom: '8px' }}>
                                    <Form.Label className="FormLabel">Component ID</Form.Label>
                                    <Form.Control asChild>
                                      <input
                                        className="Input"
                                        value={inst.handoffComponentId || inst.componentSetName || ''}
                                        onChange={(e) => updateInstanceComponentId(index, e.target.value)}
                                      />
                                    </Form.Control>
                                  </Form.Field>
                                  {inst.componentSetName && (
                                    <div style={{ marginBottom: '8px' }}>
                                      <small className="mono" style={{ color: '#999' }}>
                                        Source: {inst.componentSetName}
                                      </small>
                                    </div>
                                  )}
                                  {inst.images.length > 0 && (
                                    <div style={{ marginBottom: '8px' }}>
                                      <small className="FormLabel">
                                        Detected Images ({inst.images.length})
                                      </small>
                                      <ul style={{ fontSize: '10px', color: '#666', margin: '4px 0', paddingLeft: '16px' }}>
                                        {inst.images.map((img, imgIdx) => (
                                          <li key={imgIdx}>
                                            {img.nodeName} ({img.width}×{img.height})
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  <div style={{ marginBottom: '8px' }}>
                                    <small className="FormLabel">Property Values</small>
                                    <pre className="mono" style={{
                                      fontSize: '10px',
                                      backgroundColor: '#f5f5f5',
                                      padding: '6px',
                                      borderRadius: '4px',
                                      maxHeight: '120px',
                                      overflow: 'auto',
                                      whiteSpace: 'pre-wrap',
                                    }}>
                                      {JSON.stringify(inst.propertyValues, null, 2)}
                                    </pre>
                                  </div>
                                </Form.Root>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
                                  <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                      className="btn-sm"
                                      disabled={index === 0}
                                      onClick={() => moveInstance(index, 'up')}
                                      title="Move up"
                                    >
                                      <ChevronUpIcon />
                                    </button>
                                    <button
                                      className="btn-sm"
                                      disabled={index === instances.length - 1}
                                      onClick={() => moveInstance(index, 'down')}
                                      title="Move down"
                                    >
                                      <ChevronDownIcon />
                                    </button>
                                  </div>
                                  <a
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); removeInstance(index); }}
                                    style={{ fontSize: '11px', color: '#e54d2e' }}
                                  >
                                    Remove
                                  </a>
                                </div>
                              </div>
                            </Accordion.Content>
                          </Accordion.Item>
                        );
                      })}
                    </Accordion.Root>
                  </div>
                </div>

                {hasConnectedProject && (
                  <div className="option-row" style={{ paddingTop: '12px' }}>
                    <div>
                      <h5>Push to Handoff</h5>
                      <p style={{ fontSize: '11px', color: '#666' }}>
                        {linkedPatternId ? 'Update' : 'Send'} this pattern to the Handoff platform project{' '}
                        <strong>{activeProject?.grant?.projectName}</strong>.
                      </p>
                      {!allComponentsLinked && (
                        <p style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px' }}>
                          Link all components to Handoff before pushing this pattern.
                        </p>
                      )}
                      {totalImageCount > 0 && allComponentsLinked && (
                        <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                          {totalImageCount} image{totalImageCount !== 1 ? 's' : ''} will be uploaded.
                        </p>
                      )}
                      {pushing && imageProgress && (
                        <p style={{ fontSize: '11px', color: '#0969da', marginTop: '4px' }}>
                          {imageProgress}
                        </p>
                      )}
                    </div>
                    <div>
                      <button
                        className="btn-primary"
                        disabled={pushing || !allComponentsLinked}
                        onClick={handlePushToHandoff}
                        style={{ opacity: (pushing || !allComponentsLinked) ? 0.6 : 1 }}
                      >
                        {pushing ? 'Pushing…' : 'Push to Handoff'}
                      </button>
                      {pushStatus === 'success' && (
                        <p style={{ fontSize: '11px', color: '#007700', marginTop: '6px' }}>
                          {pushMessage}
                        </p>
                      )}
                      {pushStatus === 'error' && (
                        <p style={{ fontSize: '11px', color: '#cc0000', marginTop: '6px' }}>
                          {pushMessage}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {!hasConnectedProject && (
                  <div className="option-row" style={{ paddingBottom: '0' }}>
                    <div>
                      <h5>Export</h5>
                      <p>Generate the pattern.js file for Handoff.</p>
                      {totalImageCount > 0 && (
                        <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                          {totalImageCount} image{totalImageCount !== 1 ? 's' : ''} detected.
                          Images will be bundled as a zip download. Connect to the platform for direct upload.
                        </p>
                      )}
                      {imageProcessing && imageProgress && (
                        <p style={{ fontSize: '11px', color: '#0969da', marginTop: '4px' }}>
                          {imageProgress}
                        </p>
                      )}
                    </div>
                    <div>
                      <button
                        className="btn-primary"
                        disabled={imageProcessing}
                        onClick={() => {
                          if (showExport) {
                            setShowExport(false);
                            setExportedCode('');
                          } else {
                            handleGeneratePreview();
                          }
                        }}
                      >
                        {imageProcessing ? 'Processing...' : showExport ? 'Hide Preview' : 'Generate pattern.js'}
                      </button>
                    </div>
                  </div>
                )}

                {showExport && exportedCode && (
                  <div className="code-preview-wrapper" style={{ marginTop: '8px' }}>
                    <CodeExport code={exportedCode} filename={`${slugify(meta.title || 'pattern')}.js`} />
                  </div>
                )}
              </>
            )}
          </>
        )}

        {scannedFrameId && instances.length === 0 && !loading && (
          <div className="option-row">
            <p style={{ color: '#999' }}>No component instances found in the selected frame.</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default PagesView;
