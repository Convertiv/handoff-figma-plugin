import { debug } from '../config';

type DebugFlag = boolean | keyof typeof debug;
export function setDebug(flag: DebugFlag){
  let isDebug = false;
  if (typeof flag === 'boolean') {
    isDebug = flag;
  } else {
    isDebug = debug[flag];
  }
  
  if (isDebug) {
    return {
      log: console.log.bind(console, `${new Date().toISOString()} log: %s`),
      error: console.error.bind(console, `${new Date().toISOString()} error: %s`),
      info: console.info.bind(console, `${new Date().toISOString()} info: %s`),
      warn: console.warn.bind(console, `${new Date().toISOString()} warn: %s`)
    };
  } else {
    const __no_op = function() {};

    return {
      log: __no_op,
      error: __no_op,
      warn: __no_op,
      info: __no_op
    }
  }
}

/**
 * A promise that resolves after a given time
 * @param ms 
 * @returns 
 */
export function timeout(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}