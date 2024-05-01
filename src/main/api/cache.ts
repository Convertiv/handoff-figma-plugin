import figmaMessages from "../../common/messages/bus";
import { IHandoffComponentNode } from "../../common/types";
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

  private checkInitialized() {
    if (!this.hasInitialized) {
      throw new Error("ComponentsCache has not been initialized.");
    }
  }

  public documentChangedHandler(event: DocumentChangeEvent) {
    let hasUpdated = false;

    event.documentChanges.forEach((change) => {
      if (this.hasComponent(change.id)) {
        const node = getNodeById(change.id);
        if (isComponentSet(node)) {
          const metadata = getHandoffMetadata(node);
          this.updateComponent({
            id: node.id,
            name: node.name,
            description: node.description,
            variantGroupProperties: node.variantGroupProperties,
            metadata,
          });
          hasUpdated = true;
        }
      }
    });

    if (hasUpdated) {
      debug.log('Components cache updated');
      figmaMessages.publish(componentsChanged(null));
    }
  }
    
  public static getInstance(): ComponentsCache {
    if (!ComponentsCache.instance) {
      ComponentsCache.instance = new ComponentsCache();
    }
    
    return ComponentsCache.instance;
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
  
  public refreshAll() {
    getComponents().forEach((component) => {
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
