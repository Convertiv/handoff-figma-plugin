import { useState, useEffect } from 'react';

const useSecretCode = (secretCode: string[], callback: () => void) => {
  const [keySequence, setKeySequence] = useState<string[]>([]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      setKeySequence((prevSequence) => {
        const newSequence = [...prevSequence, event.key];

        if (newSequence.length > secretCode.length) {
          newSequence.shift();
        }

        if (newSequence.join('') === secretCode.join('')) {
          callback();
        }

        return newSequence;
      });
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [secretCode, callback]);

  return keySequence;
};

export default useSecretCode;
