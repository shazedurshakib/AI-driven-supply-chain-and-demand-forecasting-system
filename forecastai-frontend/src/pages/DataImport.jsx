import { useState } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা আছে
import { Upload, CheckCircle, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function DataImport() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      // এখানে api.post ব্যবহার করা হলো
      const response = await api.post('/upload-sales', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage({ type: 'success', text: response.data.message });
      setFile(null);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.detail || 'Error uploading file.' 
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="fade-in-up">
        <h1 className="text-3xl font-bold gradient-text">Data Import</h1>
        <p className="text-white/60 mt-1">
          Upload your historical sales data (CSV)
        </p>
      </div>

      <GlassCard delay={0.2}>
        <div className="border-2 border-dashed border-white/20 rounded-xl p-10 text-center hover:bg-white/5 transition-all">
          <Upload size={40} className="mx-auto text-white/50 mb-4" />
          <p className="font-medium text-white mb-2">Select your CSV file</p>
          <p className="text-xs text-white/50 mb-6">
            Required columns: <strong className="text-white">product_name, quantity, price, date</strong>
          </p>
          
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange}
            className="block w-full text-sm text-white/70 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-white/20 file:text-white hover:file:bg-white/30 transition-all cursor-pointer"
          />
        </div>

        {file && (
          <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-white/10 border border-white/20">
            <FileSpreadsheet className="text-emerald-400" size={20} />
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{file.name}</p>
              <p className="text-xs text-white/50">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        )}

        {message && (
          <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success' ? 'bg-emerald-500/20 border border-emerald-500/50' : 'bg-red-500/20 border border-red-500/50'
          }`}>
            {message.type === 'success' ? <CheckCircle className="text-emerald-400" /> : <AlertTriangle className="text-red-400" />}
            <p className={`text-sm ${message.type === 'success' ? 'text-emerald-300' : 'text-red-300'}`}>
              {message.text}
            </p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}