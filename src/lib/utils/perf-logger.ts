/**
 * Performance Logger Utility (Dev-only)
 * Measures fetch durations and service timings to validate performance improvements.
 */
export const perfLogger = {
  start: (label: string) => {
    if (process.env.NODE_ENV !== 'development') return () => {};
    
    const start = performance.now();
    return () => {
      const end = performance.now();
      const duration = (end - start).toFixed(2);
      console.log(`[Perf] ${label}: ${duration}ms`);
    };
  },
  
  // High-level measure for service methods
  measure: async <T>(label: string, fn: () => Promise<T>): Promise<T> => {
    if (process.env.NODE_ENV !== 'development') return fn();
    
    const done = perfLogger.start(label);
    try {
      const result = await fn();
      done();
      return result;
    } catch (error) {
      done();
      throw error;
    }
  }
};
