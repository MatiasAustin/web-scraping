import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from './services/geminiService';
import Terminal from './components/Terminal';
import LeadTable from './components/LeadTable';
import SettingsModal from './components/SettingsModal';
import { Lead, LogEntry, AppConfig, AppState } from './types';
import { Play, Settings, Download, Search, Database, AlertCircle, FileCode } from 'lucide-react';

const INITIAL_LOG: LogEntry = {
  id: 'init',
  timestamp: new Date().toLocaleTimeString(),
  message: 'System initialized. Ready for multi-channel query.',
  type: 'info'
};

const TARGET_PLATFORMS = ['LinkedIn', 'Facebook', 'Instagram', 'Twitter', 'Threads'];

const App: React.FC = () => {
  // State
  const [config, setConfig] = useState<AppConfig>({
    geminiApiKey: '',
    notionToken: '',
    notionDbId: '',
  });
  const [prompt, setPrompt] = useState('owner branding agency saas marketing b2b');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([INITIAL_LOG]);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Helper: Add log
  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    }]);
  };

  // Helper: Delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Logic: Delete Lead
  const handleDeleteLead = (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    addLog('Lead deleted manually.', 'warning');
  };

  // Core Logic: Run "Scrape"
  const handleRun = async () => {
    if (!config.geminiApiKey) {
      setIsSettingsOpen(true);
      return;
    }

    setAppState(AppState.RUNNING);
    setLogs([INITIAL_LOG]); // Clear old logs
    addLog(`Starting multi-channel session...`, 'info');

    try {
      const gemini = new GeminiService(config.geminiApiKey);

      // Step 1: Generate Keywords
      addLog(`Initializing Gemini Model...`, 'info');
      await delay(800);
      addLog(`Analyzing prompt for boolean logic: "${prompt}"`, 'info');
      
      const keywords = await gemini.generateSearchKeywords(prompt);
      addLog(`Optimized Keywords: [${keywords}]`, 'success');

      // Step 2: "Connect" to Browser (Simulation)
      addLog(`Connecting to headless browser (ws://localhost:9222)...`, 'warning');
      await delay(1200);
      addLog(`Browser connected. Session ID: ${crypto.randomUUID().split('-')[0]}`, 'success');
      
      // Step 3: Navigate and Scrape Multi-channel
      let allNewLeads: Lead[] = [];

      for (const platform of TARGET_PLATFORMS) {
        addLog(`Switching context to ${platform}...`, 'info');
        addLog(`Navigating to ${platform} Search...`, 'info');
        await delay(1200);
        
        addLog(`Scraping ${platform} results...`, 'info');
        addLog(`Scrolling to load dynamic content...`, 'info');
        await delay(1500);

        // Generate synthetic leads specific to this platform
        const newLeads = await gemini.generateSyntheticLeads(keywords, platform, 2); // 2 leads per platform
        
        newLeads.forEach(l => {
          addLog(`[${platform}] Found: ${l.name} - ${l.businessName}`, 'success');
        });

        allNewLeads = [...allNewLeads, ...newLeads];
        setLeads(prev => [...prev, ...newLeads]); // Update UI progressively
        
        await delay(800);
      }

      addLog(`Scraping complete. Found ${allNewLeads.length} total profiles across ${TARGET_PLATFORMS.length} platforms.`, 'success');
      setAppState(AppState.FINISHED);

    } catch (error: any) {
      addLog(`Error: ${error.message}`, 'error');
      setAppState(AppState.IDLE);
    }
  };

  // Logic: Sync to Notion (Simulation)
  const handleSyncNotion = async () => {
    const unsyncedLeads = leads.filter(l => l.status === 'new');
    
    if (unsyncedLeads.length === 0) {
      addLog('No new leads to sync. All data is up to date.', 'info');
      return;
    }

    if (!config.notionToken) {
      alert("Please configure Notion Token in settings first.");
      setIsSettingsOpen(true);
      return;
    }

    addLog(`Initiating Notion Batch Insert (${unsyncedLeads.length} leads)...`, 'warning');
    
    // Simulate API calls
    for (const lead of leads) {
      if (lead.status === 'synced') continue;
      
      await delay(400); // Simulate network latency
      setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'synced' } : l));
      addLog(`Synced to Database: ${lead.name} (${lead.source})`, 'success');
    }
    
    addLog('Notion Sync Complete.', 'success');
  };

  // Logic: Export JSON
  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(leads, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "leads_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    addLog('Exported data to JSON file.', 'info');
  };

  // Logic: Generate and Download Node.js Script
  const handleDownloadScript = () => {
    const scriptContent = `
/*
  REAL MODE SCRAPING SCRIPT - with IMAGE & LINK EXTRACTION
  ----------------------------------------------------
  Generated by AI Lead Scout Control Center
  
  This script uses Puppeteer to scrape ACTUAL data, including:
  1. Real Profile Links
  2. Real Profile Photos (src)
  3. Real Names & Roles
*/

const puppeteer = require('puppeteer');
const { Client } = require('@notionhq/client');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// --- CONFIGURATION ---
const GEMINI_API_KEY = "${config.geminiApiKey || 'YOUR_GEMINI_KEY_HERE'}";
const NOTION_TOKEN = "${config.notionToken || 'YOUR_NOTION_TOKEN_HERE'}";
const NOTION_DATABASE_ID = "${config.notionDbId || 'YOUR_DATABASE_ID_HERE'}";
const QUERY_PROMPT = "${prompt}";
const BROWSER_WS = "ws://localhost:9222"; 

const notion = new Client({ auth: NOTION_TOKEN });
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

async function getOptimizedKeywords(promptText) {
  try {
    const result = await model.generateContent(\`Convert "\${promptText}" into a LinkedIn boolean search string.\`);
    return result.response.text().trim();
  } catch (e) { return promptText; }
}

async function scrapeLinkedIn(page, keywords) {
  console.log("Navigating to LinkedIn Search...");
  const url = \`https://www.linkedin.com/search/results/people/?keywords=\${encodeURIComponent(keywords)}\`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await delay(3000);
  
  // REAL DATA EXTRACTION LOGIC
  const leads = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.reusable-search__result-container'));
    return cards.map(card => {
      // Selectors for Real Data
      const nameAnchor = card.querySelector('.entity-result__title-text a');
      const roleEl = card.querySelector('.entity-result__primary-subtitle');
      const locEl = card.querySelector('.entity-result__secondary-subtitle');
      const imgEl = card.querySelector('img.presence-entity__image'); // Profile Photo

      if (!nameAnchor) return null;

      return {
        name: nameAnchor.innerText.trim(),
        role: roleEl ? roleEl.innerText.trim() : '',
        location: locEl ? locEl.innerText.trim() : '',
        // GET REAL PROFILE LINK
        profileUrl: nameAnchor.href,
        // GET REAL PHOTO SRC
        avatarUrl: imgEl ? imgEl.src : '', 
        source: 'LinkedIn'
      };
    }).filter(l => l !== null);
  });
  return leads;
}

(async () => {
  console.log("Connecting to Chrome (Debugger)...");
  let browser;
  try {
    browser = await puppeteer.connect({ browserURL: "http://localhost:9222", defaultViewport: null });
  } catch (e) {
    console.error("Error: Chrome must be running with --remote-debugging-port=9222");
    process.exit(1);
  }

  const page = await browser.newPage();
  const searchKeywords = await getOptimizedKeywords(QUERY_PROMPT);
  console.log("Keywords:", searchKeywords);

  const leads = await scrapeLinkedIn(page, searchKeywords);
  console.log(\`Found \${leads.length} real profiles.\`);

  if (NOTION_TOKEN && NOTION_DATABASE_ID) {
    console.log("Syncing to Notion...");
    for (const lead of leads) {
      await notion.pages.create({
        parent: { database_id: NOTION_DATABASE_ID },
        properties: {
          "Name": { title: [{ text: { content: lead.name } }] },
          "Role": { rich_text: [{ text: { content: lead.role } }] },
          "Location": { rich_text: [{ text: { content: lead.location } }] },
          "Profile URL": { url: lead.profileUrl },
          "Photo": { url: lead.avatarUrl || null } // Notion requires 'Files' or 'URL' property
        }
      });
      console.log(\`Saved: \${lead.name}\`);
    }
  } else {
    console.log(JSON.stringify(leads, null, 2));
  }
  console.log("Done.");
})();
`;

    const dataStr = "data:text/javascript;charset=utf-8," + encodeURIComponent(scriptContent);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "real_scraper_with_images.js");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    addLog('Generated Script with REAL IMAGE & LINK scraping logic.', 'success');
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-gray-50 text-gray-900">
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        config={config} 
        onSave={setConfig} 
      />

      {/* Sidebar / Left Panel - Controls */}
      <div className="w-full md:w-96 flex flex-col bg-white border-r border-gray-200 shadow-xl z-10">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg">AI</span>
            Lead Scout
          </h1>
          <p className="text-xs text-gray-500 mt-2">
            Multi-Channel Prospecting Agent v2.3
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Query Section */}
          <section>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">
              Search Parameters
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={appState === AppState.RUNNING}
                className="w-full h-32 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none bg-gray-50 disabled:opacity-60"
                placeholder="e.g. looking for marketing agency owners in New York..."
              />
              <Search className="absolute bottom-3 right-3 text-gray-400 w-4 h-4" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {TARGET_PLATFORMS.map(p => (
                <span key={p} className="text-[10px] uppercase font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {p}
                </span>
              ))}
            </div>
          </section>

          {/* Configuration Status */}
          <section>
             <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">
              System Status
            </label>
            <div className="space-y-2">
               <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${config.geminiApiKey ? 'bg-green-500' : 'bg-red-500'}`} />
                    Gemini API
                  </span>
                  <button onClick={() => setIsSettingsOpen(true)} className="text-xs text-blue-600 hover:underline">Config</button>
               </div>
               <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${config.notionToken ? 'bg-green-500' : 'bg-gray-300'}`} />
                    Notion Database
                  </span>
                  <button onClick={() => setIsSettingsOpen(true)} className="text-xs text-blue-600 hover:underline">Config</button>
               </div>
            </div>
          </section>

          {/* Terminal */}
          <section className="flex-1 min-h-[200px] flex flex-col">
             <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">
              Execution Log
            </label>
            <div className="flex-1">
              <Terminal logs={logs} />
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-gray-50 border-t border-gray-200">
          <button
            onClick={handleRun}
            disabled={appState === AppState.RUNNING}
            className={`w-full py-3 px-4 rounded-lg font-semibold text-white shadow-lg flex items-center justify-center gap-2 transition-all ${
              appState === AppState.RUNNING 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
            }`}
          >
            {appState === AppState.RUNNING ? (
              <>Processing...</>
            ) : (
              <>
                <Play size={18} fill="currentColor" /> Run Simulation (Demo)
              </>
            )}
          </button>
          {!config.geminiApiKey && (
             <p className="text-xs text-red-500 text-center mt-2 flex items-center justify-center gap-1">
               <AlertCircle size={12} /> Gemini API Key required
             </p>
          )}
        </div>
      </div>

      {/* Main Content / Right Panel - Data */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
        {/* Toolbar */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-gray-800">Leads Found <span className="ml-2 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{leads.length}</span></h2>
          </div>
          <div className="flex items-center gap-3">
             <button 
              onClick={handleDownloadScript}
              className="px-3 py-2 text-sm text-gray-600 hover:text-blue-700 border border-gray-300 rounded-md hover:bg-blue-50 flex items-center gap-2 transition-colors"
              title="Download the actual Node.js code to run locally"
            >
              <FileCode size={16} /> Get Real Script
            </button>
             <button 
              onClick={handleExportJson}
              disabled={leads.length === 0}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Download size={16} /> Export JSON
            </button>
            <button 
              onClick={handleSyncNotion}
              disabled={leads.length === 0 || appState === AppState.RUNNING}
              className="px-3 py-2 text-sm bg-gray-900 text-white hover:bg-black rounded-md flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Database size={16} /> Sync to Notion
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto bg-white">
          <LeadTable leads={leads} onDelete={handleDeleteLead} />
        </div>
        
        {/* Info Banner */}
        <div className="px-6 py-2 bg-yellow-50 border-t border-yellow-100 text-yellow-800 text-xs flex justify-center text-center">
          <span className="max-w-3xl flex items-center gap-2">
            <AlertCircle size={14} />
            <strong>Real Profile Pictures & Links:</strong> To get exact data (specific photo URL and profile ID), click 
            <strong>"Get Real Script"</strong> and run it. The simulation above uses Real Company Logos and Search Links.
          </span>
        </div>
      </div>
    </div>
  );
};

export default App;