import React from 'react';
import { useTemplateStore } from '../store/template-store';
import { api } from '../api';
import './PreviewPanel.css';

export const PreviewPanel: React.FC = () => {
  const [template, previewData] = useTemplateStore((state) => [state.template, state.previewData]);
  const [previewHtml, setPreviewHtml] = React.useState<string>('');
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!template) return;

    const generatePreview = async () => {
      setIsLoading(true);
      try {
        const response = await api.pdf.preview(template, previewData as any);
        setPreviewHtml(response.data.html);
      } catch (err) {
        console.error('Preview error:', err);
        setPreviewHtml('<div style="padding: 20px; color: red;">Error loading preview</div>');
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce preview updates
    const timeout = setTimeout(generatePreview, 500);
    return () => clearTimeout(timeout);
  }, [template, previewData]);

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <h3>Live Preview</h3>
        {isLoading && <span className="loading">Updating...</span>}
      </div>
      <div className="preview-iframe-container">
        {previewHtml ? (
          <iframe
            className="preview-iframe"
            srcDoc={previewHtml}
            title="PDF Preview"
            sandbox={{} as any}
          />
        ) : (
          <div style={{ padding: '20px', color: '#999' }}>No preview available</div>
        )}
      </div>
    </div>
  );
};
