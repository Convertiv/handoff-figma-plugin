import config from '../config';
import { setDebug } from '../utilities';
const debug = setDebug('bus');

export type FigmaMessage<T extends object = any> = {
  type: string,
  payload: T
}

export type Handler<M extends FigmaMessage = FigmaMessage> = ((payload: M["payload"]) => void);

/**
 * Defines a message type from the TS type and the message type passed to its return function
 * This definition is used when subscribing or publishing a message type
 * Usage example:
 * const urlChangedMessage = createFigmaMessageDefinition<{ url: string }>("URL_CHANGED");
 * 
 * @returns Function that creates a message definition
 */
export function createFigmaMessageDefinition<T extends object = any>(type: string) {
  return (payload: T): FigmaMessage<T> => ({ type, payload });
}

export type FigmaMessageDefinition<T extends object = any> = ReturnType<typeof createFigmaMessageDefinition<T>>;

/**
 * A bus-like TS implementation of Figma messages between UI(iframe) and main(sandbox) running contexts.
 * More details on https://www.figma.com/plugin-docs/how-plugins-run/.
 * 
 * Subscribe example:
 * FigmaMessage.subscribe(urlChangedMessage, message => {
 *   alert(message.payload.url);
 * });
 * Publish example:
 * FigmaMessage.publish(urlChangedMessage({ url: "https://github.com" }));
 */
export class FigmaMessageBus {
  private subscribers: Record<string, Handler[]> = {};
  private onceSubscribers: Handler[] = [];
  private runningContext = typeof window === 'undefined' ? 'main' : 'ui';
  private publisher: (message: FigmaMessage["payload"]) => void;

  /**
   * Initialize based on weather we're running in the iframe or the sandbox.
   */
  constructor() {
    if (this.runningContext === 'main') {
      this.publisher = this.mainMessegePublisher.bind(this)
      figma.ui.onmessage = this.mainHandler.bind(this)
    } else {
      this.publisher = this.uiMessagePublisher.bind(this)
      window.onmessage = this.uiHandler.bind(this)
    }
  }

  /**
   * Type guard to check weather its a valid message format
   * @param message 
   * @returns 
   */
  private isMessage(message: any): message is FigmaMessage {
    return typeof message === 'object' && typeof message.type === 'string' && typeof message.payload === 'object';
  }
  
  /**
   * Handles window message events from the UI running context
   * @param event MessageEvent
   * @returns 
   */
  private uiHandler(event: MessageEvent): void {
    // Check weather we care
    if (event.data.pluginId !== config.pluginNamespace && typeof event.data.pluginMessage === 'undefined') {
      return
    }

    if (this.isMessage(event.data.pluginMessage)) {
      this.handleMessage({
        type: event.data.pluginMessage.type,
        payload: event.data.pluginMessage.payload
      });
    }
  }

  /**
   * Handles figma ui messages from the main running context
   * @param message unknown object
   * @returns 
   */
  private mainHandler(message: unknown): void {
    if (this.isMessage(message)) {
      this.handleMessage({
        type: message.type,
        payload: message.payload
      });
    }
  }

  /**
   * Dispatches the message to the local subscribers
   * @param message FigmaMessage
   */
  private handleMessage<T extends object = any>(message: FigmaMessage<T>): void {
    const handlers = this.subscribers[message.type]
    if (handlers) {
      handlers.forEach(handler => {
        debug.log(`Received message in ${this.runningContext} context:`, message.type, message.payload);
        handler(message.payload)
        if (this.onceSubscribers.includes(handler)) {
          // console.log(`Removing handler for message type ${message.type} in ${this.runningContext} context`);
          this.unsubscribe(message.type, handler);
        }
      });
    }
  }

  /**
   * UI running context message publisher
   * @param message FigmaMessage
   */
  private uiMessagePublisher<T extends object = any>(message: FigmaMessage<T>): void {
    window.parent.postMessage({ pluginMessage: message }, '*');
  }

  /**
   * Main running context message publisher
   * @param message FigmaMessage
   */
  private mainMessegePublisher<T extends object = any>(message: FigmaMessage<T>): void {
    figma.ui.postMessage(message);
  }

  /**
   * Subscribes to an message type with a handler
   * @param message FigmaMessage
   * @param handler 
   */
  subscribe<T extends object = any, C extends FigmaMessageDefinition<T> = any>(
    definition: C,
    handler: Handler<ReturnType<C>>,
    once?: boolean): void
  {
    const message = definition({} as any); // We just care about the type to tie the handler in
    if (!this.subscribers[message.type]) {
      this.subscribers[message.type] = []
    }
    if (!this.subscribers[message.type].includes(handler)) {
      this.subscribers[message.type].push(handler)
      // console.log(`Subscribed to message type ${message.type} in ${this.runningContext} context`);
    }

    if (once) {
      this.onceSubscribers.push(handler);
    }
  }

  /**
   * Publishes a message to the subscribers in the other running context
   * @param message FigmaMessage
   */
  publish<T extends object = any>(message: FigmaMessage<T>): void {
    this.publisher(message)
  }

  /**
   * Unsubscribes from a message type
   * @param type
   * @param handler 
   */
  unsubscribe<T extends object = any, C extends FigmaMessageDefinition<T> = any>(
    type: string,
    handler: Handler<ReturnType<C>>): void
  {
    if (this.subscribers[type]) {
      // console.log(`Unsubscribed from message type: ${type} in ${this.runningContext} context`);
      this.subscribers[type] = this.subscribers[type].filter(h => h !== handler)
    }
  }
  
}

export const figmaMessages = new FigmaMessageBus();
export default figmaMessages;