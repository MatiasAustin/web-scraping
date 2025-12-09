import React from 'react';
import { Lead } from '../types';
import { ExternalLink, CheckCircle, Circle, MapPin, Briefcase, Building2, Clock, Globe, Linkedin, Facebook, Instagram, Twitter, Trash2, AtSign } from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onDelete: (id: string) => void;
}

const LeadTable: React.FC<LeadTableProps> = ({ leads, onDelete }) => {
  const getSourceIcon = (source: string) => {
    const s = source.toLowerCase();
    if (s.includes('linkedin')) return <Linkedin size={14} className="text-blue-600" />;
    if (s.includes('facebook')) return <Facebook size={14} className="text-blue-500" />;
    if (s.includes('instagram')) return <Instagram size={14} className="text-pink-600" />;
    if (s.includes('twitter') || s.includes('x.com')) return <Twitter size={14} className="text-sky-500" />;
    if (s.includes('threads')) return <AtSign size={14} className="text-gray-900" />;
    if (s.includes('google')) return <MapPin size={14} className="text-green-600" />;
    return <Globe size={14} className="text-gray-500" />;
  };

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 p-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Briefcase className="w-8 h-8 text-gray-300" />
        </div>
        <p className="font-medium">No leads found yet.</p>
        <p className="text-sm">Start a scraping session to populate this list.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <th className="px-6 py-4">Source</th>
            <th className="px-6 py-4">Profile</th>
            <th className="px-6 py-4">Business Info</th>
            <th className="px-6 py-4">Location</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <tr key={lead.id} className="hover:bg-gray-50 transition-colors group">
              <td className="px-6 py-4 w-24">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shadow-sm border border-gray-200">
                    {getSourceIcon(lead.source)}
                  </div>
                  <span className="text-xs font-medium text-gray-500 hidden xl:block capitalize">{lead.source}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <img 
                    src={lead.avatarUrl} 
                    alt={lead.name}
                    className="w-10 h-10 rounded-full object-cover border border-gray-200 shadow-sm" 
                  />
                  <div>
                    <div className="font-medium text-gray-900">{lead.name}</div>
                    <div className="text-xs text-gray-500">{lead.role}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-col gap-1">
                  <div className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
                    <Building2 size={12} className="text-blue-500" />
                    {lead.businessName}
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Clock size={12} className="text-gray-400" />
                    {lead.businessDuration}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin size={12} />
                  {lead.location}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  lead.status === 'synced' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-blue-50 text-blue-700'
                }`}>
                  {lead.status === 'synced' ? <CheckCircle size={10} /> : <Circle size={10} />}
                  {lead.status === 'synced' ? 'Synced' : 'New'}
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <a 
                    href={lead.profileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-2 rounded-full text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
                    title="View Profile"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    onClick={() => onDelete(lead.id)}
                    className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    title="Delete Lead"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeadTable;