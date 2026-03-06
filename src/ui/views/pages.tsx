import React, { useCallback, useMemo, useState } from "react";
import * as Form from '@radix-ui/react-form';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDownIcon, ChevronUpIcon, ExclamationTriangleIcon } from '@radix-ui/react-icons';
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
} from "../../common/messages/definitions";
import { FigmaRpc } from "../../common/messages/rpc";
import figmaMessages from "../../common/messages/bus";
import { generatePageJs, ImageUrlMap, resolveImagePlaceholders } from "../generators/page-js";
import { CodeExport } from "../components/code-export";
import { slugify } from "../utils";
import { uploadImage, isServiceConfigured } from "../services/image-upload";
import { buildImageZip, downloadBlob, ZipImageEntry } from "../services/image-zip";

const PagesView: React.FunctionComponent = () => {
  const { selection, userPluginSettings } = usePluginContext();
  const [instances, setInstances] = useState<IFrameInstanceInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [scannedFrameId, setScannedFrameId] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageProgress, setImageProgress] = useState('');
  const [exportedCode, setExportedCode] = useState('');

  const [meta, setMeta] = useState<IHandoffPageMeta>({
    title: '',
    description: '',
    group: 'Templates',
  });

  const selectedFrameId = useMemo(() => {
    if (selection && selection.length === 1) {
      const sel = selection[0];
      if (!sel.componentSetId && sel.nodeId) {
        return sel.nodeId;
      }
    }
    return null;
  }, [selection]);

  const scanFrame = useCallback(async () => {
    if (!selectedFrameId) return;
    setLoading(true);
    try {
      const result = await FigmaRpc.call(getFrameInstancesFromMain, { frameNodeId: selectedFrameId });
      setInstances(result);
      setScannedFrameId(selectedFrameId);
    } catch (error) {
      console.error("Failed to scan frame:", error);
      setInstances([]);
    }
    setLoading(false);
  }, [selectedFrameId]);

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

  const undefinedCount = useMemo(
    () => instances.filter(i => !i.propertiesDefined).length,
    [instances]
  );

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

  const serviceConfigured = useMemo(() => {
    if (!userPluginSettings) return false;
    return isServiceConfigured(
      userPluginSettings.handoffServiceUrl,
      userPluginSettings.handoffApiKey
    );
  }, [userPluginSettings]);

  const buildPageData = useCallback((urlMap: ImageUrlMap): IHandoffPage => {
    const components = instances
      .map(inst => inst.handoffComponentId || inst.componentSetName || inst.instanceName)
      .map(id => slugify(id));

    const values = instances.map(inst =>
      resolveImagePlaceholders(inst.propertyValues, urlMap)
    );

    return {
      meta,
      components,
      previews: {
        default: {
          title: 'Default',
          values,
        },
      },
    };
  }, [meta, instances]);

  const handleExportWithImages = useCallback(async () => {
    setShowExport(true);

    if (totalImageCount === 0) {
      const pageData = buildPageData({});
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

    if (serviceConfigured) {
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
          const result = await uploadImage(
            userPluginSettings.handoffServiceUrl,
            userPluginSettings.handoffApiKey,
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
          const zipName = `${slugify(meta.title || 'page')}-images.zip`;
          downloadBlob(zipBlob, zipName);
        } catch (error) {
          console.error('Failed to create zip:', error);
        }
      }
    }

    setImageProgress('');
    setImageProcessing(false);

    const pageData = buildPageData(urlMap);
    setExportedCode(generatePageJs(pageData));
  }, [allImages, totalImageCount, serviceConfigured, userPluginSettings, buildPageData, meta.title]);

  return (
    <div className="main-content" style={{ flexDirection: 'column' }}>
      <div style={{ padding: '16px', overflow: 'auto', flex: 1 }}>
        <h2>Pages</h2>
        <p style={{ marginBottom: '16px' }}>
          Select a frame in Figma that contains component instances, then scan it to generate a Handoff page definition.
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
            <div className="option-row">
              <div>
                <h5>Page Metadata</h5>
                <p style={{ marginBottom: '8px' }}>Basic page information for the Handoff export.</p>
              </div>
              <div>
                <Form.Root className="FormRoot" onSubmit={(e) => e.preventDefault()}>
                  <Form.Field className="FormField" name="pageTitle" style={{ marginBottom: '12px' }}>
                    <Form.Label className="FormLabel">Title</Form.Label>
                    <Form.Control asChild>
                      <input
                        className="Input"
                        placeholder="Page Title"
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
                        placeholder="Page description..."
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
                  {instances.map((inst, index) => (
                    <Accordion.Item key={inst.instanceNodeId + index} value={`inst-${index}`} className="AccordionItem">
                      <Accordion.Header className="AccordionHeader">
                        <Accordion.Trigger className="AccordionTrigger">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ChevronDownIcon className="AccordionChevron" aria-hidden />
                            <span className="mono" style={{ marginRight: '4px' }}>{index + 1}.</span>
                            {inst.instanceName}
                            {!inst.propertiesDefined && (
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
                          {!inst.propertiesDefined && (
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
                  ))}
                </Accordion.Root>
              </div>
            </div>

            <div className="option-row" style={{ paddingBottom: '0' }}>
              <div>
                <h5>Export</h5>
                <p>Generate the page.js file for Handoff.</p>
                {totalImageCount > 0 && (
                  <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                    {totalImageCount} image{totalImageCount !== 1 ? 's' : ''} detected.
                    {serviceConfigured
                      ? ' Images will be uploaded to the Handoff service.'
                      : ' Images will be bundled as a zip download (configure service in Settings for direct upload).'}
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
                      handleExportWithImages();
                    }
                  }}
                >
                  {imageProcessing ? 'Processing...' : showExport ? 'Hide Preview' : 'Generate page.js'}
                </button>
              </div>
            </div>

            {showExport && exportedCode && (
              <div className="code-preview-wrapper" style={{ marginTop: '8px' }}>
                <CodeExport code={exportedCode} filename={`${slugify(meta.title || 'page')}.js`} />
              </div>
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
  );
};

export default PagesView;
