import React, { useState, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { useTemplateStore } from '../store/template-store';
import './PdfFieldMapper.css';

// Simple list of available Procore data fields (derived from previewData keys)
function getPreviewKeys(data: Record<string, any>) {
  return Object.keys(data).filter((k) => typeof data[k] !== 'object');
}

export const PdfFieldMapper: React.FC = () => {
  const previewData = useTemplateStore((s) => s.previewData);
  const keys = getPreviewKeys(previewData);

  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [rawPdf, setRawPdf] = useState<Uint8Array | null>(null);
  const [fields, setFields] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    setRawPdf(uint8);

    const url = URL.createObjectURL(file);
    setFileUrl(url);

    const pdfDoc = await PDFDocument.load(uint8);
    const form = pdfDoc.getForm();
    const names = form.getFields().map((f) => f.getName());
    setFields(names);
  };

  useEffect(() => {
    // regenerate preview whenever mapping or rawPdf changes
    const makePreview = async () => {
      if (!rawPdf) return;
      const pdfDoc = await PDFDocument.load(rawPdf);
      const form = pdfDoc.getForm();
      Object.entries(mappings).forEach(([pdfField, procoreField]) => {
        try {
          const fld = form.getField(pdfField) as any;
          if (fld && typeof fld.setText === 'function' && previewData[procoreField] !== undefined) {
            fld.setText(String(previewData[procoreField]));
          }
        } catch (e) {
          // ignore if field type mismatch or missing
        }
      });
      const bytes = await pdfDoc.save();
      // bytes is a Uint8Array; wrap its underlying buffer for Blob
      const blob = new Blob([bytes.buffer as any], { type: 'application/pdf' });
      setPreviewUrl(URL.createObjectURL(blob));
    };
    makePreview();
  }, [mappings, rawPdf, previewData]);

  return (
    <div className="pdf-mapper">
      <div className="mapper-sidebar">
        <h3>Form Fields</h3>
        <input type="file" accept="application/pdf" onChange={handleFileChange} />
        {fields.length === 0 && <p className="text-muted">Upload a PDF with AcroFields to begin.</p>}
        {fields.map((name) => (
          <div key={name} className="field-row">
            <span className="field-name">{name}</span>
            <select
              value={mappings[name] || ''}
              onChange={(e) =>
                setMappings((m) => ({ ...m, [name]: e.target.value }))
              }
            >
              <option value="">-- map to --</option>
              {keys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div className="mapper-preview">
        {previewUrl ? (
          <embed src={previewUrl} type="application/pdf" width="100%" height="100%" />
        ) : fileUrl ? (
          <embed src={fileUrl} type="application/pdf" width="100%" height="100%" />
        ) : (
          <p className="text-muted">Preview will appear here.</p>
        )}
      </div>
    </div>
  );
};
