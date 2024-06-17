import figmaMessages from "../../common/messages/bus";
import { IComponentSetMetadata, IHandoffComponentNode } from "../../common/types";
import { isComponentSet } from "../../common/types/node-guards";
import { getHandoffMetadata } from "./metadata";
import { getComponents, getNodeById } from "./nodes";
import { componentsChanged } from "../../common/messages/definitions";
import { setDebug } from "../../common/utilities";

const debug = setDebug('cache');

/**
 * Singleton object that keeps a cache of IHandoffComponentNode objects as a map, indexed by their id.
 * A full parse on large documents takes seconds and creates lag on interactive updates
 * We update the cache on document change events.
 *
 * Details https://www.figma.com/plugin-docs/accessing-document/#full-document-traversal
 */
export class ComponentsCache {
  private static instance: ComponentsCache;
  private components: Map<string, IHandoffComponentNode> = new Map<string, IHandoffComponentNode>();
  public hasInitialized: boolean = false;
  private lastUpdateId: string = '';

  private checkInitialized() {
    if (!this.hasInitialized) {
      throw new Error("ComponentsCache has not been initialized.");
    }
  }

  public async changeHandler(event: DocumentChangeEvent | NodeChangeEvent) {
    let needsPublish = false;
    let changes: ReadonlyArray<DocumentChange | NodeChange>;

    if ("documentChanges" in event) {
      changes = event.documentChanges;
    } else if ("nodeChanges" in event) {
      changes = event.nodeChanges;
    } else {
      return;
    }
    // Update the cache with changes coming from Figma
    await Promise.all(changes.map(async (change) => {
      if (this.hasComponent(change.id)) {
        const node = await getNodeById(change.id);
        if (isComponentSet(node)) {
          const metadata = await getHandoffMetadata(node);
          this.updateComponent({
            id: node.id,
            name: node.name,
            description: node.description,
            variantGroupProperties: node.variantGroupProperties,
            variantNodes: node.children
            .filter((child) => child.type === 'COMPONENT')
            .reduce((prev, current) => {
              return { ...prev, [current.id]: current.name };
            }, {}),
            metadata,
          });
          // Avoid publishing multiple times if we already published an update for this change
          if (this.lastUpdateId !== change.id) {
            needsPublish = true;
          }
        }
      }
    }));

    if (needsPublish) {
      this.publishUpdate();
    }
  }

  public static getInstance(): ComponentsCache {
    if (!ComponentsCache.instance) {
      ComponentsCache.instance = new ComponentsCache();
    }

    return ComponentsCache.instance;
  }

  public publishUpdate() {
    debug.log('Components cache updated');
    figmaMessages.publish(componentsChanged(null));
  }

  public getComponent(id: string): IHandoffComponentNode | undefined {
    this.checkInitialized();
    return this.components.get(id);
  }

  public getComponents(): IHandoffComponentNode[] {
    this.checkInitialized();
    return Array.from(this.components.values());
  }

  public addComponent(component: IHandoffComponentNode): void {
    this.checkInitialized();
    this.components.set(component.id, component);
  }

  public updateComponent(component: IHandoffComponentNode): void {
    this.checkInitialized();
    this.components.set(component.id, component);
    this.lastUpdateId = component.id;
  }

  public updateComponentMetadata(id: string, metadata: IComponentSetMetadata): void {
    this.checkInitialized();
    const component = this.components.get(id);
    if (component) {
      this.components.set(id, {
        ...component,
        metadata,
      });
      this.lastUpdateId = id;
    }

    this.publishUpdate();
  }

  public removeComponent(id: string): void {
    this.checkInitialized();
    this.components.delete(id);
  }

  public hasComponent(id: string): boolean {
    this.checkInitialized();
    return this.components.has(id);
  }

  public clear() {
    this.components.clear();
  }

  public async refreshAll() {
    const components = await getComponents()
    components.forEach((component) => {
      this.components.set(component.id, component);
    });
  }

  public init(components: IHandoffComponentNode[]) {
    components.forEach((component) => {
      this.components.set(component.id, component);
    });
    this.hasInitialized = true;
  }
}
