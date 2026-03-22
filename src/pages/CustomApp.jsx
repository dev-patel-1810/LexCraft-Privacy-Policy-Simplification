import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';
import './Landing.css';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import PizZip from 'pizzip';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

function CustomApp() {
  const [formData, setFormData] = useState({
    appName: '',
    policyText: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { t, i18n } = useTranslation();
  const [dotCount, setDotCount] = useState(0);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  // Animation for the dots in "Analyzing..."
  useState(() => {
    let interval;
    if (isLoading) {
      interval = setInterval(() => {
        setDotCount((prevCount) => (prevCount + 1) % 4);
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const allowedFileTypes = {
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx'
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [id]: value
    }));
    if (error) setError(null);
  };

  const validateFile = (file) => {
    if (!allowedFileTypes[file.type]) {
      setError('Please select a PDF, DOCX, or PPTX file');
      return false;
    }
    return true;
  };

  const processPDF = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      return fullText.trim();
    } catch (error) {
      throw new Error('Error reading PDF file, please try again');
    }
  };

  const processDOCX = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    } catch (error) {
      throw new Error('Error reading DOCX file, please try again');
    }
  };

  const processPPTX = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const zip = new PizZip(arrayBuffer);
      let fullText = '';
      
      Object.keys(zip.files).forEach(filename => {
        if (filename.startsWith('ppt/slides/slide') && filename.endsWith('.xml')) {
          const slideXml = zip.files[filename].asText();
          const textMatches = slideXml.match(/<a:t[^>]*>([^<]*)<\/a:t>/g);
          
          if (textMatches) {
            textMatches.forEach(match => {
              const text = match.replace(/<a:t[^>]*>([^<]*)<\/a:t>/, '$1');
              if (text.trim()) {
                fullText += text + ' ';
              }
            });
          }
        }
      });
      
      return fullText.trim();
    } catch (error) {
      throw new Error('Error reading PPTX file, please try again');
    }
  };

  const processFile = async (file) => {
    if (!validateFile(file)) return;
    
    try {
      let text = '';
      
      switch (file.type) {
        case 'application/pdf':
          text = await processPDF(file);
          break;
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          text = await processDOCX(file);
          break;
        case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
          text = await processPPTX(file);
          break;
        default:
          throw new Error('Unsupported file type');
      }
      
      setExtractedText(text);
      // Clear the text area when file is selected
      setFormData(prevData => ({
        ...prevData,
        policyText: ''
      }));
    } catch (error) {
      setError(error.message);
      setSelectedFile(null);
      setExtractedText('');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      processFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const clearFile = () => {
    setSelectedFile(null);
    setExtractedText('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!formData.appName.trim()) {
        throw new Error('Please fill this field');
      }
      
      // Use extracted text from file if available, otherwise use manual text
      const policyTextToAnalyze = extractedText || formData.policyText;
      
      if (!policyTextToAnalyze.trim()) {
        throw new Error('Please fill this field');
      }

      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: formData.appName,
          policyText: policyTextToAnalyze,
          language: i18n.language
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || t('landing.analyzeError'));
      }

      const data = await response.json();

      navigate('/analysis', { 
        state: { 
          analysis: {
            ...data,
            appName: formData.appName
          }
        }
      });
    } catch (error) {
      console.error(t('landing.analyzeError'), error);
      setError(error.message || t('landing.analyzeErrorRetry'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="landing-page">
      <Iridescence
        color={[0.89, 0.93, 0.98]}
        speed={0.1}
        amplitude={0.02}
        mouseReact={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          zIndex: -1,
          opacity: 0.15,
          backgroundColor: '#e8eef1',
          filter: 'blur(60px) saturate(1)'
        }}
      />
      
      <h1 className="category-title">{t('customApp.title')}</h1>
      
      <section className="upload-section">
        <form className="upload-form" onSubmit={handleSubmit}>
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className="input-group">
            <label htmlFor="appName">{t('landing.app_name')}</label>
            <input 
              type="text" 
              id="appName" 
              placeholder={t('landing.appNamePlaceholder')}
              value={formData.appName}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>
          
          {/* Merged File Upload and Text Area */}
          <div className="input-group">
            <label htmlFor="policyText">{t('landing.policy_text')}</label>
            <div 
              className={`merged-input-container ${isDragOver ? 'drag-over' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx"
                onChange={handleFileSelect}
                className="file-input-hidden"
                disabled={isLoading}
              />
              
              {/* Plus button for file selection */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="file-select-plus-btn"
                disabled={isLoading}
                title="Select file"
              >
                +
              </button>
              
              {/* Clear file button */}
              {selectedFile && (
                <button
                  type="button"
                  onClick={clearFile}
                  className="file-clear-btn"
                  disabled={isLoading}
                  title="Clear file"
                >
                  ×
                </button>
              )}
              
              {/* Text area or file name display */}
              {selectedFile ? (
                <div className="file-name-display">
                  📄 {selectedFile.name}
                </div>
              ) : (
                <textarea 
                  id="policyText" 
                  placeholder={isDragOver ?       'Drop file here or paste policy text' : t('landing.policyPlaceholder')}
                  value={formData.policyText}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="merged-textarea"
                ></textarea>
              )}
            </div>
          </div>
          
          <button 
            type="submit" 
            className="submit-btn"
            disabled={isLoading}
          >
            {isLoading ? 
              <span className="analyzing-text">{t('landing.analyzing')}{'.'.repeat(dotCount)}</span> : 
              'Analyze'}
          </button>
        </form>
      </section>
    </div>
  );
}

export default CustomApp;