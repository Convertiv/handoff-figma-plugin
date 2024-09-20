import React, { useState, DragEvent } from 'react';

interface FileDropProps {
  label?: string;
  onFileRead: (content: string) => void;
  validateFile?: (content: string) => string | null;
}

const FileDrop: React.FC<FileDropProps> = ({ label, onFileRead, validateFile }) => {
  const [error, setError] = useState<string | null>(null);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setError(null);

    const file = event.dataTransfer.files[0];
    if (!file) {
      setError('No file dropped');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        const content = reader.result.toString();

        if (validateFile) {
          const validationError = validateFile(content);
          if (validationError) {
            setError(validationError);
            return;
          }
        }

        onFileRead(content);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the file.');
    };

    reader.readAsText(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      style={{
        border: '2px dashed #ccc',
        padding: '80px 20px',
        textAlign: 'center',
      }}
    >
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p>{label || 'Drag and drop a file here'}</p>
    </div>
  );
};

export default FileDrop;
