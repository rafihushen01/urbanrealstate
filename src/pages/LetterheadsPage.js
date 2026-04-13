import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, FileText, Trash2, Download, Eye, Calendar, Edit } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function LetterheadsPage() {
  const [letterheads, setLetterheads] = useState([]);
  const [signatories, setSignatories] = useState([]);
  const [companySettings, setCompanySettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [selectedLetterhead, setSelectedLetterhead] = useState(null);
  const [editingLetterhead, setEditingLetterhead] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    recipient_name: '',
    recipient_address: '',
    signatory_id: ''
  });

  const fetchData = useCallback(async () => {
    try {
      const [letterheadsRes, signatoriesRes, settingsRes] = await Promise.all([
        axios.get(`${API_URL}/letterheads`, {
          params: {
            q: searchQuery || undefined,
            start_date: startDate || undefined,
            end_date: endDate || undefined
          }
        }),
        axios.get(`${API_URL}/signatories`),
        axios.get(`${API_URL}/settings/company`)
      ]);
      setLetterheads(letterheadsRes.data);
      setSignatories(signatoriesRes.data.filter(s => s.is_active));
      setCompanySettings(settingsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        signatory_id: formData.signatory_id || null
      };
      
      if (editingLetterhead) {
        await axios.put(`${API_URL}/letterheads/${editingLetterhead.id}`, payload);
        toast.success('Letterhead updated successfully');
      } else {
        await axios.post(`${API_URL}/letterheads`, payload);
        toast.success('Letterhead created successfully');
      }
      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Failed to save letterhead');
    }
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', recipient_name: '', recipient_address: '', signatory_id: '' });
    setEditingLetterhead(null);
  };

  const handleEdit = (letterhead) => {
    setEditingLetterhead(letterhead);
    setFormData({
      title: letterhead.title,
      content: letterhead.content,
      recipient_name: letterhead.recipient_name || '',
      recipient_address: letterhead.recipient_address || '',
      signatory_id: letterhead.signatory_id || ''
    });
    setDialogOpen(true);
  };

  const handleCopy = (letterhead) => {
    setEditingLetterhead(null);
    setFormData({
      title: `Copy of ${letterhead.title}`,
      content: letterhead.content,
      recipient_name: letterhead.recipient_name || '',
      recipient_address: letterhead.recipient_address || '',
      signatory_id: letterhead.signatory_id || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this letterhead?')) return;
    try {
      await axios.delete(`${API_URL}/letterheads/${id}`);
      toast.success('Letterhead deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete letterhead');
    }
  };

  const handleDownload = async (id) => {
    try {
      const response = await axios.get(`${API_URL}/letterheads/${id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `letterhead_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Letterhead downloaded');
    } catch (error) {
      toast.error('Failed to download letterhead');
    }
  };

  const handlePreview = (letterhead) => {
    setSelectedLetterhead(letterhead);
    setPreviewDialog(true);
  };

  const getSignatoryInfo = (signatoryId) => {
    return signatories.find(s => s.id === signatoryId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="letterheads-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Letterheads</h1>
          <p className="text-slate-500 mt-1">Create and manage professional letterheads</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="btn-primary" data-testid="create-letterhead-btn">
              <Plus className="h-4 w-4 mr-2" />
              New Letterhead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                {editingLetterhead ? 'Edit Letterhead' : 'Create Letterhead'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="title">Subject/Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Application for Land Registration"
                  required
                  data-testid="letterhead-title-input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient_name">Recipient Name</Label>
                  <Input
                    id="recipient_name"
                    value={formData.recipient_name}
                    onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                    placeholder="e.g., Mr. John Doe"
                    data-testid="recipient-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recipient_address">Recipient Address</Label>
                  <Input
                    id="recipient_address"
                    value={formData.recipient_address}
                    onChange={(e) => setFormData({ ...formData, recipient_address: e.target.value })}
                    placeholder="e.g., 123 Main Street, Dhaka"
                    data-testid="recipient-address-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write your letter content here..."
                  rows={10}
                  required
                  data-testid="letterhead-content-input"
                />
              </div>
              <div className="space-y-2">
                <Label>Authorized Signatory</Label>
                <Select
                  value={formData.signatory_id || 'none'}
                  onValueChange={(value) => setFormData({ ...formData, signatory_id: value === 'none' ? '' : value })}
                >
                  <SelectTrigger data-testid="signatory-select">
                    <SelectValue placeholder="Select signatory (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No signature</SelectItem>
                    {signatories.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} - {s.designation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {signatories.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No active signatories. Add one in Settings → Signatories.
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-primary" data-testid="submit-letterhead-btn">
                  {editingLetterhead ? 'Update' : 'Create'} Letterhead
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by title or recipient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="letterhead-search-input"
              />
            </div>
            <div className="flex gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Start Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  data-testid="letterhead-start-date"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">End Date</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  data-testid="letterhead-end-date"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Letterheads Grid */}
      {letterheads.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {letterheads.map((letterhead) => (
            <Card 
              key={letterhead.id} 
              className="border-slate-200 card-hover"
              data-testid={`letterhead-card-${letterhead.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold text-slate-900 line-clamp-2">
                      {letterhead.title}
                    </CardTitle>
                    {letterhead.recipient_name && (
                      <p className="text-sm text-slate-500 mt-1">
                        To: {letterhead.recipient_name}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 line-clamp-3">
                  {letterhead.content}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Calendar className="h-3 w-3" />
                  {formatDate(letterhead.created_at)}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handlePreview(letterhead)}
                    data-testid={`preview-letterhead-${letterhead.id}`}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(letterhead)}
                    data-testid={`copy-letterhead-${letterhead.id}`}
                  >
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(letterhead)}
                    data-testid={`edit-letterhead-${letterhead.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(letterhead.id)}
                    data-testid={`download-letterhead-${letterhead.id}`}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(letterhead.id)}
                    data-testid={`delete-letterhead-${letterhead.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-slate-200">
          <CardContent className="py-16 text-center">
            <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No Letterheads Yet</h3>
            <p className="text-slate-500 mb-6">Create your first letterhead to get started</p>
            <Button onClick={() => setDialogOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create Letterhead
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
        <DialogContent className="max-w-[920px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Letterhead Preview</DialogTitle>
          </DialogHeader>
          {selectedLetterhead && (
            <div className="mt-4 bg-slate-100 p-4 rounded-lg">
              <div className="mx-auto bg-white border border-slate-200 shadow-inner rounded-md"
                style={{ width: '794px', minHeight: '1123px' }}
              >
                <div className="p-10">
              {/* Header */}
              <div className="text-center mb-6 pb-4 border-b-2 border-primary">
                <img 
                  src="https://customer-assets.emergentagent.com/job_5570223f-9857-4032-90cd-6f5437a383e9/artifacts/z5c45tq6_logo.png" 
                  alt="Logo" 
                  className="h-16 w-auto mx-auto mb-3"
                />
                <h2 className="text-xl font-bold text-slate-900">{companySettings.company_name || 'URBAN SIGHT Real Estate LTD'}</h2>
                <p className="text-sm text-slate-500">Professional Real Estate Solutions</p>
              </div>
              
              {/* Date */}
              <p className="text-right text-sm text-slate-600 mb-6">
                Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              
              {/* Recipient */}
              {selectedLetterhead.recipient_name && (
                <div className="mb-4">
                  <p className="font-medium">To: {selectedLetterhead.recipient_name}</p>
                  {selectedLetterhead.recipient_address && (
                    <p className="text-slate-600">{selectedLetterhead.recipient_address}</p>
                  )}
                </div>
              )}
              
              {/* Subject */}
              <p className="font-semibold mb-4">Subject: {selectedLetterhead.title}</p>
              
              {/* Content */}
              <div className="whitespace-pre-wrap text-slate-700 leading-relaxed mb-8">
                {selectedLetterhead.content}
              </div>
              
              {/* Signature */}
              <div className="mt-12">
                <p className="mb-4">Sincerely,</p>
                {selectedLetterhead.signatory_id && getSignatoryInfo(selectedLetterhead.signatory_id) ? (
                  <div>
                    {getSignatoryInfo(selectedLetterhead.signatory_id).signature_image && (
                      <img 
                        src={getSignatoryInfo(selectedLetterhead.signatory_id).signature_image}
                        alt="Signature"
                        className="h-16 object-contain mb-2"
                      />
                    )}
                    <p className="font-semibold">{getSignatoryInfo(selectedLetterhead.signatory_id).name}</p>
                    <p className="text-sm text-slate-500">{getSignatoryInfo(selectedLetterhead.signatory_id).designation}</p>
                  </div>
                ) : (
                  <>
                    <div className="border-b border-slate-400 w-48 mb-2 mt-8"></div>
                    <p className="text-sm text-slate-500">Authorized Signature</p>
                  </>
                )}
              </div>
              
              {/* Footer */}
              <div className="mt-12 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
                {companySettings.company_name || 'URBAN SIGHT Real Estate LTD'} | Email: {companySettings.email || 'info@urbansight.com'} | Phone: {companySettings.phone || '+880 1234 567890'}
              </div>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setPreviewDialog(false)}>
              Close
            </Button>
            {selectedLetterhead && (
              <Button 
                className="btn-primary" 
                onClick={() => handleDownload(selectedLetterhead.id)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
