import React, { useState, useEffect } from 'react';
import { Send, Sparkles, RefreshCw, CheckCircle2, History, Trash2, Mail } from 'lucide-react';

export default function App() {
  const [jdText, setJdText] = useState('');
  const [parsedData, setParsedData] = useState({ company: '', role: '', hr_name: '', hr_email: '' });
  const [emailContent, setEmailContent] = useState({ subject: '', body: '' });
  const [attachment, setAttachment] = useState(null);
  
  const [status, setStatus] = useState('Idle'); // Idle, Parsing, Generating, Sending, Sent
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const API_BASE = 'http://localhost:8000/api';

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/history`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data.reverse()); // Latest first
      }
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleParseAndGenerate = async () => {
    if (!jdText.trim()) {
      setError("Please paste a Job Description first.");
      return;
    }
    
    setError('');
    setStatus('Parsing');
    
    try {
      // 1. Parse JD
      const parseRes = await fetch(`${API_BASE}/parse-jd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd_text: jdText })
      });
      
      if (!parseRes.ok) throw new Error("Failed to parse Job Description");
      const parseData = await parseRes.json();
      setParsedData({
        company: parseData.company || '',
        role: parseData.role || '',
        hr_name: parseData.hr_name || '',
        hr_email: parseData.hr_email || ''
      });
      
      // 2. Generate Email
      setStatus('Generating');
      const genRes = await fetch(`${API_BASE}/generate-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jd_text: jdText,
          company: parseData.company,
          role: parseData.role,
          hr_name: parseData.hr_name,
          hr_email: parseData.hr_email
        })
      });
      
      if (!genRes.ok) throw new Error("Failed to generate email");
      const genData = await genRes.json();
      
      setEmailContent({
        subject: genData.subject || '',
        body: genData.body || ''
      });
      
      setStatus('Idle');
    } catch (err) {
      setError(err.message);
      setStatus('Idle');
    }
  };

  const handleSend = async () => {
    if (!emailContent.body || !emailContent.subject || !parsedData.hr_email) {
      setError("Please ensure HR Email, Subject, and Body are filled before sending.");
      return;
    }
    
    // Check if duplicate
    const isDuplicate = history.some(log => log.recipient === parsedData.hr_email);
    if (isDuplicate) {
      if (!window.confirm(`You already sent an email to ${parsedData.hr_email}. Do you want to send again?`)) {
        return;
      }
    }
    
    setStatus('Sending');
    setError('');
    
    try {
      const formData = new FormData();
      formData.append("to_email", parsedData.hr_email);
      formData.append("subject", emailContent.subject);
      formData.append("body", emailContent.body);
      if (attachment) {
        formData.append("resume", attachment);
      }

      const res = await fetch(`${API_BASE}/send-email`, {
        method: 'POST',
        body: formData
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to send email");
      }
      
      setStatus('Sent ✅');
      fetchHistory();
      
      setTimeout(() => setStatus('Idle'), 5000);
    } catch (err) {
      setError(err.message);
      setStatus('Idle');
    }
  };

  const handleClear = () => {
    setJdText('');
    setParsedData({ company: '', role: '', hr_name: '', hr_email: '' });
    setEmailContent({ subject: '', body: '' });
    setError('');
    setStatus('Idle');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent inline-flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-indigo-400" />
              JobPilot AI Mailer
            </h1>
            <p className="text-slate-400 mt-2 text-lg">Automated job application and personalized outreach</p>
          </div>
          
          <div className={`px-4 py-2 rounded-full font-medium flex items-center gap-2 border shadow-lg transition-colors
            ${status === 'Parsing' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 
              status === 'Generating' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' :
              status === 'Sending' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' :
              status.includes('Sent') ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
              'bg-slate-800/50 border-slate-700 text-slate-400'}`}>
            {status === 'Parsing' || status === 'Generating' || status === 'Sending' ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : status.includes('Sent') ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : null}
            {status}
          </div>
        </header>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl flex items-center gap-3">
            <div className="bg-rose-500/20 p-1 rounded-full"><span className="text-rose-500">!</span></div>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column */}
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4 text-slate-100">Job Description</h2>
              <textarea 
                className="w-full h-64 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none"
                placeholder="Paste the raw Job Description here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
              />
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
              <h2 className="text-xl font-semibold mb-4 text-slate-100 flex items-center justify-between">
                Extracted Details
                <span className="text-xs font-normal bg-slate-800 text-slate-400 px-2 py-1 rounded-md">Editable</span>
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Company</label>
                  <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" 
                    value={parsedData.company} onChange={e => setParsedData({...parsedData, company: e.target.value})} placeholder="Acme Corp" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Role</label>
                  <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" 
                    value={parsedData.role} onChange={e => setParsedData({...parsedData, role: e.target.value})} placeholder="AI Engineer" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">HR Name</label>
                  <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" 
                    value={parsedData.hr_name} onChange={e => setParsedData({...parsedData, hr_name: e.target.value})} placeholder="Jane Doe" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">HR Email</label>
                  <input type="email" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" 
                    value={parsedData.hr_email} onChange={e => setParsedData({...parsedData, hr_email: e.target.value})} placeholder="hr@acme.com" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm flex flex-col h-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-purple-400" />
                  Email Preview
                </h2>
                <div className="flex gap-2">
                  <button onClick={handleClear} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors" title="Clear All">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={handleParseAndGenerate}
                    disabled={status === 'Parsing' || status === 'Generating'}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    {emailContent.body ? "Regenerate" : "Generate Email"}
                  </button>
                </div>
              </div>

              <div className="space-y-4 flex-1 flex flex-col">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Subject</label>
                  <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none font-medium" 
                    value={emailContent.subject} onChange={e => setEmailContent({...emailContent, subject: e.target.value})} placeholder="Application for AI Engineer - Acme Corp" />
                </div>
                <div className="space-y-1 flex-1 flex flex-col">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Body</label>
                  <textarea 
                    className="w-full flex-1 bg-slate-950 border border-slate-700 rounded-lg p-4 text-slate-300 focus:ring-2 focus:ring-purple-500 outline-none resize-none leading-relaxed"
                    value={emailContent.body}
                    onChange={e => setEmailContent({...emailContent, body: e.target.value})}
                    placeholder="AI generated email will appear here..."
                  />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 flex justify-between items-center">
                <div className="flex-1 mr-4">
                  <label className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Attach Resume (Optional)</label>
                  <input 
                    type="file" 
                    className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 cursor-pointer"
                    onChange={e => setAttachment(e.target.files[0])}
                  />
                </div>
                <button 
                  onClick={handleSend}
                  disabled={!emailContent.body || status === 'Sending'}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  Send Email
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-400" />
              Sent History
            </h2>
            <span className="text-sm text-slate-400 bg-slate-800 px-3 py-1 rounded-full">{history.length} emails sent</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="text-xs uppercase bg-slate-950/50 text-slate-300 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Recipient</th>
                  <th className="px-6 py-4 font-semibold">Subject</th>
                  <th className="px-6 py-4 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No emails sent yet.</td>
                  </tr>
                ) : (
                  history.map((log, i) => (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">{new Date(log.date).toLocaleString()}</td>
                      <td className="px-6 py-4 font-medium text-slate-300">{log.recipient}</td>
                      <td className="px-6 py-4 truncate max-w-xs" title={log.subject}>{log.subject}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          Sent
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
